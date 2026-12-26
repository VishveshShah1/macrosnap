import { useSyncExternalStore } from 'react';
import { Animated, AppState, Platform, type AppStateStatus } from 'react-native';
import { router } from 'expo-router';

import { aiKeyReady } from '@/lib/aiReady';
import { planTurn, spokenError } from '@/lib/assistant';
// The actions builder exposes its functions as the contract's module object; calls go through it at call time.
import { actionsModule as actions } from '@/lib/assistantActions';
import { forSpeech, hasLocalIntentPhrase, invitesAnswer, isEcho, localIntent, localPhrase, PLAN_NOTES, withoutYesLead, WORKOUT_DONE_WORDS } from '@/lib/assistantLogic';
import {
  APP_ROUTES,
  isCardAction,
  type ActionType,
  type ActionEnv,
  type ActionOutcome,
  type AppHref,
  type DoneChip,
  type Pending,
  type PendingFood,
  type PlannedAction,
  type PlanResult,
  type TurnRecord,
  type VoiceEndReason,
  type VoiceErrorKind,
  type VoiceModeModule,
  type VoiceModeState,
  type VoiceTurn,
} from '@/lib/assistantTypes';
import { bumpDataVersion } from '@/lib/dataVersion';
import { guardAnalysis, type Warning } from '@/lib/guards';
import { setKeepScreenOn } from '@/lib/keepAwake';
import { kv } from '@/lib/kv';
import { activeRest, onRestChange } from '@/lib/restAlert';
import { getRestSeconds } from '@/lib/settings';
import { isSpeaking, primeSpeech, speak, stopSpeaking } from '@/lib/speech';
import type { DayTargets } from '@/lib/targets';
import type { UserProfile } from '@/lib/types';
import { ensureMicPermission, onVoiceIdle, startVoice, voiceBusy, voiceSupported } from '@/lib/voice';
import { getExerciseScreen } from '@/lib/voiceRegistry';
import { getActiveSession } from '@/lib/workout';

/**
 * Talk to MacroSnap: the conversation controller and its store (contract: VoiceModeModule in assistantTypes.ts,
 * build brief docs/voice/BRIEF.md section D).
 *
 * One tap opens the sheet and listens for ONE phrase. The planner decides what to do, the app's own functions do it,
 * the reply is spoken, and the mic opens again for one more phrase (or always, in hands-free). Everything lives here at
 * module level, outside React, so pushing a route or docking the sheet never resets a conversation; VoiceLayer
 * (components/voice-mode.tsx) only draws this state and hands over what only React can reach (profile, targets, refresh).
 *
 * Staleness: `turnId` goes up on every listen start, typed send, close and app background. Every async step (the mic
 * handle arriving, its callbacks, the planner, each action, the end of speech, timers) carries the id it started
 * with and stops when it no longer matches, so a late answer can never act after the person moved on. The same events
 * abort the actions' AbortSignal (as does a 20-second limit per action), which ends the AI calls inside them. An
 * outcome that still arrives late is accounted for but never acted on (applyStaleOutcome): what it wrote keeps its
 * chip in the session it was made in and the screens refresh, but nothing is said, opened or asked.
 *
 * `open` means voice mode is on (sheet OR docked bar); `docked` means it is showing as the hands-free bar.
 */

/* ------------------------------------------------------------------ state */

/** What the sheet and bar draw: the contract state plus a few display-only details. */
export interface VoiceModeView extends VoiceModeState {
  /** How many leading words of liveText have settled (drawn bright); the rest may still change (drawn dim). */
  liveStable: number;
  /** The microphone was refused or is missing: typed mode with a 'Try the mic again' button. */
  micOff: boolean;
  /** No speech recognition here at all: typed mode, no orb, no hands-free. */
  noVoice: boolean;
  /** A tap on Log it / Confirm / Keep it is being carried out (the card's buttons wait). */
  busy: boolean;
}

let state: VoiceModeView = {
  open: false,
  docked: false,
  phase: 'idle',
  handsFree: false,
  voiceReplies: true,
  typing: false,
  liveText: '',
  turns: [],
  pending: null,
  turnId: 0,
  notice: null,
  needsKey: false,
  liveStable: 0,
  micOff: false,
  noVoice: false,
  busy: false,
};

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const snapshot = () => state;

/** Replaces the state object (never mutates it) so useSyncExternalStore sees every change. */
function patch(next: Partial<VoiceModeView>): void {
  state = { ...state, ...next };
  for (const l of listeners) {
    try {
      l();
    } catch {
      // One broken listener must not stop the others.
    }
  }
}

export function useVoiceModeView(): VoiceModeView {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}

export function useVoiceMode(): VoiceModeState {
  return useVoiceModeView();
}

/** True while the sheet or the bar is showing. */
export function voiceModeActive(): boolean {
  return state.open;
}

/** Microphone level 0-1 for the orb's ring. Only Android reports one; on the web the orb pulses on a timer instead. */
export const voiceLevel = new Animated.Value(0);

/* ------------------------------------------------------------------ what React hands over */

/** Kept fresh by VoiceLayer after every render; the controller re-reads it before every action. */
export interface VoiceBridge {
  profile: UserProfile;
  targets: DayTargets;
  unit: 'kg' | 'lb';
  /** useApp().day: the day Today is showing. */
  day: string;
  pathname: string;
  refresh: () => Promise<void>;
  setUnit: (unit: 'kg' | 'lb') => Promise<void>;
  setDay: (day: string) => void;
  /** useApp().hardcore / setHardcoreMode: the full vitamin and mineral panel on Today (set_nutrient_panel). */
  hardcore?: boolean;
  setHardcoreMode?: (on: boolean) => Promise<void>;
}

let bridge: VoiceBridge | null = null;
// The day Today shows. A show_day action changes it mid-turn, before React has re-rendered, so the getter in
// ActionEnv reads this rather than a value captured at render time.
let viewedDay = '';
let pendingDay: string | null = null;
// The same for the weight unit: set_units switches it, but the bridge learns the new unit only after React re-renders,
// which is after the next action in the same plan has read its env ("switch to pounds and log 135 for 10").
let unitOverride: 'kg' | 'lb' | null = null;

export function setVoiceBridge(next: VoiceBridge | null): void {
  bridge = next;
  if (!next) return;
  if (unitOverride && next.unit === unitOverride) unitOverride = null;
  if (pendingDay && next.day !== pendingDay) return; // React has not applied our setDay yet
  pendingDay = null;
  viewedDay = next.day;
}

/**
 * The env for one action; `signal` is the actions' abort (see runActions). `created` is the turn's own Set of rows its
 * actions wrote (one per turn, shared by every action in it, so a delete later in the plan never picks one of them) and
 * `heard` the turn's utterance; both are left out outside a planner turn (a local yes, a tap).
 */
function actionEnv(signal?: AbortSignal, created?: Set<string>, heard?: string): ActionEnv | null {
  const b = bridge;
  if (!b) return null;
  return {
    profile: b.profile,
    targets: b.targets,
    unit: unitOverride ?? b.unit,
    getViewedDay: () => viewedDay || b.day,
    pathname: b.pathname,
    // Always the newest closures: refresh() is memoised over the viewed day in the store.
    refresh: () => (bridge ?? b).refresh(),
    setUnit: async (unit) => {
      const target = bridge ?? b;
      unitOverride = target.unit === unit ? null : unit;
      try {
        await target.setUnit(unit);
      } catch (e) {
        if (unitOverride === unit) unitOverride = null; // it did not switch
        throw e;
      }
    },
    setDay: (day) => {
      pendingDay = day;
      viewedDay = day;
      (bridge ?? b).setDay(day);
    },
    hardcore: b.hardcore,
    ...(b.setHardcoreMode ? { setHardcoreMode: (on: boolean) => ((bridge ?? b).setHardcoreMode ?? (async () => undefined))(on) } : {}),
    ...(signal ? { signal } : {}),
    ...(created ? { createdThisTurn: created } : {}),
    ...(heard ? { heard } : {}),
  };
}

/* ------------------------------------------------------------------ routes */

// Hands-free pauses (and the bar hides) on these: the Scan tab (the bar would sit over the shutter and its side
// buttons), the photo capture screen, first-run setup, key setup and the review card each need the whole screen. It
// resumes on leaving them. Matched by path segment.
const PAUSE_SEGMENTS = new Set(['scan', 'capture', 'onboarding', 'keys', 'review']);
const TAB_PATHS = new Set(['/', '/scan', '/search', '/workouts', '/trends']);

// Where a set or an exercise is the likely thing to say: the recogniser is told to expect those words there.
const GYM_SEGMENTS = new Set(['workouts', 'session', 'log-exercise', 'routines', 'routine-builder', 'prs', 'ranks']);
const inGym = () => GYM_SEGMENTS.has(currentPath.split('/')[1] ?? '');

export function isVoicePauseRoute(pathname: string): boolean {
  return PAUSE_SEGMENTS.has(pathname.split('/')[1] ?? '');
}

/** Tab screens have the floating tab bar at the bottom; the docked bar sits above it there. */
export function isTabRoute(pathname: string): boolean {
  return TAB_PATHS.has(pathname);
}

let currentPath = '/';

/** VoiceLayer reports every route change: hands-free pauses on the routes above and resumes on leaving them. */
export function setVoiceRoute(pathname: string): void {
  if (pathname === currentPath) return;
  currentPath = pathname;
  if (!state.open || !state.handsFree) return;
  const blocked = isVoicePauseRoute(pathname);
  if (blocked && pauseReason === null) pauseHandsFree('route');
  else if (!blocked && pauseReason === 'route') resumeHandsFree(false);
}

/* ------------------------------------------------------------------ controller state */

type VoiceHandleLike = { stop(): void; cancel(): void };

interface ListenSession {
  id: number;
  startedAt: number;
  /** Started by a tap (web: inside the gesture) rather than automatically after a reply. */
  tapped: boolean;
  ended: boolean;
  error: { message: string; kind?: VoiceErrorKind } | null;
  /** The orb was tapped to finish before the handle arrived. */
  stopAsked: boolean;
  /** The recogniser's other guesses at what was said, for the planner. */
  alsoHeard: string[];
}

/** Why the mic is paused: a screen mic has it, a blocked route, a limit (waits for a tap), or the app went away. */
type PauseReason = 'mic' | 'route' | 'tap' | 'background';

