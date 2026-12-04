// Review check joins-2: an AI call inside an action (describeMeal for log_food, fixAnalysis, the coach) has no abort or
// time limit from the controller. planTurn gets a 12 s abort, but it is cleared before runActions, ActionEnv carries no
// signal, and describeMeal calls structured() without one (Gemini then runs its whole fallback chain; on Android a
// stalled socket has no client timeout). Meanwhile the turn stays 'thinking': the orb, typed text and the card ignore
// input and hands-free never listens again. Only Close gets out, and even Close leaves the request running.
//
// The fake action below never answers unless the controller gives it an AbortSignal (any AbortSignal on the env) and
// aborts it. The check passes once the controller either aborts the action's signal or times the action out itself.
// Long timers are sped up 100x so a setTimeout-based limit of up to a minute is reached in under a second.
// Run from macrosnap/:  node e2e/unit.js e2e/review/joins-2.test.js
process.env.FAKE_OS = 'android';
const realSetTimeout = global.setTimeout;
global.setTimeout = (fn, ms = 0, ...args) => realSetTimeout(fn, ms >= 1000 ? Math.ceil(ms / 100) : ms, ...args);

const H = require('../voicemode/harness.js');
const { V, W, ok, tick, waitFor, view, act, end, done } = H;

const signalIn = (env) => Object.values(env || {}).find((v) => v && typeof v === 'object' && typeof v.aborted === 'boolean' && typeof v.addEventListener === 'function') || null;
const abortError = () => Object.assign(new Error('Aborted'), { name: 'AbortError' });
const seen = [];
/** describeMeal on a stalled connection: settles only when the controller aborts it. */
W.execImpl = (_action, env) => new Promise((_resolve, reject) => {
  const signal = signalIn(env);
  seen.push(signal);
  if (!signal) return;
  if (signal.aborted) reject(abortError());
  else signal.addEventListener('abort', () => reject(abortError()));
});

/**
 * Waits for cond: a minute of (sped-up) app time, then 2 s more of real time. React Native's AbortSignal (the
 * abort-controller polyfill) has no AbortSignal.timeout, so any limit the app can use here runs on setTimeout.
 */
async function within(cond) {
  let over = false;
  const t = setTimeout(() => { over = true; }, 60_000);
  while (!cond() && !over) await tick(5);
  clearTimeout(t);
  if (!cond()) await waitFor(cond, 2_000);
  return cond();
}

(async () => {
  const n0 = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n0);
  V.setHandsFree(true);
  W.plans.push({ say: 'Estimating that.', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  end('log two eggs');
  await waitFor(() => view().phase === 'thinking' && seen.length === 1);

  const sessions = W.sessions.length;
  ok('a hung action AI call does not keep the turn thinking without limit', await within(() => view().phase !== 'thinking'), { phase: view().phase });
  ok('hands-free listens again after the hung action gives up', await within(() => W.sessions.length > sessions), { sessions: W.sessions.length - sessions, phase: view().phase });

  // When the controller hands the action a signal, closing must abort it (the request must not outlive the session).
  if (seen[0]) {
    W.plans.push({ say: 'Estimating that.', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
    end('log two eggs');
    await waitFor(() => seen.length === 2 && view().phase === 'thinking');
    V.closeVoice();
    ok('closing aborts the running action', !!seen[1] && seen[1].aborted);
  } else {
    V.closeVoice();
  }
  await tick(20);
  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
