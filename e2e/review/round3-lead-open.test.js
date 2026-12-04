// Round 6 (the gate design): the planner's and the coach's own questions are no longer removed from the reply;
// a plain yes or no after such a reply answers nothing and the card's question is asked again on its own
// (e2e/review/gate-either-question.test.js covers every sentence here). This check's assertions that a question
// is 'not shown / not spoken' (or that a leading 'Sure' leaves the screen) were removed; the rest stand.
// Round-3 review check (fixreview-2 fix, leadWhileWaiting in voiceMode.ts): the fix keeps an open question only when
// its FIRST word is how/what/which/when/where/who/why/whose. Questions a "yes" cannot answer are still erased from the
// screen and the speaker while a card waits, which is the failure fixreview-2 was about:
//  - the choice the planner is told to ask ("If a time could be morning or evening, ask which", assistant.ts):
//    "Is that 8 in the morning or the evening?";
//  - an open question after a few words: "Got it, how many reps?", "So how many reps did you do?".
// The person then hears only the card's question, and the reminder or set they asked for is silently not done.
// Controls: a yes/no question of the planner's own ("Want a snack idea?") is still dropped, and the card's question is
// asked last.
// Run from macrosnap/: node e2e/unit.js e2e/review/round3-lead-open.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { V, W, ok, tick, waitFor, view, act, card, end, done, latestAssistant } = require('../voicemode/harness');

async function say(heard) {
  const n = W.sessions.length;
  end(heard);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

const QUESTION = 'Should I add this to breakfast?';

async function sideTurn(lead) {
  W.plans.push({ say: lead, actions: [], notes: [] });
  await say('something else while the card waits');
  return { shown: latestAssistant(view()).text, spoken: W.spoken.at(-1) || '' };
}

(async () => {
  W.plans.length = 0;
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-eggs'), say: 'Eggs: 150 calories.' });
  await say('two eggs');
  ok('setup: the card waits', view().pending?.id === 'food-eggs');

  for (const open of ['Is that 8 in the morning or the evening?', 'Got it, how many reps?', 'So how many reps did you do?']) {
    const r = await sideTurn(open);
    ok(`the question "${open}" (no yes can answer it) is shown while a card waits`, r.shown.includes(open), r.shown);
    ok(`the question "${open}" (no yes can answer it) is spoken while a card waits`, r.spoken.includes(open), r.spoken);
    ok(`control: the card question is still asked last after "${open}"`, r.spoken.trim().endsWith(QUESTION), r.spoken);
  }

  const r = await sideTurn('Want a snack idea?');
  ok('control: still the same card waiting', view().pending?.id === 'food-eggs');

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