/** One request being handled, from the heard words to the end of the reply. */
interface TurnCtx {
  id: number;
  /** The voice session (openSeq) it began in: a chip that arrives late is kept only while that session is open. */
  session: number;
  /** This turn's assistant VoiceTurn id (0 until it is created). */
  reply: number;
  /** The latest assistant turn before this one: what a yes in this turn may answer. */
  prevAssistant: number;
  /** The planner's own words. */
  lead: string;
  /** Outcome sentences, in order. */
  says: string[];
  /** Which of `says` are the model's own words (the coach's answer): filtered like `lead` while something waits. */
  modelSays: Set<number>;
  /** Sentences the app adds (normalisePlan's notes, then the controller's). */
  notes: string[];
  acted: boolean;
  changed: boolean;
  navigate: AppHref | null;
  handOff: boolean;
  fatal: boolean;
  stop: boolean;
  cardMade: boolean;
  /** This reply put up or changed the waiting food card (a new card, a fix, the warned card again, a step back). */
  cardShown: boolean;
  /** A yes or no in this plan was held by the gate: the waiting item stays, so no other card may replace it. */
  held: boolean;
  /** Some of this reply's model words were not said ("The rest is on screen."): the sheet must stay to show them. */
  withheld: boolean;
  /**
   * Rows this turn's actions created ('set:<id>', 'meal:<id>'…): ActionEnv.createdThisTurn. On the turn, not the env,
   * because actionEnv builds a fresh object for every action; executors only ever add to it.
   */
  created: Set<string>;
  /** What was heard (or typed) this turn: ActionEnv.heard for the planner's actions. Empty for a tap. */
  heard: string;
}

interface TurnMode {
  typed: boolean;
  /** When the listening session began (typed and tapped turns: when they were sent). */
  listenStartedAt: number;
  turnId: number;
  /** Spoken turns: the recogniser's other guesses at the same words. */
  alsoHeard?: string[];
}

const SPEECH_GAP_MS = 700; // the speaker's tail and the TTS engine releasing audio focus before the mic opens
const SPEECH_MAX = 300; // characters of a reply that are spoken (all of it is shown); a waiting question comes on top
// A coach answer is "two to six sentences or a short list" (coach.ts): room for that, said whole or not at all.
const COACH_SPEECH_MAX = 800;
// The app's own sentences (read-backs, fixed safety copy) are said whole up to this, even past SPEECH_MAX.
const SPEECH_APP_MAX = 600;
const PLAN_TIMEOUT_MS = 12_000;
// An action's AI call (describeMeal, fixAnalysis, the coach) gets this long; the planner's limit no longer covers it.
// React Native's AbortSignal has no AbortSignal.timeout, so it is a timer.
const ACTION_TIMEOUT_MS = 20_000;
// The AI planners inside an action write a whole week of meals, a workout or a few meal ideas: longer answers than an
// estimate, so they get longer (batch 2).
const AI_ACTION_TIMEOUT_MS: Partial<Record<ActionType, number>> = { plan_week: 45_000, plan_workout: 35_000, suggest_meal: 35_000, health_sync: 45_000 };
// After its signal aborts, how long an action has to stop by itself before it is left behind (see untilAborted).
const ABORT_GRACE_MS = 1_500;
const MAX_TURNS = 60;
const HISTORY_TURNS = 8;
const SILENCE_LIMIT_MS = 2 * 60_000;
const PLAN_BUDGET = 20;
const PLAN_WINDOW_MS = 10 * 60_000;
const IDLE_TURN_LIMIT = 3;
const VOICE_REPLIES_KEY = 'macrosnap.voiceReplies';

/** Lines the controller shows or says. Anything spoken while something waits has no yes/no/undo/stop word in it. */
const MSG = {
  // Said when some of the model's words are not said (too long, or not echo-safe while something waits).
  restOnScreen: 'The rest is on screen.',
  // A yes or no after a reply that also asked something else: it could be for either, so the item is asked again alone.
  eitherQuestion: 'That could answer either question.',
  micOff: 'The microphone is off for MacroSnap. Type instead, or allow it in Settings.',
  noVoiceWeb: "Voice isn't available in this browser. Type instead.",
  noVoiceNative: "Voice isn't available on this phone. Type instead.",
  micBusy: 'Paused while you use the mic',
  handsFreePaused: 'Paused hands-free. Tap to resume.',
  tapToResume: 'Tap to resume.',
  handsFreeWeb: "Hands-free isn't available here yet.",
  handsFreeOn: 'Hands-free is on.',
  handsFreeOff: 'Hands-free is off.',
  leftUnsaved: 'Left the card unsaved.',
  replacedCard: 'I left the earlier card unsaved.',
  nothingToUndo: "There's nothing to undo.",
  // Said instead of the line above while a card or question waits ("undo" and "nothing" are local command words).
  nothingToReverse: "There isn't anything to reverse yet.",
  cardBack: 'Back to the earlier card.',
  undoFailed: "That couldn't be reversed.",
  // A chip's undo left things alone because they changed since (the rest already ran out, the weight was edited by hand).
  undoChanged: 'That changed since, so I left it.',
  // fix_food / edit_card found no card (an earlier action in the same plan answered it, or it was never there).
  noCardToFix: "There isn't a food card to change.",
  noCardToOpen: "There isn't a food card to open.",
  // An action kept going after it was asked to stop. Not "That took too long.": it may still finish, and its chip then
  // shows in this session.
  stillRunning: "That's taking too long, so I stopped waiting for it.",
  notReady: 'MacroSnap is still loading. Try again in a moment.',
} as const;

let handle: VoiceHandleLike | null = null;
let session: ListenSession | null = null;
let abort: AbortController | null = null;
let listenTimer: ReturnType<typeof setTimeout> | null = null;
/** What the last reply said out loud and when it finished, for the echo check and the gap before listening. */
let lastSpoken = '';
let lastSpeakEnd = 0;
/** One per openVoice. Steps started at open (key check, mic permission) check this, since the first listen bumps turnId. */
let openSeq = 0;
let keyCheck: Promise<boolean> | null = null;
let micGranted = false;
let permissionPending = false;
let appActive = AppState.currentState !== 'background';
let appStateSub: { remove(): void } | null = null;
let pauseReason: PauseReason | null = null;
let idleUnsub: (() => void) | null = null;
let recordSeq = 0;
let chipSeq = 0;
let lastActivityAt = 0;
let silenceStreak = 0;
let errorStreak = 0;
let noActionStreak = 0;
const plannerCalls: number[] = [];
/** The sheet opened by itself for a card during hands-free; it docks again once the card is answered. */
let undockedForCard = false;
const undoing = new Set<string>();
/** Waiting items whose yes (spoken or tapped) is being saved right now: closing must neither cancel them nor say so. */
const confirming = new Set<string>();
/** The food card the reply being spoken put up or changed: the only one a tap on the orb may count as asked. */
let bargeInCardId: string | null = null;
/** The waiting item whose latest asking also asked something else: a plain yes or no can't answer it then. */
let mixedAsk: string | null = null;
/** The reply the sheet opened for in hands-free because some of its words weren't said: it docks after the next one. */
let undockedForReply: number | null = null;
/**
 * The order things were done in, so a spoken "undo" reverses the newest: every voice write (its chip) and every
 * version of the waiting card or question takes the next number.
 */
let orderSeq = 0;
const chipOrder = new Map<string, number>();
/** The number of the waiting item's current version (its earlier versions keep theirs in cardHistory). */
let pendingOrder = 0;
/**
 * The guard warnings, note and order number of each earlier version of the waiting food card, newest last, in step
 * with PendingFood.previous (which keeps only the analysis), so "undo" after a fix restores that version exactly.
 */
let cardHistory: { warnings: Warning[]; notes: string | null; order: number }[] = [];

// The person's choice of spoken replies outlives the session.
void kv
  .get(VOICE_REPLIES_KEY)
  .then((v) => {
    if (v === '0') patch({ voiceReplies: false });
  })
  .catch(() => undefined);

/* ------------------------------------------------------------------ small helpers */

const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
const clamp01 = (n: number) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);
const nextChipId = () => `voice-${Date.now().toString(36)}-${++chipSeq}`;
const isStale = (ctx: { id: number }) => state.turnId !== ctx.id || !state.open;

const leftBehind = () => Object.assign(new Error('The action did not stop when asked.'), { name: 'ActionLeftBehind' });
const isLeftBehind = (e: unknown) => e instanceof Error && e.name === 'ActionLeftBehind';

/**
 * Waits for an action, but not past its signal. Once the signal aborts (a newer turn, close, backgrounding, the time
 * limit) the action gets a moment to stop by itself: the AI calls inside it honour the signal, so its own result or
 * error (an AbortError) comes back and is used. One that ignores the signal is left behind: this rejects with
 * ActionLeftBehind, and whatever the action returns later goes to `late`.
 */
function untilAborted<T>(work: Promise<T>, signal: AbortSignal, late: (value: T) => void): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    let settled = false;
    let grace: ReturnType<typeof setTimeout> | null = null;
    function finish(): void {
      settled = true;
      if (grace) clearTimeout(grace);
      signal.removeEventListener('abort', onAbort);
    }
    function onAbort(): void {
      if (settled || grace) return;
      grace = setTimeout(() => {
        if (settled) return;
        finish();
        work.then(late, () => undefined).catch(() => undefined);
        reject(leftBehind());
      }, ABORT_GRACE_MS);
    }
    work.then(
      (value) => {
        if (settled) return;
        finish();
        resolve(value);
      },
      (e: unknown) => {
        if (settled) return;
        finish();
        reject(e);
      },
    );
    if (signal.aborted) onAbort();
    else signal.addEventListener('abort', onAbort);
  });
}

