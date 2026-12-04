// Review check round7-ai-note-invite (round 7, the last review before the release APK). The round-6 gate makes a plain
// yes or no answer nothing when the reply that asked the waiting card's question also asked or invited something else:
// any "?", or THE MODEL'S WORDS inviting an answer ("Let me know if…", INVITES_ANSWER in voiceMode.ts). But the gate
// only reads the model's words as model words when the outcome says so (modelSay), and the AI's own notes reach the
// person without it:
//   1. A fixed card's read-back. assistantActions.ts fixPendingFood says `${dish}: ${totals}. ${speakSafe(statementsOnly(notes))}`
//      with no modelSay, so finishTurn files the AI's notes as the app's own sentences, and for those the gate looks
//      for "?" only. fixAnalysis is told to "say briefly in notes what you changed"; a note like "Made it three eggs.
//      Let me know if the toast had butter." passes statementsOnly (no "?") and is shown AND spoken right before "Should
//      I add this to breakfast?". A "yes" meant for the butter saves the card on the first try. The very same sentence
//      as the planner's lead is gated (control below).
//   2. Every card's notes. logFood and fixPendingFood store statementsOnly(notes) on the card, and the voice sheet's
//      FoodCard prints them verbatim before "Nothing is saved until you say yes." (components/voice-mode.tsx). describeMeal
//      is told to "say which assumption you made in notes", so "Assumed a medium latte with whole milk. Let me know if it
//      was skim." sits on the card while the app asks "Should I add this to breakfast?". The card's notes are not part
//      of the reply at all, so nothing gates the yes. Round 6 made card notes statements-only so that "a question on it
//      would take a yes meant for the card" can't happen; an invitation does the same without a question mark.
// Outcome class 1: a record saved that the person did not clearly confirm (the yes could have been "yes, it was skim").
//
// What this check does: the real assistantActions.ts (lib fakes, as round5-fix-notes-question.test.js) produces the
// fix outcome and the new-card outcome, with fixAnalysis/describeMeal returning such notes. The real voiceMode.ts (the
// voicemode harness) then puts up / fixes the card with those outcomes, and the person says a plain "yes". It expects
// that a yes is never taken on the first try while the AI's invitation is shown, said or on the card. Either fix
// passes: gate on it (treat the AI's notes as model words, card notes included), or keep invitations off the card and
// out of the read-back (statementsOnly drops them as it drops questions).
// Controls: the same invitation as the planner's lead IS gated; a fixed card whose note is a plain statement still
// takes one yes.
// Run from macrosnap/: node e2e/unit.js e2e/review/round7-ai-note-invite.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const Module = require('module');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const LIB = path.join(ROOT, 'src/lib');

// --- 1. The executor's real outcomes (storage modules resolve to fakes, as promises.test.js).
const NAMES = ['./db', './trackers', './fasting', './glp1', './glucose', './planner', './logging', './supplements', './reminders', './remindersCore', './settings', './kv', './targets', './theme', './nutrientDb', './aiFeatures', './coach', './gymActions', './assistant'];
const VF = {};
for (const n of NAMES) {
  const f = `/virtual-round7-ai-note${n.slice(1)}.js`;
  VF[n] = {};
  require.cache[f] = { id: f, filename: f, loaded: true, exports: VF[n], children: [], paths: [] };
}
const resolve0 = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (VF[request] && parent && parent.filename && parent.filename.startsWith(LIB + '/')) return `/virtual-round7-ai-note${request.slice(1)}.js`;
  return resolve0.call(this, request, parent, ...rest);
};
const FIX_INVITE = 'Let me know if the toast had butter.';
const NEW_INVITE = 'Let me know if it was skim.';
let fixNotes = `Made it three eggs. ${FIX_INVITE}`;
Object.assign(VF['./aiFeatures'], {
  // As aiFeatures.ts returns them (already guarded): the meal, plus the model's notes.
  describeMeal: async () => ({
    result: { dish_name: 'Latte', confidence: 0.7, items: [{ name: 'Latte', estimated_grams: 350, calories: 190, protein_g: 12, carbs_g: 18, fat_g: 7 }], notes: `Assumed a medium latte with whole milk. ${NEW_INVITE}` },
    warnings: [],
  }),
  fixAnalysis: async ({ items }) => ({
    result: { dish_name: 'Three eggs and toast', confidence: 0.8, items: [{ ...items[0], name: 'Eggs', estimated_grams: 150, calories: 215, protein_g: 18 }], notes: fixNotes },
    warnings: [],
  }),
});
Object.assign(VF['./assistant'], { plannerModule: { spokenError: () => ({ say: 'Error.', openKeys: false, fatal: false }) } });
const realActions = require(path.join(LIB, 'assistantActions.ts')).actionsModule;
const { dayKey } = require(path.join(LIB, 'day.ts'));
// The controller below gets the harness's fakes (voiceMode.ts imports through '@/lib/…', so nothing above leaks in).
Module._resolveFilename = resolve0;

// --- 2. The controller.
const { V, W, ok, tick, waitFor, view, act, card, end, done, latestAssistant } = require('../voicemode/harness');
const fakeActions = require('../voicemode/fakes/assistantActions').actionsModule;

const QUESTION = 'Should I add this to breakfast?';
const EITHER = 'That could answer either question.';

