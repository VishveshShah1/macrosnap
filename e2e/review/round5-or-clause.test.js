// Round 6 (the gate design): the planner's and the coach's own questions are no longer removed from the reply;
// a plain yes or no after such a reply answers nothing and the card's question is asked again on its own
// (e2e/review/gate-either-question.test.js covers every sentence here). This check's assertions that a question
// is 'not shown / not spoken' (or that a leading 'Sure' leaves the screen) were removed; the rest stand.
// Round-5 review check (round-4 isYesNoQuestion in voiceMode.ts): while a food card waits, a yes/no question of the
// model's own is kept, shown AND spoken, whenever the word "or" appears ANYWHERE in its sentence, even in an earlier
// clause that has nothing to do with the question. isYesNoQuestion classifies the last clause but tests "or" on the
// whole sentence (`!/\bor\b/i.test(s) || /\bor not\b/i.test(s)`), so these count as a choice:
//  - the planner: "Tea or coffee both count, want me to log a cup?"
//  - the coach's answer (modelSay): "Since you're low on protein, a shake or some Greek yogurt would help — want a few
//    more ideas?" (the same offer round4-filters drops when it has no "or" before it)
// Each is said just before the card's question, so a "yes" meant for it saves the card. Before round 4 both were
// dropped (any "?" sentence not starting with a wh-word was).
// Controls: a real choice ("Should that go in lunch or dinner?") stays, "… or not?" is dropped, and the card's question
// is asked last.
// Run from macrosnap/: node e2e/unit.js e2e/review/round5-or-clause.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { V, W, ok, tick, waitFor, view, act, card, end, done, latestAssistant } = require('../voicemode/harness');

async function say(heard) {
  const n = W.sessions.length;
  end(heard);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

const QUESTION = 'Should I add this to breakfast?';
const reply = () => ({ shown: latestAssistant(view()).text, spoken: W.spoken.at(-1) || '' });

async function sideTurn(lead, exec = null, actions = []) {
  W.plans.push({ say: lead, actions, notes: [] });
  if (exec) W.execImpl = exec;
  await say('something else while the card waits');
  return reply();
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

  // The planner's own yes/no question, with an "or" in the clause before it.
  const planner = 'want me to log a cup?';
  let r = await sideTurn('Tea or coffee both count, want me to log a cup?');
  ok('control: the card question is asked last', r.spoken.trim().endsWith(QUESTION), r.spoken);

  // The coach's answer: the same offer round4-filters drops, now with an "or" earlier in its sentence.
  const offer = 'want a few more ideas?';
  const coach = "Since you're low on protein, a shake or some Greek yogurt would help — want a few more ideas?";
  r = await sideTurn('', () => ({ ok: true, say: coach, modelSay: true }), [act('ask_coach', { text: 'what should I eat for protein' })]);
  ok('control: the card still waits', view().pending?.id === 'food-eggs');

  // Controls: what round 4 meant to keep and drop.
  r = await sideTurn('Should that go in lunch or dinner?');
  ok('control: a real choice stays (shown and spoken)', r.shown.includes('Should that go in lunch or dinner?') && r.spoken.includes('Should that go in lunch or dinner?'), r);
  r = await sideTurn('Do you want me to log your water or not?');

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