/** Sentences, split after . ! ? or … and a space (so "72.4" stays whole). */
function sentencesOf(text: string): string[] {
  return text
    .replace(/([.!?…]+["'”’)\]]*)\s+/g, '$1\n')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}


/** One piece of a reply: the model's words (the planner's lead, the coach's answer) or the app's own sentences. */
interface ReplyPart {
  text: string;
  model: boolean;
}

/**
 * True when a reply could also take a plain yes or no besides the waiting item's own question (asked after it): any
 * other question ("?" anywhere, the app's own too), or the model inviting an answer in so many words ("Say yes and I'll
 * log the water too.", "Let me know if you want toast."). A yes word that only leads a sentence ("Sure, here's the
 * estimate.") doesn't count. After such a reply a yes or no answers nothing: the question is asked again on its own.
 */
function asksSomethingElse(parts: ReplyPart[]): boolean {
  return parts.some((p) => p.text.includes('?') || (p.model && sentencesOf(p.text).some(invitesAnswer)));
}

/** What is said out loud while something waits of the app's own sentences: nothing an echo could take as an answer. */
function sayableWhileWaiting(text: string): string {
  return sentencesOf(text)
    .filter((s) => !hasLocalIntentPhrase(s))
    .join(' ');
}

/**
 * What is said out loud of a reply, in this order of priority:
 * 1. The app's own sentences (read-backs, warnings, fixed safety copy) are never cut or pushed out by the model's words
 *    or by the note below, up to `appCap` characters. While something waits, one an echo could answer is left out
 *    (it stays on screen).
 * 2. The model's words are said whole or not at all, for length as for echo, so advice is never said in part. While
 *    something waits a leading yes word goes ("Sure, …"), and a sentence an echo could answer withholds the whole part.
 * 3. "The rest is on screen." follows when some of the model's words were not said, if it fits.
 * `withheld` is true then: the caller makes sure the reply is on screen.
 */
function spokenReply(parts: ReplyPart[], waiting: boolean, budget: number, appCap: number): { text: string; withheld: boolean } {
  let withheld = false;
  const len = (t: string) => forSpeech(t, 100_000).length;
  const join = (ps: ReplyPart[]) => ps.map((p) => p.text).join(' ');
  const ready = parts
    .map((p) => {
      const text = p.text.trim();
      if (!text || !waiting) return { ...p, text };
      if (!p.model) return { ...p, text: sayableWhileWaiting(text) };
      const sentences = sentencesOf(text).map(withoutYesLead).filter(Boolean);
      if (sentences.every((s) => !hasLocalIntentPhrase(s))) return { ...p, text: sentences.join(' ') };
      withheld = true;
      return { ...p, text: '' };
    })
    .filter((p) => p.text);
  let chosen = ready;
  if (len(join(chosen)) > budget) {
    // Too long: every app sentence, then each model part that still fits whole after them, in order.
    let used = len(join(chosen.filter((p) => !p.model)));
    chosen = chosen.filter((p) => {
      if (!p.model) return true;
      const add = len(p.text) + 1;
      if (used + add > budget) {
        withheld = true;
        return false;
      }
      used += add;
      return true;
    });
  }
  const said = join(chosen);
  const limit = Math.max(budget, Math.min(len(join(chosen.filter((p) => !p.model))), appCap));
  const withNote = [said, MSG.restOnScreen].filter(Boolean).join(' ');
  return { text: forSpeech(withheld && len(withNote) <= limit ? withNote : said, limit), withheld };
}

/** The exercise id in a Log sets route ('/log-exercise?id=12'), or null. */
function exerciseIdFromHref(href: string): number | null {
  const m = /^\/log-exercise\?(?:[^#]*&)?id=(\d+)(?:[&#]|$)/.exec(href);
  const id = m ? Number(m[1]) : NaN;
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function keepScreenOn(on: boolean): void {
  void setKeepScreenOn(on).catch(() => undefined);
}

/**
 * Stops our speech before the mic opens. It skips only when nothing of ours can still be playing, so the silent
 * utterance primeSpeech() queued inside this same tap (the iPhone's speech unlock) is not cancelled straight away.
 * A reply resolved by its watchdog in the last minute may still be audible, so that counts as playing.
 */
function silenceSpeaker(): void {
  if (isSpeaking() || Date.now() - lastSpeakEnd < 60_000) stopSpeaking();
}

function clearListenTimer(): void {
  if (listenTimer) clearTimeout(listenTimer);
  listenTimer = null;
}

/** Ends the live listening session without callbacks (the voice module fires nothing after cancel()). */
function cancelListening(): void {
  const h = handle;
  handle = null;
  if (session) {
    session.ended = true;
    session = null;
  }
  try {
    h?.cancel();
  } catch {
    // Already finished.
  }
  voiceLevel.setValue(0);
}

/** A new turn: the mic, a running planner call or action, and any queued listen all belong to the old one and stop. */
function nextTurnId(): number {
  const id = state.turnId + 1;
  cancelListening();
  abort?.abort();
  abort = null;
  clearListenTimer();
  bargeInCardId = null;
  patch({ turnId: id });
  return id;
}

function pushTurn(turn: VoiceTurn): void {
  const turns = [...state.turns, turn];
  patch({ turns: turns.length > MAX_TURNS ? turns.slice(-MAX_TURNS) : turns });
}

function setTurnText(id: number, text: string): void {
  patch({ turns: state.turns.map((t) => (t.id === id ? { ...t, text } : t)) });
}

function findChip(chipId: string): DoneChip | null {
  for (const t of state.turns) {
    const c = t.chips.find((x) => x.id === chipId);
    if (c) return c;
  }
  return null;
}

function replaceChip(chipId: string, fn: (chip: DoneChip) => DoneChip): void {
  patch({
    turns: state.turns.map((t) => (t.chips.some((c) => c.id === chipId) ? { ...t, chips: t.chips.map((c) => (c.id === chipId ? fn(c) : c)) } : t)),
  });
}

function latestAssistantTurn(): number {
  for (let i = state.turns.length - 1; i >= 0; i--) {
    if (state.turns[i].role === 'assistant') return state.turns[i].id;
  }
  return -1;
}

function lastUserTurnSpoken(): boolean {
  for (let i = state.turns.length - 1; i >= 0; i--) {
    if (state.turns[i].role === 'user') return !state.turns[i].typed;
  }
  return false;
}

function setPending(pending: Pending | null): void {
  if (!pending) cardHistory = [];
  patch({ pending });
}

/** The pending item's question, never cut short. */
function questionFor(pending: Pending): string {
  try {
    return actions.pendingQuestion(pending).trim();
  } catch {
    return pending.kind === 'confirm' ? pending.question : '';
  }
}

async function workoutLive(): Promise<boolean> {
  if (getExerciseScreen()) return true;
  try {
    return !!(await getActiveSession());
  } catch {
    return false;
  }
}

/** Hands-free gives up after 2 minutes of quiet; during a workout, after the rest length plus a minute. */
async function silenceDeadline(): Promise<number> {
  if (!(await workoutLive())) return lastActivityAt + SILENCE_LIMIT_MS;
  const restSeconds = await getRestSeconds().catch(() => 120);
  const rest = activeRest();
  return Math.max(lastActivityAt + (restSeconds + 60) * 1000, rest ? rest.endsAt + 60_000 : 0);
}

function recordPlannerCall(): void {
  const now = Date.now();
  while (plannerCalls.length && now - plannerCalls[0] > PLAN_WINDOW_MS) plannerCalls.shift();
  plannerCalls.push(now);
}

function plannerBudgetSpent(): boolean {
  const now = Date.now();
  return plannerCalls.filter((t) => now - t <= PLAN_WINDOW_MS).length >= PLAN_BUDGET;
}

/** Hands-free needs Android: the iPhone web app cannot restart recognition without a tap. */
export function handsFreeAvailable(): boolean {
  return Platform.OS !== 'web' && !state.noVoice && !state.micOff;
}

/* ------------------------------------------------------------------ listening */

/**
 * Opens the mic for one phrase. Speech is stopped first, and an automatic listen waits until 700 ms after the last
 * reply finished. A tap on the web skips that wait: the browser only starts recognition inside the gesture, and the
 * tap itself has just stopped the speech.
 */
function startListening(opts: { tapped: boolean }): void {
  if (!state.open || state.needsKey || state.noVoice || state.micOff || !appActive) return;
  // The person chose to type: only a tap on the orb opens the mic again.
  if (!opts.tapped && state.typing) {
    patch({ phase: 'idle' });
    return;
  }
  if (state.handsFree && isVoicePauseRoute(currentPath)) {
    pauseHandsFree('route');
    return;
  }
  silenceSpeaker();
  clearListenTimer();
  const wait = lastSpeakEnd + SPEECH_GAP_MS - Date.now();
  if (wait > 0 && !(opts.tapped && Platform.OS === 'web')) {
    const gen = state.turnId;
    listenTimer = setTimeout(() => {
      listenTimer = null;
      if (state.turnId === gen && state.open) startListening(opts);
    }, wait);
    return;
  }
  // Never take the mic from a screen that is using it (coach box, Say your set, scan notes, review, Add panel).
  if (!opts.tapped && voiceBusy() === 'screen') {
    waitForScreenMic();
    return;
  }
  const id = nextTurnId();
  const s: ListenSession = { id, startedAt: Date.now(), tapped: opts.tapped, ended: false, error: null, stopAsked: false, alsoHeard: [] };
  session = s;
  pauseReason = null;
  patch({ phase: 'listening', liveText: '', liveStable: 0, typing: false, notice: null });
  let started: Promise<VoiceHandleLike | null>;
  try {
    started = startVoice(
      {
        onText: (spoken) => {
          if (session === s && !s.ended && state.turnId === s.id) setLive(spoken);
        },
        onLevel: (level) => {
          if (session !== s || s.ended) return;
          Animated.timing(voiceLevel, { toValue: clamp01(level), duration: 90, useNativeDriver: Platform.OS !== 'web' }).start();
        },
        onError: (message, kind) => {
          if (session === s && !s.ended) s.error = { message, kind };
        },
        onSample: (sample) => {
          if (session === s && !s.ended) s.alsoHeard = sample.alternatives;
        },
        onEnd: (spoken, reason) => {
          if (session === s && !s.ended) endListen(s, spoken, reason ?? null);
        },
      },
      { single: true, owner: 'assistant', ...(inGym() ? { vocabulary: 'gym' as const } : {}) },
    );
  } catch (e) {
    s.error = { message: e instanceof Error ? e.message : String(e) };
    started = Promise.resolve(null);
  }
  void started.then(
    (h) => {
      // Arrived after the person moved on (closed, typed, tapped again): let nobody own a live mic.
      if (session !== s || s.ended || state.turnId !== s.id) {
        h?.cancel();
        return;
      }
      if (!h) {
        // Null with no error: a screen mic has it (an assistant start never takes it from a screen).
        endListen(s, '', s.error ? 'error' : 'busy');
        return;
      }
      handle = h;
      if (s.stopAsked) h.stop();
    },
    () => {
      if (session === s && !s.ended) endListen(s, '', 'error');
    },
  );
}

/** The live transcript: words that survived the last update are settled, the newest ones may still change. */
function setLive(spoken: string): void {
  const prev = state.liveText.split(/\s+/).filter(Boolean);
  const next = spoken.split(/\s+/).filter(Boolean);
  let stable = 0;
  while (stable < prev.length && stable < next.length - 1 && prev[stable] === next[stable]) stable++;
  patch({ liveText: spoken, liveStable: stable });
}

/** Every way a listening session ends comes through here exactly once. */
function endListen(s: ListenSession, spoken: string, reason: VoiceEndReason | 'busy' | null): void {
  s.ended = true;
  if (session === s) session = null;
  handle = null;
  voiceLevel.setValue(0);
  if (state.turnId !== s.id || !state.open) return;
  const text = spoken.trim();
  if (reason === 'preempted' || reason === 'busy') {
    waitForScreenMic();
    return;
  }
  if (text) {
    errorStreak = 0;
    silenceStreak = 0;
    lastActivityAt = Date.now();
    void handleUtterance(text, { typed: false, listenStartedAt: s.startedAt, turnId: s.id, alsoHeard: s.alsoHeard });
    return;
  }
  const kind = s.error?.kind;
  const failed = reason === 'error' || (!!s.error && kind !== 'silence');
  // Safari refuses to start recognition without a tap, often as 'not-allowed' (kind 'permission'). An automatic
  // listen after a reply that fails on the web is that, not a blocked mic (the tapped listen before it worked), so it
  // goes quietly back to "Tap to talk" instead of switching the sheet to typing.
  if (failed && Platform.OS === 'web' && !s.tapped) {
    patch({ phase: 'idle', liveText: '', liveStable: 0 });
    return;
  }
  if (kind === 'permission' || kind === 'unavailable') {
    micBlocked();
    return;
  }
  if (failed) {
    listenFailed(s);
    return;
  }
  onSilence(s.id);
}

function onSilence(id: number): void {
  if (!state.handsFree) {
    // Conversation mode ends on quiet; the orb says "Tap to talk".
    patch({ phase: 'idle', liveText: '', liveStable: 0 });
    return;
  }
  silenceStreak++;
  void silenceDeadline().then((deadline) => {
    if (state.turnId !== id || !state.open || !state.handsFree) return;
    if (Date.now() >= deadline) {
      pauseHandsFree('tap');
      return;
    }
    // Back off a little after a run of empty sessions (each restart can beep on Android).
    scheduleListen(silenceStreak >= 5 ? 1000 : 0);
  });
}

function listenFailed(s: ListenSession): void {
  // An automatic web listen that fails (often: no gesture) goes quietly back to "Tap to talk".
  if (Platform.OS === 'web' && !s.tapped) {
    patch({ phase: 'idle', liveText: '', liveStable: 0 });
    return;
  }
  if (state.handsFree && Platform.OS !== 'web') {
    errorStreak++;
    if (errorStreak <= 3) {
      patch({ phase: 'idle', liveText: '', liveStable: 0 });
      scheduleListen(500 * errorStreak);
      return;
    }
    pauseHandsFree('tap');
    return;
  }
  patch({ phase: 'idle', liveText: '', liveStable: 0, notice: s.error?.message ?? null });
}

function scheduleListen(delayMs: number): void {
  clearListenTimer();
  const gen = state.turnId;
  listenTimer = setTimeout(() => {
    listenTimer = null;
    if (state.turnId === gen && state.open) startListening({ tapped: false });
  }, delayMs);
}

/** A screen mic took over (or has it): pause, and in hands-free carry on once it is free again. */
function waitForScreenMic(): void {
  pauseReason = 'mic';
  patch({ phase: 'paused', liveText: '', liveStable: 0, notice: MSG.micBusy });
  idleUnsub?.();
  idleUnsub = null;
  if (!state.handsFree) return;
  const gen = state.turnId;
  const stillWaiting = () => state.turnId === gen && state.open && state.handsFree && pauseReason === 'mic';
  const resume = () => {
    idleUnsub?.();
    idleUnsub = null;
    // Let the screen session's own onEnd finish first; if a screen mic has started again by then, keep waiting.
    setTimeout(() => {
      if (!stillWaiting()) return;
      if (voiceBusy() === 'screen') {
        waitForScreenMic();
        return;
      }
      pauseReason = null;
      patch({ notice: null });
      startListening({ tapped: false });
    }, 300);
  };
  idleUnsub = onVoiceIdle(resume);
  // It may already be over by now (onVoiceIdle only reports the next change).
  if (voiceBusy() === null) resume();
}

/** Mic refused or missing: switch to typing with a way back. */
function micBlocked(): void {
  micGranted = false;
  cancelListening();
  if (state.handsFree) {
    keepScreenOn(false);
    pauseReason = null;
  }
  patch({ micOff: true, typing: true, handsFree: false, docked: false, phase: 'idle', liveText: '', liveStable: 0, notice: MSG.micOff });
}

/** 'Try the mic again': asks for the permission again (Android) or retries inside this tap (web). */
export function retryMic(): void {
  if (!state.open) return;
  primeSpeech();
  patch({ micOff: false, notice: null });
  if (Platform.OS === 'web') {
    startListening({ tapped: true });
    return;
  }
  const seq = openSeq;
  permissionPending = true;
  void ensureMicPermission()
    .catch(() => false)
    .then((ok) => {
      permissionPending = false;
      if (seq !== openSeq || !state.open) return;
      if (!ok) {
        micBlocked();
        return;
      }
      micGranted = true;
      startListening({ tapped: true });
    });
}

/* ------------------------------------------------------------------ hands-free */

function pauseHandsFree(reason: 'route' | 'tap'): void {
  nextTurnId();
  stopSpeaking();
  pauseReason = reason;
  keepScreenOn(false);
  patch({ phase: 'paused', liveText: '', liveStable: 0, notice: MSG.handsFreePaused });
}

function resumeHandsFree(tapped: boolean): void {
  if (!state.open || !state.handsFree) return;
  pauseReason = null;
  noActionStreak = 0;
  silenceStreak = 0;
  errorStreak = 0;
  plannerCalls.length = 0;
  lastActivityAt = Date.now();
  keepScreenOn(true);
  patch({ notice: null });
  startListening({ tapped });
}

/** Switches hands-free; returns why it cannot (shown or said), or null. Never starts or stops a turn by itself. */
function applyHandsFree(on: boolean): string | null {
  if (on) {
    if (Platform.OS === 'web') return MSG.handsFreeWeb;
    if (state.noVoice) return MSG.noVoiceNative;
    if (state.micOff) return MSG.micOff;
    if (state.handsFree) return null;
    noActionStreak = 0;
    silenceStreak = 0;
    errorStreak = 0;
    plannerCalls.length = 0;
    lastActivityAt = Date.now();
    pauseReason = null;
    undockedForCard = false;
    undockedForReply = null;
    keepScreenOn(true);
    // Replies are always spoken in hands-free (the read-back is how a misheard number gets caught), and the sheet
    // folds into the bar unless a card or question is waiting.
    patch({ handsFree: true, docked: !state.pending, typing: false, notice: null });
    return null;
  }
  if (!state.handsFree) return null;
  keepScreenOn(false);
  const wasPaused = pauseReason === 'route' || pauseReason === 'tap';
  pauseReason = null;
  undockedForCard = false;
  undockedForReply = null;
  patch({ handsFree: false, docked: false, ...(wasPaused ? { phase: 'idle' as const, notice: null } : {}) });
  return null;
}

/** The Hands-free switch (sheet or bar). Off from the bar ends the docked session. */
export function setHandsFree(on: boolean): void {
  if (!state.open) return;
  if (!on && state.docked) {
    closeVoice();
    return;
  }
  const refusal = applyHandsFree(on);
  if (refusal) {
    patch({ notice: refusal });
    return;
  }
  if (on && (state.phase === 'idle' || state.phase === 'paused')) startListening({ tapped: true });
}

/** Scrim tap or Android back while hands-free: fold into the bar. False when it must close instead. */
export function dockVoice(): boolean {
  if (!state.open || !state.handsFree || state.pending) return false;
  undockedForCard = false;
  undockedForReply = null;
  patch({ docked: true });
  return true;
}

/* ------------------------------------------------------------------ app lifecycle */

function ensureAppStateListener(): void {
  if (appStateSub) return;
  appActive = AppState.currentState !== 'background';
  appStateSub = AppState.addEventListener('change', onAppState);
}

function onAppState(next: AppStateStatus): void {
  if (next === 'active') {
    const was = appActive;
    appActive = true;
    if (!was) onForeground();
    return;
  }
  // iOS 'inactive' is a passing state; Android and the web report only active and background.
  if (next !== 'background') return;
  // The microphone permission dialog pauses the activity; that is not the person leaving the app.
  if (permissionPending) return;
  appActive = false;
  if (!state.open) return;
  // Android blocks the mic in the background: end the turn, keep hands-free and the keep-awake wish for coming back.
  nextTurnId();
  stopSpeaking();
  if (pauseReason === null || pauseReason === 'mic') pauseReason = 'background';
  patch({ phase: 'paused', liveText: '', liveStable: 0 });
}

function onForeground(): void {
  if (!state.open || pauseReason !== 'background') return;
  pauseReason = null;
  if (state.handsFree && !isVoicePauseRoute(currentPath)) {
    keepScreenOn(true);
    if (Platform.OS === 'web') {
      pauseReason = 'tap';
      patch({ phase: 'paused', notice: MSG.tapToResume });
      return;
    }
    lastActivityAt = Date.now();
    startListening({ tapped: false });
    return;
  }
  patch({ phase: 'idle' });
}

/* ------------------------------------------------------------------ open and close */

/** Call synchronously inside the tap: on the web the first listen must start inside the gesture. */
export function openVoice(opts: { source: 'bubble' | 'shortcut' | 'bar' }): void {
  if (state.open) {
    // Already on: the bar (or a second entry point) expands the sheet.
    if (state.docked) {
      undockedForCard = false;
      undockedForReply = null;
      patch({ docked: false });
    }
    return;
  }
  if (opts.source === 'bar') return;
  ensureAppStateListener();
  const seq = ++openSeq;
  nextTurnId();
  silenceSpeaker();
  cardHistory = [];
  chipOrder.clear(); // the turns, and with them the chips, start empty
  mixedAsk = null;
  // Nothing from an earlier session is still playing: its last reply can't come back as an echo.
  lastSpoken = '';
  pauseReason = null;
  undockedForCard = false;
  undockedForReply = null;
  noActionStreak = 0;
  silenceStreak = 0;
  errorStreak = 0;
  lastActivityAt = Date.now();
  unitOverride = null; // React has long since shown any unit an earlier session switched to
  const noVoice = !voiceSupported();
  patch({
    open: true,
    docked: false,
    phase: 'idle',
    handsFree: false,
    typing: noVoice,
    liveText: '',
    liveStable: 0,
    turns: [],
    pending: null,
    notice: noVoice ? (Platform.OS === 'web' ? MSG.noVoiceWeb : MSG.noVoiceNative) : null,
    needsKey: false,
    micOff: false,
    noVoice,
    busy: false,
  });
  // Warm the USDA file and exercise list while the person talks.
  void Promise.resolve()
    .then(() => actions.prepareActions())
    .catch(() => undefined);
  // The key check runs alongside the first listen (nothing may be awaited before it on the web).
  const check = aiKeyReady().catch(() => true);
  keyCheck = check;
  void check.then((ok) => {
    if (seq !== openSeq || !state.open || ok) return;
    nextTurnId();
    stopSpeaking();
    patch({ needsKey: true, phase: 'idle', typing: false, liveText: '', liveStable: 0, notice: null });
  });
  if (noVoice) return;
  // A page load is not a gesture: on the web the shortcut opens on "Tap to talk".
  if (opts.source === 'shortcut' && Platform.OS === 'web') return;
  if (Platform.OS !== 'web' && !micGranted) {
    permissionPending = true;
    void ensureMicPermission()
      .catch(() => false)
      .then((ok) => {
        permissionPending = false;
        if (seq !== openSeq || !state.open) return;
        if (!ok) {
          micBlocked();
          return;
        }
        micGranted = true;
        // They chose to type while it was asked: only a tap on the orb opens the mic now.
        if (state.typing) return;
        startListening({ tapped: true });
      });
    return;
  }
  startListening({ tapped: true });
}

/** Close button, scrim, back, "stop": everything stops, and a waiting card is left unsaved. */
export function closeVoice(): void {
  closeSession(true);
}

function closeSession(mayTalk: boolean): void {
  if (!state.open) return;
  // A yes (or Log it) being saved right now completes, and the screens refresh when it does: that card is neither
  // cancelled nor reported as left unsaved.
  const pending = state.pending && !confirming.has(state.pending.id) ? state.pending : null;
  // Never over a screen mic (Say your set, voice typing): its recogniser would type the line out as the person's words.
  const talk =
    mayTalk && !!pending && (state.voiceReplies || state.handsFree) && appActive && lastUserTurnSpoken() && voiceBusy() !== 'screen';
  nextTurnId();
  stopSpeaking();
  idleUnsub?.();
  idleUnsub = null;
  pauseReason = null;
  undockedForCard = false;
  undockedForReply = null;
  cardHistory = [];
  if (pending) {
    try {
      actions.cancelPending(pending);
    } catch {
      // Nothing was saved either way.
    }
    // Said only when the card was part of a spoken conversation; the sheet is gone, so this is the only trace.
    if (talk) void speak(MSG.leftUnsaved).catch(() => undefined);
  }
  keepScreenOn(false);
  patch({
    open: false,
    docked: false,
    handsFree: false,
    phase: 'idle',
    liveText: '',
    liveStable: 0,
    pending: null,
    typing: false,
    notice: pending ? MSG.leftUnsaved : null,
    needsKey: false,
    busy: false,
  });
}

/** The camera or the review screen needs the person's hands: close (leaving any card unsaved), then go. */
function handOff(href: AppHref | null): void {
  closeSession(false);
  if (href) router.push(href as never);
}

/** After a reply that opens a screen: dock or close first, so the screen is actually visible. A waiting card keeps
 *  the sheet open and the screen opens underneath it. */
function goTo(href: AppHref, keepOpen = false): void {
  if (!state.pending && !keepOpen) {
    if (state.handsFree) {
      undockedForCard = false;
      undockedForReply = null;
      patch({ docked: true });
    } else closeSession(false);
  }
  // A finished workout's summary said on that workout's own screen replaces it, as the screen's own Finish does:
  // pushed on top, its Done (back) would land on the emptied workout screen ("Start a workout").
  if (href.startsWith('/session?summary=') && bridge?.pathname === '/session') router.replace(href as never);
  else router.push(href as never);
}

/** A chip's Open button. */
export function openChip(chipId: string): void {
  const href = findChip(chipId)?.openHref;
  if (!href) return;
  if (!dockVoice()) closeVoice();
  router.push(href as never);
}

/** The key card's 'Set up AI key' button. */
export function openKeySetup(): void {
  closeSession(false);
  router.push(APP_ROUTES.keys as never);
}

/** 'Type instead': the mic stops and the text box shows (hands-free is the opposite of typing, so it goes off). */
export function startTyping(): void {
  if (!state.open) return;
  if (state.handsFree) applyHandsFree(false);
  // A listen still waiting out the speaker's tail must not start later and close the text box: they chose to type.
  const deferred = listenTimer !== null;
  clearListenTimer();
  if (state.phase === 'listening' || session) {
    nextTurnId();
    patch({ phase: 'idle', liveText: '', liveStable: 0 });
  } else if (deferred || (state.phase === 'speaking' && !isSpeaking())) {
    // The reply has finished; without the listen that was due, nothing else would leave 'speaking'.
    patch({ phase: 'idle' });
  }
  patch({ typing: true });
}

/** The voice replies switch. Hands-free keeps replies on. */
export function setVoiceReplies(on: boolean): void {
  if (state.handsFree) return;
  patch({ voiceReplies: on });
  if (!on && state.phase === 'speaking') stopSpeaking();
  void kv.set(VOICE_REPLIES_KEY, on ? '1' : '0').catch(() => undefined);
}

/* ------------------------------------------------------------------ inputs */

/**
 * Stops a reply mid-sentence because the person tapped. Only a food card that this very reply put up or changed, and
 * that is on screen, then counts as asked: its question was part of what was cut off and the card shows it. A question
 * carried over from an earlier turn has to be heard again first, and a delete question never counts this way (a local
 * yes after it played, or a tap, only).
 */
function bargeIn(): void {
  const wasSpeaking = state.phase === 'speaking' || isSpeaking();
  const cardId = bargeInCardId;
  nextTurnId();
  stopSpeaking();
  if (!wasSpeaking) return;
  lastSpeakEnd = Date.now();
  const p = state.pending;
  if (p?.kind === 'food' && p.id === cardId && p.promptSpokenAt === 0 && state.open && !state.docked && appActive) {
    setPending({ ...p, promptSpokenAt: Date.now() });
  }
}

/** The orb: listen when idle or paused, finish the phrase while listening, cut a reply short while speaking. */
export function tapOrb(): void {
  if (!state.open || state.needsKey) return;
  switch (state.phase) {
    case 'thinking':
      return;
    case 'listening':
      if (session && !session.ended) {
        if (handle) handle.stop();
        else session.stopAsked = true;
      }
      return;
    case 'speaking':
      bargeIn();
      startListening({ tapped: true });
      return;
    default:
      primeSpeech();
      if (state.micOff) {
        retryMic();
        return;
      }
      if (state.noVoice) return;
      if (state.handsFree && state.phase === 'paused' && pauseReason !== 'mic') {
        resumeHandsFree(true);
        return;
      }
      lastActivityAt = Date.now();
      startListening({ tapped: true });
  }
}

/** The typed box, and the "Try saying" / hint chips. A typed turn never reopens the mic afterwards (except hands-free). */
export function submitText(text: string): void {
  const said = text.trim().slice(0, 500);
  if (!state.open || !said || state.phase === 'thinking' || state.needsKey) return;
  if (state.phase === 'speaking') bargeIn();
  primeSpeech();
  const id = nextTurnId();
  lastActivityAt = Date.now();
  void handleUtterance(said, { typed: true, listenStartedAt: Date.now(), turnId: id });
}

/** 'Log it' / 'Confirm' on the card. */
export function confirmTap(): void {
  void answerByTap('yes');
}

/** 'Cancel food' / 'Keep it' on the card. */
export function cancelTap(): void {
  void answerByTap('no');
}

/** 'Edit on full card': hands the card to the review screen (where grams and the time can be changed by hand). */
export function editCardTap(): void {
  const p = state.pending;
  if (!state.open || !p || p.kind !== 'food' || state.busy || state.phase === 'thinking') return;
  let outcome: ActionOutcome;
  try {
    outcome = actions.openFullCard(p);
  } catch {
    return;
  }
  if (!outcome.ok) {
    patch({ notice: outcome.say ?? null });
    return;
  }
  // The review screen owns the card now: nothing to leave unsaved.
  setPending(null);
  handOff(outcome.navigate ?? APP_ROUTES.review);
}

/** A chip's Undo button. */
export function undoChip(chipId: string): void {
  const chip = findChip(chipId);
  if (!chip) return;
  void runChipUndo(chip).then((result) => {
    if (result === 'failed') patch({ notice: MSG.undoFailed });
    else if (result === 'changed') patch({ notice: MSG.undoChanged });
  });
}

/* ------------------------------------------------------------------ one turn */

function newTurn(mode: TurnMode): TurnCtx {
  return {
    id: mode.turnId,
    session: openSeq,
    reply: 0,
    prevAssistant: latestAssistantTurn(),
    lead: '',
    says: [],
    modelSays: new Set(),
    notes: [],
    acted: false,
    changed: false,
    navigate: null,
    handOff: false,
    fatal: false,
    stop: false,
    cardMade: false,
    cardShown: false,
    held: false,
    withheld: false,
    created: new Set(),
    heard: '',
  };
}

/** Shows what was heard and starts thinking. */
function beginTurn(text: string, mode: TurnMode): TurnCtx {
  const ctx = newTurn(mode);
  ctx.heard = text;
  pushTurn({ id: ++recordSeq, role: 'user', text, chips: [], ...(mode.typed ? { typed: true } : {}) });
  patch({ phase: 'thinking', liveText: '', liveStable: 0, notice: state.micOff || state.noVoice ? state.notice : null });
  return ctx;
}

/** This turn's assistant line, created when the first chip, card or the reply needs it. */
function ensureReply(ctx: TurnCtx): number {
  if (ctx.reply) return ctx.reply;
  ctx.reply = ++recordSeq;
  pushTurn({ id: ctx.reply, role: 'assistant', text: '', chips: [] });
  return ctx.reply;
}

function addChip(ctx: TurnCtx, chip: DoneChip): void {
  chipOrder.set(chip.id, ++orderSeq);
  const reply = ensureReply(ctx);
  patch({ turns: state.turns.map((t) => (t.id === reply ? { ...t, chips: [...t.chips, chip] } : t)) });
}

function addNote(ctx: TurnCtx, note: string): void {
  if (!ctx.notes.includes(note)) ctx.notes.push(note);
}

/**
 * A local or planner yes/no may answer the waiting item only when its question belongs to the latest assistant turn,
 * the card is on screen (sheet open, app in front), and, when spoken, the listening session began after the question
 * finished playing (so the app's own echo can never answer it). Typed and tapped answers cannot be an echo.
 */
function canAnswerPending(mode: TurnMode, prevAssistant: number = latestAssistantTurn()): boolean {
  const p = state.pending;
  if (!p || !state.open || state.docked || !appActive) return false;
  if (confirming.has(p.id)) return false; // its yes is being saved already
  if (p.askedTurn !== prevAssistant) return false;
  if (mode.typed) return true;
  // At or after: no session can start before the stamp (every listen opens after the reply ends or is cut off), and a
  // web barge-in stamps it and starts its listen in the same tap, often within the same millisecond.
  return p.promptSpokenAt > 0 && mode.listenStartedAt >= p.promptSpokenAt;
}

async function handleUtterance(text: string, mode: TurnMode): Promise<void> {
  const stale = () => state.turnId !== mode.turnId || !state.open;
  // The app's own reply coming back through the speaker: ignore it and keep listening. Only once per reply: the
  // speaker is quiet by the next listen, so a second match is the person repeating the reply's words on purpose
  // ("add this to breakfast"), and ignoring it again would loop.
  if (!mode.typed && lastSpoken && isEcho(text, lastSpoken, Date.now() - lastSpeakEnd)) {
    lastSpoken = '';
    scheduleListen(0);
    return;
  }
  const intent = localIntent(text);
  if (intent === 'stop') {
    // "Done" during a workout means the workout (finish_workout), not the assistant.
    const workoutWord = WORKOUT_DONE_WORDS.has(localPhrase(text));
    if (!workoutWord || !(await workoutLive())) {
      if (!stale()) closeVoice();
      return;
    }
    if (stale()) return;
  } else if (intent === 'undo') {
    // A delete/remove verb ("delete that", "remove the last one") with nothing waiting goes to the planner as a request
    // to delete a record when the app has nothing of its own to reverse, OR when its newest change is itself a delete,
    // discard or clear (the coach chat): reversing that would put back what the person just asked to delete. Every delete asks first, so
    // this can't remove anything unasked. Otherwise, and whenever something waits, the words stay a local undo;
    // "undo", "scratch that", "take it back" always do.
    const newest = newestUndoable();
    if (!state.pending && /\b(delete|remove)\b/.test(localPhrase(text)) && (!newest || /^(Deleted|Discarded|Removed|Cleared) /.test(newest.title))) {
      await plannerTurn(text, mode);
      return;
    }
    await localUndoTurn(text, mode);
    return;
  } else if ((intent === 'yes' || intent === 'no') && canAnswerPending(mode)) {
    if (intent === 'no' && state.pending?.kind === 'confirm' && CONFIRM_AMBIGUOUS_NO.test(localPhrase(text))) {
      // "Discard this workout …?" -> "discard it" means yes, but the word list says no: ask again, never cancel or
      // run. Not through localUndoTurn: a voice write newer than the question would be reversed instead.
      const ctx = beginTurn(text, mode);
      ctx.acted = true;
      addNote(ctx, PLAN_NOTES.reask); // finishTurn asks the question again, last
      if (isStale(ctx)) return;
      await finishTurn(ctx, mode);
      return;
    }
    await localAnswerTurn(text, intent, mode);
    return;
  } else if (!intent && state.handsFree && !mode.typed && wordCount(text) < 2 && (state.pending !== null || !lastReplyInvited())) {
    // One stray word in a noisy gym is not worth a planner call on the person's own key. Unless the app's own last
    // reply asked for something ("Which meal: lunch or dinner?", "Say the whole session…") and nothing waits: then a
    // one-word answer is the answer. While a card or question waits, its own question never makes one count.
    scheduleListen(0);
    return;
  }
  await plannerTurn(text, mode);
}

/**
 * Whole-phrase NO words that answer "Delete the …?" / "Discard this workout …?" with a yes: a waiting confirm question
 * is asked again instead of turned down. A food card keeps their meaning (they leave it unsaved). A regex literal, so
 * the string-literal check on app-spoken words never sees these intent words.
 */
const CONFIRM_AMBIGUOUS_NO = /^(discard it|throw it away|get rid of it)$/;

/** The latest reply asked for something: a "?" anywhere in it, or one of the app's statements that begins "Say ". */
function lastReplyInvited(): boolean {
  for (let i = state.turns.length - 1; i >= 0; i--) {
    const t = state.turns[i];
    if (t.role === 'assistant') return t.text.includes('?') || /(^|[.!?]\s+)Say /.test(t.text);
  }
  return false;
}

/**
 * A spoken "undo" (or "scratch that", "delete that"…) reverses the newest thing done, where putting up or changing the
 * waiting card or question counts as a thing done. A voice write made after it is reversed (and the item asked again).
 * Otherwise the words are about the item, never about an older write: a corrected card steps back one version and a
 * fresh card is left unsaved (the next "undo" then reaches the writes before it), while a question is asked again
 * until it is answered ("delete that" could mean yes).
 */
async function localUndoTurn(text: string, mode: TurnMode): Promise<void> {
  const ctx = beginTurn(text, mode);
  ctx.acted = true;
  const p = state.pending;
  if (!p || chipNewerThanPending()) ctx.says.push(await undoNewestChip());
  else if (p.kind === 'confirm') addNote(ctx, PLAN_NOTES.reask); // finishTurn asks the question again, last
  else if (p.previous.length > 0) ctx.says.push(stepCardBack(ctx, p));
  else applyAnswer(ctx, await answerPending(p, 'no'), p);
  if (isStale(ctx)) return;
  await finishTurn(ctx, mode);
}

async function localAnswerTurn(text: string, intent: 'yes' | 'no', mode: TurnMode): Promise<void> {
  const pending = state.pending;
  if (!pending) return;
  const ctx = beginTurn(text, mode);
  ctx.acted = true;
  if (mixedAsk === pending.id) {
    // The reply that asked it also asked something else: the yes or no could be for either, so it answers nothing and
    // finishTurn asks the item's question again, alone.
    addNote(ctx, MSG.eitherQuestion);
  } else {
    applyAnswer(ctx, await answerPending(pending, intent), pending);
    if (ctx.changed) await afterChange();
  }
  if (isStale(ctx)) return;
  await finishTurn(ctx, mode);
}

/**
 * Answers the waiting item. `created` is the planner turn's Set when its `confirm` saves a food card, so a delete or
 * save later in the same plan knows the row just written; a local yes or a tap passes none (nothing runs after it).
 */
async function answerPending(pending: Pending, intent: 'yes' | 'no', created?: Set<string>): Promise<ActionOutcome> {
  try {
    if (intent === 'no') return actions.cancelPending(pending);
    const env = actionEnv(undefined, created);
    if (!env) return { ok: false, say: MSG.notReady };
    // While it saves, the card's buttons wait, and closing leaves it to finish (closeSession).
    confirming.add(pending.id);
    patch({ busy: true });
    try {
      return await actions.confirmPending(pending, env);
    } finally {
      confirming.delete(pending.id);
      patch({ busy: confirming.size > 0 });
    }
  } catch (e) {
    return { ok: false, say: spokenError(e).say };
  }
}

/** The outcome of answering `answered`: applied as usual, or as a stale outcome when the turn moved on meanwhile. */
function applyAnswer(ctx: TurnCtx, o: ActionOutcome, answered: Pending): void {
  if (isStale(ctx)) applyStaleOutcome(ctx, o, answered);
  else applyOutcome(ctx, o);
}

async function answerByTap(intent: 'yes' | 'no'): Promise<void> {
  const pending = state.pending;
  if (!state.open || !pending || state.busy || state.phase === 'thinking') return;
  if (state.phase === 'speaking') bargeIn();
  const id = nextTurnId(); // a tap answers the card: the mic stops
  const mode: TurnMode = { typed: true, listenStartedAt: Date.now(), turnId: id };
  const ctx = newTurn(mode);
  ctx.acted = true;
  patch({ busy: true, phase: 'thinking', liveText: '', liveStable: 0 });
  const outcome = await answerPending(pending, intent);
  patch({ busy: confirming.size > 0 });
  applyAnswer(ctx, outcome, pending);
  if (ctx.changed) await afterChange();
  if (isStale(ctx)) return;
  await finishTurn(ctx, mode);
}

function historyBefore(): TurnRecord[] {
  // The utterance itself goes to the planner separately; this is what came before it.
  return state.turns
    .slice(0, -1)
    .filter((t) => t.text || t.chips.length)
    .slice(-HISTORY_TURNS)
    .map((t) => {
      if (t.role === 'user' || !t.chips.length) return { role: t.role, text: t.text };
      const done = t.chips.map((c) => (c.undone ? `${c.title} (undone)` : c.title)).join('; ');
      return { role: t.role, text: `${t.text} [Done: ${done}]`.trim() };
    });
}

async function plannerTurn(text: string, mode: TurnMode): Promise<void> {
  const stale = () => state.turnId !== mode.turnId || !state.open;
  // The open-time key check is quick; a key-less request would only fail.
  const ready = keyCheck ? await keyCheck : true;
  if (stale()) return;
  if (!ready) {
    nextTurnId();
    patch({ needsKey: true, phase: 'idle', typing: false, liveText: '', liveStable: 0 });
    return;
  }
  const ctx = beginTurn(text, mode);
  const b = bridge;
  if (!b) {
    ctx.says.push(MSG.notReady);
    await finishTurn(ctx, mode);
    return;
  }
  if (state.handsFree) recordPlannerCall();
  const controller = new AbortController();
  abort = controller;
  const timer = setTimeout(() => controller.abort(), PLAN_TIMEOUT_MS);
  let plan: PlanResult;
  try {
    const pending = state.pending;
    plan = await planTurn(
      {
        utterance: text,
        ...(mode.alsoHeard?.length ? { alsoHeard: mode.alsoHeard } : {}),
        history: historyBefore(),
        pathname: b.pathname,
        pending: pending ? actions.summarisePending(pending) : null,
        profile: b.profile,
        targets: b.targets,
        unit: unitOverride ?? b.unit,
        viewedDay: viewedDay || b.day,
      },
      controller.signal,
    );
  } catch (e) {
    if (isStale(ctx)) return; // closed, backgrounded or overtaken: the abort is ours, say nothing
    const err = spokenError(e);
    ctx.says.push(err.say);
    if (err.openKeys) addChip(ctx, { id: nextChipId(), kind: 'open', title: 'Set up AI key', openHref: APP_ROUTES.keys });
    ctx.fatal = err.fatal;
    await finishTurn(ctx, mode);
    return;
  } finally {
    clearTimeout(timer);
    if (abort === controller) abort = null;
  }
  // Closed or overtaken while thinking: the plan is discarded and none of it runs.
  if (isStale(ctx)) return;
  ctx.lead = plan.say;
  ctx.notes.push(...plan.notes);
  ctx.acted = plan.actions.length > 0;
  // The actions get an abort of their own (the planner's is done): nextTurnId aborts it with the turn, and the time
  // limit in runActions aborts it when an action's AI call hangs.
  const work = new AbortController();
  abort = work;
  try {
    await runActions(ctx, plan.actions, mode, work);
  } finally {
    if (abort === work) abort = null;
  }
  // What already ran stays done (its chip keeps its Undo), so the screens refresh even if the turn went stale.
  if (ctx.changed) await afterChange();
  if (isStale(ctx)) return;
  await finishTurn(ctx, mode);
}

async function runActions(ctx: TurnCtx, list: PlannedAction[], mode: TurnMode, work: AbortController): Promise<void> {
  // An exercise this plan opened (open_screen 'exercise', or next_exercise), and which of the two opened it. Its screen
  // only opens after the reply, so until then the Log sets screen still registered is the one from before: a set or a
  // cardio session said without naming an exercise ("open bench and log 80 for 8", "next exercise, 60 for 10", "open
  // treadmill and log 30 minutes") goes to the exercise just opened, never to the old screen's. If that open failed (it
  // asked which one), the set waits too. delete_set follows only an open_screen ("open bench and delete my last set"):
  // normalisePlan moves it last, so "delete my last set and go to the next exercise" arrives after next_exercise, and
  // the exercise just moved to has no sets yet. Anything next_exercise did, even a failure, leaves delete_set as it is.
  let opened: OpenedExercise | null = null;
  for (const planned of list) {
    if (isStale(ctx)) return;
    // An action ran out of time: the rest is left undone, and the reply says so.
    if (work.signal.aborted) {
      addNote(ctx, PLAN_NOTES.partial);
      return;
    }
    let action = planned;
    const follows =
      action.type === 'log_set' ||
      action.type === 'repeat_set' ||
      action.type === 'log_cardio' ||
      (action.type === 'delete_set' && opened?.via === 'open');
    if (follows && opened && !action.targetId && !action.name) {
      if ('failed' in opened) continue;
      action = { ...action, targetId: opened.targetId, name: opened.name }; // never the `via`
    }
    if (isCardAction(action)) {
      // The sheet is about to close for the camera, or a card is already waiting from this turn.
      if (ctx.handOff) continue;
      if (ctx.cardMade) {
        addNote(ctx, PLAN_NOTES.oneCard);
        continue;
      }
    }
    // What a confirm or cancel answers, so a save that lands after the turn went stale clears exactly that card.
    const answering = action.type === 'confirm' || action.type === 'cancel' ? state.pending : null;
    const timer = setTimeout(() => work.abort(), AI_ACTION_TIMEOUT_MS[action.type] ?? ACTION_TIMEOUT_MS);
    let outcome: ActionOutcome | null;
    try {
      outcome = await runAction(ctx, action, mode, work.signal);
    } catch (e) {
      // Closed, backgrounded or overtaken: the abort is ours, and nothing is said.
      if (isStale(ctx)) return;
      if (isLeftBehind(e)) {
        ctx.says.push(MSG.stillRunning);
        outcome = null;
      } else {
        // An AbortError here is the time limit: the AI call stopped before anything was written ("That took too long.").
        const err = spokenError(e);
        if (err.openKeys) addChip(ctx, { id: nextChipId(), kind: 'open', title: 'Set up AI key', openHref: APP_ROUTES.keys });
        outcome = { ok: false, say: err.say, fatal: err.fatal };
      }
    } finally {
      clearTimeout(timer);
    }
    if (isStale(ctx)) {
      if (outcome) applyStaleOutcome(ctx, outcome, answering);
      return;
    }
    if (outcome) applyOutcome(ctx, outcome);
    if (action.type === 'open_screen' && action.screen === 'exercise') {
      opened = outcome?.ok ? { targetId: action.targetId, name: action.targetId ? null : action.name, via: 'open' } : { failed: true, via: 'open' };
    } else if (action.type === 'next_exercise') {
      const next = nextExerciseOpened(outcome);
      if (next) opened = next;
    }
  }
}

/** The exercise a plan's open_screen ('open') or next_exercise ('next') opened, or that it failed to. */
type OpenedExercise = { targetId: string | null; name: string | null; via: 'open' | 'next' } | { failed: true; via: 'open' | 'next' };

/**
 * What a next_exercise outcome opened, for later unnamed sets in the same plan: the exercise of its Log sets route,
 * a failure when it could not move on (the set waits rather than land on the exercise being left), or null when it
 * stayed on the open exercise (the one with sets left), where later sets belong.
 */
function nextExerciseOpened(o: ActionOutcome | null): OpenedExercise | null {
  if (!o?.ok) return { failed: true, via: 'next' };
  if (!o.navigate) return null;
  const id = exerciseIdFromHref(o.navigate);
  return id ? { targetId: `ex-${id}`, name: null, via: 'next' } : { failed: true, via: 'next' };
}

async function runAction(ctx: TurnCtx, action: PlannedAction, mode: TurnMode, signal: AbortSignal): Promise<ActionOutcome | null> {
  const pending = state.pending;
  // Whatever an action left behind returns later is accounted for, never acted on.
  const late = (o: ActionOutcome) => {
    applyStaleOutcome(ctx, o, null);
    if (o.changed) void afterChange();
  };
  switch (action.type) {
    case 'confirm':
      // normalisePlan already required a clear yes in the words; the card still has to have been heard and seen.
      // A delete question never resolves this way (a local yes or a tap only).
      if (!pending) return null;
      if (mixedAsk === pending.id) {
        addNote(ctx, MSG.eitherQuestion); // the yes could be for the other question asked with it
        ctx.held = true;
        return null;
      }
      if (pending.kind !== 'food' || !canAnswerPending(mode, ctx.prevAssistant)) {
        addNote(ctx, PLAN_NOTES.reask);
        return null;
      }
      // The turn's Set: the saved card's row is keyed before a delete_meal / save_meal later in this plan.
      return answerPending(pending, 'yes', ctx.created);
    case 'cancel':
      if (!pending) return null;
      if (mixedAsk === pending.id) {
        addNote(ctx, MSG.eitherQuestion);
        ctx.held = true;
        return null;
      }
      return answerPending(pending, 'no');
    case 'fix_food':
      // An earlier action in this plan already answered the card (or there never was one): say so rather than drop
      // the correction without a word.
      if (pending?.kind !== 'food') {
        addNote(ctx, MSG.noCardToFix);
        return null;
      }
      if (!action.text) return null;
      // The actions' signal reaches fixAnalysis (the actions module's optional third argument).
      return untilAborted(actions.fixPendingFood(pending, action.text, signal), signal, late);
    case 'edit_card':
      if (pending?.kind !== 'food') {
        addNote(ctx, MSG.noCardToOpen);
        return null;
      }
      return actions.openFullCard(pending);
    case 'undo':
      ctx.says.push(await undoNewest(ctx));
      return null;
    case 'hands_free': {
      const refusal = applyHandsFree(action.on === true);
      if (refusal) return { ok: false, say: refusal };
      return { ok: true, say: action.on ? MSG.handsFreeOn : MSG.handsFreeOff };
    }
    case 'stop':
      ctx.stop = true;
      return null;
    default: {
      // Re-read before every action (show_day or set_units may have just changed it); the turn's Set is shared by all.
      const env = actionEnv(signal, ctx.created, ctx.heard);
      if (!env) return { ok: false, say: MSG.notReady };
      return untilAborted(actions.executeAction(action, env, pending), signal, late);
    }
  }
}

function applyOutcome(ctx: TurnCtx, o: ActionOutcome): void {
  // A new card replaces whatever waited (a fix keeps its history). A card this turn can't show (a second one, e.g. a
  // menu item from log_saved, or the sheet is closing for the camera) is dropped whole: its read-back would describe a
  // card that never appears. A card is never a write, so nothing else is lost.
  if (o.pending && !offerPending(ctx, o.pending)) return;
  if (o.chip) addChip(ctx, o.chip);
  if (o.changed) ctx.changed = true;
  if (o.fatal) ctx.fatal = true;
  if (o.say) {
    if (o.modelSay) ctx.modelSays.add(ctx.says.length);
    ctx.says.push(o.say);
  }
  if (o.navigate) ctx.navigate = o.navigate;
  if (o.handOff) ctx.handOff = true;
  if (!o.pending && o.clearPending) setPending(null);
}

/**
 * An outcome that arrived after its turn went stale (a newer turn, stop, close, the app going to the background) or
 * after its action was left behind. What it did stays done, but nothing about it is said, opened or asked:
 *   - a card or question it brings is left unsaved (never the one waiting now, which belongs to someone else's turn);
 *   - a save of the card still waiting clears that card, so it can never be saved twice (`answered`: what it answered);
 *   - its chip, with the Undo, is kept only while the session it was made in is still open;
 *   - a change still refreshes the screens (`changed`; the caller runs afterChange).
 */
function applyStaleOutcome(ctx: TurnCtx, o: ActionOutcome, answered: Pending | null): void {
  const waiting = state.pending;
  if (o.pending && o.pending.id !== waiting?.id) {
    try {
      actions.cancelPending(o.pending);
    } catch {
      // Nothing was saved either way.
    }
  }
  const sameSession = ctx.session === openSeq && state.open;
  if (sameSession && answered && o.clearPending && !o.pending && waiting?.id === answered.id) {
    setPending(null);
    // The card that opened the sheet in hands-free is answered: fold back into the bar, as afterReply would.
    if (state.handsFree && undockedForCard && undockedForReply === null && !state.docked) {
      undockedForCard = false;
      undockedForReply = null;
      patch({ docked: true });
    }
  }
  if (sameSession && o.chip) addChip(ctx, o.chip);
  if (o.changed) ctx.changed = true;
}

/**
 * A new card or question from this turn. It belongs to this turn, and in hands-free it opens the sheet. False when it
 * was not taken (the caller then drops the whole outcome).
 */
function offerPending(ctx: TurnCtx, next: Pending): boolean {
  // A card from a turn the person already left never goes up (applyStaleOutcome leaves those unsaved).
  if (isStale(ctx)) return false;
  const old = state.pending;
  const sameItem = !!old && old.id === next.id;
  const fixed = !!old && old.kind === 'food' && next.kind === 'food' && next.previous.length === old.previous.length + 1;
  // A second card this turn, or one that would replace an item whose yes or no the gate just held, waits its turn.
  if ((ctx.cardMade || (ctx.held && old)) && !sameItem && !fixed) {
    addNote(ctx, PLAN_NOTES.oneCard);
    return false;
  }
  if (ctx.handOff) return false;
  let history = cardHistory;
  if (old && !sameItem && !fixed) {
    // A different card replaced a waiting one: say so rather than drop it silently.
    try {
      actions.cancelPending(old);
    } catch {
      // Nothing was saved either way.
    }
    addNote(ctx, MSG.replacedCard);
    history = [];
  } else if (!old) history = [];
  if (fixed && old && old.kind === 'food') history = [...history, { warnings: old.guardWarnings, notes: old.notes, order: pendingOrder }];
  ctx.cardMade = true;
  if (next.kind === 'food') ctx.cardShown = true;
  const reply = ensureReply(ctx);
  setPending({ ...next, askedTurn: reply, promptSpokenAt: 0 });
  cardHistory = history;
  // A new item, a new version of the card, or the same card back with its warning after a yes is the newest thing
  // done; the same item merely asked again is not.
  const rewarned = !!old && old.kind === 'food' && next.kind === 'food' && sameItem && old.errorsAcknowledged !== next.errorsAcknowledged;
  if (fixed || !sameItem || rewarned) pendingOrder = ++orderSeq;
  if (state.docked) {
    undockedForCard = true;
    patch({ docked: false });
  }
  return true;
}

/** Refresh the store once and tell focus loaders under the sheet to reload. */
async function afterChange(): Promise<void> {
  // Let React apply a day change from show_day first, so refresh() re-reads the day Today now shows.
  await new Promise((resolve) => setTimeout(resolve, 0));
  try {
    await bridge?.refresh();
  } catch {
    // The screens still reload on the data version.
  }
  bumpDataVersion();
}

/* ------------------------------------------------------------------ undo */

function newestUndoable(): DoneChip | null {
  for (let i = state.turns.length - 1; i >= 0; i--) {
    const chips = state.turns[i].chips;
    for (let j = chips.length - 1; j >= 0; j--) {
      const c = chips[j];
      if (c.undo && !c.undone && !undoing.has(c.id)) return c;
    }
  }
  return null;
}

/**
 * Runs a chip's undo once. 'changed': it deliberately left things alone because they changed since (it resolved
 * false: the rest already ran out, the weight was edited by hand…); the chip is then not undone and its Undo stays
 * off, since a second try would find the same.
 */
async function runChipUndo(chip: DoneChip): Promise<'done' | 'changed' | 'skipped' | 'failed'> {
  const undo = chip.undo;
  if (!undo || chip.undone || undoing.has(chip.id)) return 'skipped';
  undoing.add(chip.id);
  // Take the undo off before awaiting it, so a second tap or a spoken "undo" can never run it twice.
  replaceChip(chip.id, (c) => ({ ...c, undo: undefined }));
  try {
    if ((await undo()) === false) return 'changed';
    replaceChip(chip.id, (c) => ({ ...c, undone: true, undo: undefined }));
    await afterChange();
    return 'done';
  } catch {
    replaceChip(chip.id, (c) => ({ ...c, undo })); // put it back so it can be tried again
    return 'failed';
  } finally {
    undoing.delete(chip.id);
  }
}

/** The newest voice write that can still be undone, when it was made after the waiting item's current version. */
function chipNewerThanPending(): DoneChip | null {
  const chip = newestUndoable();
  return chip && (chipOrder.get(chip.id) ?? 0) > pendingOrder ? chip : null;
}

/** Puts the waiting food card back to its version before the last fix, exactly as it was then. */
function stepCardBack(ctx: TurnCtx, p: PendingFood): string {
  const analysis = p.previous[p.previous.length - 1];
  const saved = cardHistory[cardHistory.length - 1];
  const warnings = saved ? saved.warnings : guardAnalysis(analysis).warnings;
  const history = cardHistory.slice(0, -1);
  const reply = ensureReply(ctx);
  setPending({
    ...p,
    analysis,
    guardWarnings: warnings,
    notes: saved ? saved.notes : (analysis.notes ?? null),
    previous: p.previous.slice(0, -1),
    errorsAcknowledged: false,
    askedTurn: reply,
    promptSpokenAt: 0,
  });
  cardHistory = history;
  if (saved) pendingOrder = saved.order;
  ctx.cardShown = true;
  return MSG.cardBack;
}

/**
 * The planner's "undo" (the last thing the assistant did; turning a card down is its `cancel`): steps a corrected food
 * card back one version unless a voice write came after that fix, otherwise reverses the newest write.
 */
async function undoNewest(ctx: TurnCtx): Promise<string> {
  const p = state.pending;
  if (p && p.kind === 'food' && p.previous.length > 0 && !chipNewerThanPending()) return stepCardBack(ctx, p);
  return undoNewestChip();
}

/** Reverses the newest voice write that can still be undone. */
async function undoNewestChip(): Promise<string> {
  const chip = newestUndoable();
  if (!chip) return state.pending ? MSG.nothingToReverse : MSG.nothingToUndo;
  const result = await runChipUndo(chip);
  // An undo that found things changed since stops there rather than reach for an older chip the person may not mean:
  // that chip has lost its Undo, so the next "undo" reverses the one before it.
  if (result === 'changed') return MSG.undoChanged;
  if (result !== 'done') return MSG.undoFailed;
  // A chip's title can carry a raw name ("Symptom: no appetite"): say it without words an echo could act on.
  const title = hasLocalIntentPhrase(chip.title)
    ? chip.title
        .split(/\s+/)
        .filter((w) => w && !hasLocalIntentPhrase(w))
        .join(' ')
    : chip.title;
  return title && !hasLocalIntentPhrase(title) ? `Undone: ${title}.` : 'Undone.';
}

/* ------------------------------------------------------------------ the reply */

async function finishTurn(ctx: TurnCtx, mode: TurnMode): Promise<void> {
  if (isStale(ctx)) return;
  // The sheet closes after this reply (camera hand-off or "stop"): a waiting card is left unsaved, and the reply
  // says so instead of asking its question.
  const leaving = state.pending;
  if (leaving && (ctx.handOff || ctx.stop)) {
    try {
      actions.cancelPending(leaving);
    } catch {
      // Nothing was saved either way.
    }
    setPending(null);
    addNote(ctx, MSG.leftUnsaved);
  }
  let pending = state.pending;
  // Everything is shown. The model's words: the planner's lead and the coach's answer (an outcome with modelSay).
  const parts: ReplyPart[] = [
    { text: ctx.lead, model: true },
    ...ctx.says.map((text, i) => ({ text, model: ctx.modelSays.has(i) })),
    ...ctx.notes.map((text) => ({ text, model: false })),
  ];
  const base = parts
    .map((p) => p.text.trim())
    .filter(Boolean)
    .join(' ');
  const reply = ensureReply(ctx);
  // Whenever something waits at the end of a turn its question is asked again, last and never cut short. When this
  // reply also asks or invites something else, a plain yes or no after it answers nothing (localAnswerTurn).
  const question = pending ? questionFor(pending) : '';
  if (pending) {
    pending = { ...pending, askedTurn: reply, promptSpokenAt: 0 };
    setPending(pending);
    mixedAsk = asksSomethingElse(parts) ? pending.id : null;
  } else mixedAsk = null;
  setTurnText(reply, [base, question].filter(Boolean).join(' '));
  if (state.handsFree) noActionStreak = ctx.acted || state.pending ? 0 : noActionStreak + 1;
  if (ctx.fatal && state.handsFree) {
    // A key or quota problem: hands-free goes off at once (no retries on the person's key). Show the sheet.
    applyHandsFree(false);
  }
  // Too long to say in full: the app's own sentences (read-backs, warnings, fixed safety copy such as "Contact your
  // doctor…") go first and whole; the model's words are said whole or stay on screen. A coach answer gets the room
  // its own length rule needs ("two to six sentences").
  const max = ctx.modelSays.size ? COACH_SPEECH_MAX : SPEECH_MAX;
  const { text: said, withheld } = spokenReply(parts, !!pending, question ? max - question.length : max, SPEECH_APP_MAX - question.length);
  ctx.withheld = withheld;
  if (withheld && state.handsFree) {
    // "The rest is on screen" has to be true: the docked bar shows no reply, so the sheet stays open (or opens) for
    // this reply and docks after the next one.
    undockedForReply = reply;
    if (state.docked) patch({ docked: false });
  }
  const spoken = question ? [said, forSpeech(question, 10_000)].filter(Boolean).join(' ') : said;
  // False when the question was neither heard to the end nor meant to be read instead (replies switched off).
  let asked = true;
  if ((state.voiceReplies || state.handsFree) && appActive && spoken) {
    if (voiceBusy() === 'screen') {
      // A screen mic (Say your set, voice typing) is listening: its recogniser would type the reply out as the
      // person's words (a read-back can parse as a second set), so the reply is only shown. Its question still has to
      // be heard before a spoken yes counts.
      lastSpoken = '';
      asked = false;
    } else {
      patch({ phase: 'speaking' });
      // The echo check compares with its own 300-character cut from the start; the end (the question) is what the
      // mic is most likely to catch, so keep the end.
      lastSpoken = spoken.length > SPEECH_MAX ? spoken.slice(-SPEECH_MAX) : spoken;
      bargeInCardId = pending?.kind === 'food' && ctx.cardShown ? pending.id : null;
      await speak(spoken).catch(() => undefined);
      if (isStale(ctx)) return;
      bargeInCardId = null;
      lastSpeakEnd = Date.now();
      // A screen mic that started during the reply cut it short (voice.ts stops speech for it): the question was not
      // heard to the end.
      if (voiceBusy() === 'screen') asked = false;
    }
  } else lastSpoken = '';
  // The question has now been heard (or shown): a yes counts from the next listening session on.
  const now = state.pending;
  if (asked && now && pending && now.id === pending.id && now.promptSpokenAt === 0) setPending({ ...now, promptSpokenAt: Date.now() });
  afterReply(ctx, mode);
}

function afterReply(ctx: TurnCtx, mode: TurnMode): void {
  if (ctx.stop) {
    closeVoice();
    return;
  }
  if (ctx.handOff) {
    handOff(ctx.navigate);
    return;
  }
  if (ctx.navigate) {
    // Words this reply didn't say are on the sheet: the screen opens underneath it rather than closing it.
    goTo(ctx.navigate, ctx.withheld);
    if (!state.open) return;
  }
  if (state.handsFree) {
    // The card that opened the sheet has been answered, or the next reply came after one that opened it to be read:
    // fold back into the bar.
    if (!state.pending && !state.docked && undockedForReply !== ctx.reply && (undockedForCard || undockedForReply !== null)) {
      undockedForCard = false;
      undockedForReply = null;
      patch({ docked: true });
    }
    if (noActionStreak >= IDLE_TURN_LIMIT || plannerBudgetSpent()) {
      pauseHandsFree('tap');
      return;
    }
    scheduleListen(0);
    return;
  }
  // Conversation mode: one more listen after a spoken turn, none after a typed one or a key/quota problem.
  if (!mode.typed && !ctx.fatal) {
    scheduleListen(0);
    return;
  }
  patch({ phase: 'idle' });
}

/* ------------------------------------------------------------------ rest over (batch 2b) */

/**
 * Said when a rest runs out while the sheet or the hands-free bar is showing, between turns (the web build has no rest
 * notification, and in the gym the phone is often face down). No yes/no/undo/stop words, so its echo can't answer a
 * waiting question; a question that waits keeps its own heard-at time.
 */
export const REST_OVER_LINE = "Rest's over. Time for your next set.";
let watchedRestEndsAt = 0;

function onRestChanged(): void {
  const now = activeRest();
  const prevEndsAt = watchedRestEndsAt;
  watchedRestEndsAt = now ? now.endsAt : 0;
  // A rest that ran out: not one stopped early, and not one the next set's rest replaced.
  if (prevEndsAt && !now && Date.now() >= prevEndsAt - 1500) void sayRestOver();
}

async function sayRestOver(): Promise<void> {
  // Only between turns, with replies on; never over a screen mic, a typed message, or the person mid-sentence.
  if (!state.open || !appActive || state.typing) return;
  if (!(state.voiceReplies || state.handsFree)) return;
  if (voiceBusy() === 'screen') return;
  const listening = state.phase === 'listening';
  if (!listening && state.phase !== 'idle') return;
  if (listening && state.liveText.trim()) return;
  const gen = state.turnId;
  if (listening) cancelListening();
  clearListenTimer();
  patch({ phase: 'speaking' });
  lastSpoken = REST_OVER_LINE;
  await speak(REST_OVER_LINE).catch(() => undefined);
  lastSpeakEnd = Date.now();
  // A tap on the orb, a close or a new turn while it played takes over from here.
  if (state.turnId !== gen || !state.open || state.phase !== 'speaking') return;
  if (listening || state.handsFree) scheduleListen(0);
  else patch({ phase: 'idle' });
}

try {
  onRestChange(onRestChanged);
} catch {
  // A build without the rest timer: nothing to announce.
}

export const voiceModeModule = {
  useVoiceMode,
  openVoice,
  closeVoice,
  setHandsFree,
  tapOrb,
  submitText,
  undoChip,
  confirmTap,
  cancelTap,
  editCardTap,
  setVoiceReplies,
  voiceModeActive,
} satisfies VoiceModeModule;