async function hear(text) {
  const n = W.sessions.length;
  end(text);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

async function open() {
  V.closeVoice();
  await tick(5);
  W.plans.length = 0;
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
}

/** Eggs card up, then "make it three eggs" answered with the real fix outcome. Returns what the person saw and heard. */
async function eggsThenFix(fixed) {
  await open();
  const eggs = card('food-eggs');
  fakeActions.fixPendingFood = async (p) => ({ ...fixed, pending: { ...fixed.pending, id: `${p.id}-fix`, previous: [...p.previous, p.analysis], askedTurn: 0, promptSpokenAt: 0 } });
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: eggs, say: 'Eggs: 150 calories.' });
  await hear('two eggs');
  W.plans.push({ say: 'Changing it.', actions: [act('fix_food', { text: 'make it three eggs' })], notes: [] });
  await hear('make it three eggs');
  return { shown: latestAssistant(view()).text, spoken: W.spoken.at(-1) || '', cardNotes: view().pending?.notes || '', pending: view().pending?.id ?? null };
}

(async () => {
  // Path 1: the fixed card's read-back.
  const fixed = await realActions.fixPendingFood(card('food-eggs'), 'make it three eggs');
  ok('setup: the real re-estimate comes back as a waiting card', fixed.ok && fixed.pending && fixed.pending.kind === 'food', fixed);
  // Not asserted (a fix may change either): today the read-back carries the AI note and no modelSay.
  console.log('info: fix read-back', JSON.stringify({ say: fixed.say, modelSay: !!fixed.modelSay }));
  let r = await eggsThenFix(fixed);
  ok('setup: the fixed card waits and its question is asked last', r.pending === 'food-eggs-fix' && r.spoken.trim().endsWith(QUESTION), r);
  const visible1 = r.shown.includes(FIX_INVITE) || r.spoken.includes(FIX_INVITE) || r.cardNotes.includes(FIX_INVITE);
  let c0 = W.confirms;
  await hear('yes');
  const saved1 = W.confirms > c0;
  ok(
    'a plain yes is not taken on the first try while the AI note invites an answer (fixed card: shown, said, on the card)',
    !(saved1 && visible1),
    { saved: saved1, shown: r.shown, spoken: r.spoken, cardNotes: r.cardNotes, after: W.spoken.at(-1) },
  );
  if (!saved1) {
    // A fix must not make the card unanswerable by voice (e.g. by counting the card's own notes on every re-ask).
    await hear('yes');
    ok('… and once the first yes is held, the next yes saves the fixed card (the gate clears)', W.confirms === c0 + 1 && view().pending === null, { saved: W.confirms - c0, reply: W.spoken.at(-1) });
  }

  // Path 2: a new card's notes (describeMeal), printed on the card.
  const env = { profile: { age: 17 }, targets: {}, unit: 'kg', getViewedDay: () => dayKey(), pathname: '/', refresh: async () => {}, setUnit: async () => {}, setDay: () => {} };
  const fresh = await realActions.executeAction(act('log_food', { text: 'a latte' }), env, null);
  ok('setup: the real log_food comes back as a waiting card', fresh.ok && fresh.pending && fresh.pending.kind === 'food', fresh);
  await open();
  W.plans.push({ say: '', actions: [act('log_food', { text: 'a latte' })], notes: [] });
  W.execImpl = () => ({ ...fresh, pending: { ...fresh.pending, id: 'food-latte' } });
  await hear('a latte');
  const notes2 = view().pending?.notes || '';
  const shown2 = latestAssistant(view()).text;
  ok('setup: the latte card waits and its question is asked last', view().pending?.id === 'food-latte' && (W.spoken.at(-1) || '').trim().endsWith(QUESTION), W.spoken.at(-1));
  c0 = W.confirms;
  await hear('yes');
  const saved2 = W.confirms > c0;
  ok(
    'a plain yes is not taken on the first try while the card itself shows the AI note inviting an answer',
    !(saved2 && (notes2.includes(NEW_INVITE) || shown2.includes(NEW_INVITE))),
    { saved: saved2, cardNotes: notes2, shown: shown2 },
  );
  if (!saved2) {
    await hear('yes');
    ok('… and once the first yes is held, the next yes saves the latte card (the gate clears)', W.confirms === c0 + 1 && view().pending === null, { saved: W.confirms - c0, reply: W.spoken.at(-1) });
  }

  // Control: the same invitation as the planner's lead is gated (the gate counts it as inviting an answer).
  await open();
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-eggs'), say: 'Eggs: 150 calories.' });
  await hear('two eggs');
  W.plans.push({ say: FIX_INVITE, actions: [], notes: [] });
  await hear('and some toast');
  c0 = W.confirms;
  await hear('yes');
  ok('control: the same sentence as the planner\'s lead makes the first yes answer nothing', W.confirms === c0 && (W.spoken.at(-1) || '').includes(EITHER), W.spoken.at(-1));

  // Control: a fixed card whose note is only a statement still takes one yes.
  fixNotes = 'Made it three eggs.';
  const plain = await realActions.fixPendingFood(card('food-eggs'), 'make it three eggs');
  r = await eggsThenFix(plain);
  c0 = W.confirms;
  await hear('yes');
  ok('control: one yes saves a fixed card whose note is a plain statement', W.confirms === c0 + 1 && view().pending === null, { saved: W.confirms - c0, spoken: r.spoken });

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
