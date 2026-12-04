// Review check writes-3 (the controller's part): when fix_food or edit_card finds no waiting food card (an earlier
// action in the same plan answered it, or there never was one), the reply says so instead of dropping the correction
// without a word. (normalisePlan dropping a confirm planned alongside fix_food is the planner's part: writes-3.test.js.)
// Run from macrosnap/: node e2e/unit.js e2e/review/writes-3-controller.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { V, W, L, ok, tick, waitFor, view, act, card, end, done } = require('../voicemode/harness');
const A = require('../voicemode/fakes/assistantActions').actionsModule;

const FIX_NOTE = "There isn't a food card to change.";
const OPEN_NOTE = "There isn't a food card to open.";

async function say(heard) {
  const n = W.sessions.length;
  end(heard);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

(async () => {
  ok('the notes pass the echo check', !L.hasLocalIntentPhrase(FIX_NOTE) && !L.hasLocalIntentPhrase(OPEN_NOTE));
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length === 1, 4000);
  await tick(5);

  // Nothing waits at all.
  let fixes = 0;
  const realFix = A.fixPendingFood;
  A.fixPendingFood = async (...args) => { fixes++; return realFix(...args); };
  W.plans.push({ say: '', actions: [act('fix_food', { text: 'make it three eggs' })], notes: [] });
  await say('make it three eggs');
  ok('fix_food with no card says so', W.spoken.at(-1)?.includes(FIX_NOTE) && fixes === 0, W.spoken.at(-1));
  W.plans.push({ say: '', actions: [act('edit_card')], notes: [] });
  await say('let me change the grams');
  ok('edit_card with no card says so', W.spoken.at(-1)?.includes(OPEN_NOTE) && W.pushes.length === 0, { spoken: W.spoken.at(-1), pushes: W.pushes });

  // A plan that answers the card first ([confirm, fix_food], fed straight to the controller): the correction is not
  // silently lost.
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-w3'), say: 'Eggs: 150 calories.' });
  await say('two eggs');
  W.plans.push({ say: '', actions: [act('confirm'), act('fix_food', { text: 'make it three eggs' })], notes: [] });
  await say('yeah make it three eggs');
  ok('a fix after the card was answered says so', W.spoken.at(-1)?.includes(FIX_NOTE), W.spoken.at(-1));
  A.fixPendingFood = realFix;

  V.closeVoice();
  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
