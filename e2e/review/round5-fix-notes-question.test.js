// Review check round5-fix-notes-question (round 5, last pass before the release APK). While something waits, the
// model's words lose their yes/no questions, so that the waiting card's question is the only one a plain "yes" can
// answer. Round 4 extended that to the coach's answer (ActionOutcome.modelSay). The fixed card's read-back is left out:
// assistantActions.ts fixPendingFood appends the AI's own notes, through speakSafe(), which only drops command words.
// So a note that asks something ("Made it three eggs. Do you want butter on the toast too?") is shown and spoken
// right before "Should I add this to breakfast?". A "yes" meant for the butter saves the card (the local yes answers
// the waiting card). The fix prompt asks for statements ("say briefly in notes what you changed"). But the app's rule
// is that a model's yes/no question never stands beside a waiting question, even when the model asks one (as the
// planner and coach filters do). Not new in round 4: fixPendingFood is unchanged.
//
// What this check does: the real fixPendingFood (assistantActions.ts with lib fakes, as promises.test.js) re-estimates
// a card, with fixAnalysis returning that note. The real voiceMode.ts (the voicemode harness, as round4-filters.test.js)
// then puts a card up ("two eggs") and fixes it ("make it three eggs"), with the harness's fixPendingFood answering
// with that real outcome. It expects the note's question to be neither shown nor spoken while the fixed card waits.
// Either an executor fix or a controller fix passes.
// Controls: the fixed card waits, and its own question is asked last.
// Run from macrosnap/: node e2e/unit.js e2e/review/round5-fix-notes-question.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const Module = require('module');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const LIB = path.join(ROOT, 'src/lib');

// --- 1. The executor's real re-estimate outcome (storage modules resolve to fakes, as promises.test.js).
const NAMES = ['./db', './trackers', './fasting', './glp1', './glucose', './planner', './logging', './supplements', './reminders', './remindersCore', './settings', './kv', './targets', './theme', './nutrientDb', './aiFeatures', './coach', './gymActions', './assistant'];
const VF = {};
for (const n of NAMES) {
  const f = `/virtual-round5-fix-notes${n.slice(1)}.js`;
  VF[n] = {};
  require.cache[f] = { id: f, filename: f, loaded: true, exports: VF[n], children: [], paths: [] };
}
const resolve0 = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (VF[request] && parent && parent.filename && parent.filename.startsWith(LIB + '/')) return `/virtual-round5-fix-notes${request.slice(1)}.js`;
  return resolve0.call(this, request, parent, ...rest);
};
const NOTE_QUESTION = 'Do you want butter on the toast too?';
Object.assign(VF['./aiFeatures'], {
  // fixAnalysis as aiFeatures.ts returns it (already guarded): the whole corrected meal, plus the model's notes.
  fixAnalysis: async ({ items }) => ({
    result: { dish_name: 'Three eggs and toast', confidence: 0.8, items: [{ ...items[0], name: 'Eggs', estimated_grams: 150, calories: 215, protein_g: 18 }], notes: `Made it three eggs. ${NOTE_QUESTION}` },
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
  const fixed = await realActions.fixPendingFood(eggs, 'make it three eggs');
  ok('setup: the real re-estimate comes back as a new waiting card', fixed.ok && fixed.pending && fixed.pending.kind === 'food', fixed);
  // The harness's fixPendingFood answers with that real outcome, for whichever card is waiting.
  fakeActions.fixPendingFood = async (p) => ({ ...fixed, pending: { ...fixed.pending, id: `${p.id}-fix`, previous: [...p.previous, p.analysis], askedTurn: 0, promptSpokenAt: 0 } });

  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
  W.plans.length = 0;
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: eggs, say: 'Eggs: 150 calories.' });
  await hear('two eggs');
  W.plans.push({ say: 'Changing it.', actions: [act('fix_food', { text: 'make it three eggs' })], notes: [] });
  await hear('make it three eggs');

  const shown = latestAssistant(view()).text;
  const spoken = W.spoken.at(-1) || '';
  ok('control: the fixed card waits', view().pending?.id === 'food-eggs-fix', view().pending && view().pending.id);
  ok('control: its own question is asked last', spoken.trim().endsWith(QUESTION), spoken);
  // The finding: the model's yes/no question stands right before the card's.
  ok("the AI note's yes/no question is neither shown nor spoken while the fixed card waits", !shown.includes(NOTE_QUESTION) && !spoken.includes(NOTE_QUESTION), { shown, spoken });

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
