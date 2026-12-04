// Review check round6-fix-empty-question (round 6, after the round-5 fixes). Round 5 (round5-fix-notes-question) made
// assistantActions.ts fixPendingFood speak only the statements of the AI's notes, speakSafe(statementsOnly(notes)), so a
// question of the AI's own never stands right before the waiting card's question. The branch three lines above it was
// left as it was: when the re-estimate comes back with no items ("remove the eggs" on a card that only has eggs), the
// outcome is { ok: false, say: speakSafe(notes) || fixEmpty }, with the AI's notes whole. The card keeps waiting, and
// voiceMode.ts finishTurn asks its question again, last. So "Did you mean to swap them for something else?" is shown
// and spoken right before "Should I add this to breakfast?", and a "yes" meant for the AI's question saves the card
// (a local yes answers the waiting card). The rule (AGENTS.md, assistantTypes.ts): while something waits, its question is
// the only one a plain yes can answer. logFood's empty branch has the same line (a log_food that finds no food while
// another card waits). Not new in round 5: the round-5 fix covered only the branch with items.
//
// What this check does: the real fixPendingFood (assistantActions.ts with lib fakes, as round5-fix-notes-question.test.js)
// re-estimates a card, with fixAnalysis returning no items and a note that asks something. The real voiceMode.ts (the
// voicemode harness) puts a card up ("two eggs") and fixes it ("remove the eggs"), with the harness's fixPendingFood
// answering with that real outcome. It expects the note's question to be neither shown nor spoken while the card waits.
// Either an executor fix or a controller fix passes.
// Controls: the real outcome is a refusal that keeps the card (ok false, no new card); the card still waits; its own
// question is asked last.
// Run from macrosnap/: node e2e/unit.js e2e/review/round6-fix-empty-question.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const Module = require('module');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const LIB = path.join(ROOT, 'src/lib');

// --- 1. The executor's real re-estimate outcome (storage modules resolve to fakes, as promises.test.js).
const NAMES = ['./db', './trackers', './fasting', './glp1', './glucose', './planner', './logging', './supplements', './reminders', './remindersCore', './settings', './kv', './targets', './theme', './nutrientDb', './aiFeatures', './coach', './gymActions', './assistant'];
const VF = {};
for (const n of NAMES) {
  const f = `/virtual-round6-fix-empty${n.slice(1)}.js`;
  VF[n] = {};
  require.cache[f] = { id: f, filename: f, loaded: true, exports: VF[n], children: [], paths: [] };
}
const resolve0 = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (VF[request] && parent && parent.filename && parent.filename.startsWith(LIB + '/')) return `/virtual-round6-fix-empty${request.slice(1)}.js`;
  return resolve0.call(this, request, parent, ...rest);
};
const NOTE_QUESTION = 'Did you mean to swap them for something else?';
Object.assign(VF['./aiFeatures'], {
  // fixAnalysis as aiFeatures.ts returns it: the whole corrected meal (here: nothing left), plus the model's notes.
  fixAnalysis: async () => ({
    result: { dish_name: 'Eggs', confidence: 0.8, items: [], notes: `Removed the eggs, so the card would be empty. ${NOTE_QUESTION}` },
    warnings: [],
  }),
});
Object.assign(VF['./assistant'], { plannerModule: { spokenError: () => ({ say: 'Error.', openKeys: false, fatal: false }) } });
const realActions = require(path.join(LIB, 'assistantActions.ts')).actionsModule;
// The controller below gets the harness's fakes (voiceMode.ts imports through '@/lib/…', so nothing above leaks in).
Module._resolveFilename = resolve0;

// --- 2. The controller.
const { V, W, ok, tick, waitFor, view, act, card, end, done, latestAssistant } = require('../voicemode/harness');
const fakeActions = require('../voicemode/fakes/assistantActions').actionsModule;

async function hear(text) {
  const n = W.sessions.length;
  end(text);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

const QUESTION = 'Should I add this to breakfast?';

(async () => {
  const eggs = card('food-eggs');
  const emptied = await realActions.fixPendingFood(eggs, 'remove the eggs');
  ok('setup: the real re-estimate with no items is a refusal that keeps the card', emptied.ok === false && !emptied.pending && !emptied.clearPending, emptied);
  // The harness's fixPendingFood answers with that real outcome, for whichever card is waiting.
  fakeActions.fixPendingFood = async () => ({ ...emptied });

  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
  W.plans.length = 0;
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: eggs, say: 'Eggs: 150 calories.' });
  await hear('two eggs');
  W.plans.push({ say: 'Changing it.', actions: [act('fix_food', { text: 'remove the eggs' })], notes: [] });
  await hear('remove the eggs');

  const shown = latestAssistant(view()).text;
  const spoken = W.spoken.at(-1) || '';
  ok('control: the card still waits', view().pending?.id === 'food-eggs', view().pending && view().pending.id);
  ok('control: its own question is asked last', spoken.trim().endsWith(QUESTION), spoken);
  // The finding: the model's yes/no question stands right before the card's.
  ok("the AI note's yes/no question is neither shown nor spoken while the card waits", !shown.includes(NOTE_QUESTION) && !spoken.includes(NOTE_QUESTION), { shown, spoken });

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
