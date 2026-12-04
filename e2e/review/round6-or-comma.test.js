// Round 6 (the gate design): the planner's and the coach's own questions are no longer removed from the reply;
// a plain yes or no after such a reply answers nothing and the card's question is asked again on its own
// (e2e/review/gate-either-question.test.js covers every sentence here). This check's assertions that a question
// is 'not shown / not spoken' (or that a leading 'Sure' leaves the screen) were removed; the rest stand.
// Round-6 review check (round-5 isYesNoQuestion in voiceMode.ts): a choice question is dropped as yes/no when a comma
// comes before its "or". Round 5 splits the question into clauses at , : ; — – and counts it as yes/no when any clause
// opens like a yes/no question (should/do/is/did…) with no "or" IN THAT CLAUSE. A list or an alternative usually puts
// the "or" after a comma, in a later clause:
//  - the planner, asked to change the waiting card: "Did you mean the eggs, or the toast?" (the clause "Did you mean
//    the eggs" has no "or");
//  - the planner, asked for a reminder: "Is that for the morning, afternoon or evening?".
// While a food card waits each is dropped on screen and out loud, so the person gets only "Should I add this to
// breakfast?" back: their request goes unanswered, and a "yes" saves the card unchanged. AGENTS.md: open questions and
// choices stay. Round 4 kept both (it judged only the last clause and the sentence's "or").
// Controls (round5-or-clause, round4-filters): "Tea or coffee both count, want me to log a cup?" and "Do you want me to
// log your water or not?" are dropped; "Should that go in lunch or dinner?" stays; the card's question is asked last.
// Run from macrosnap/: node e2e/unit.js e2e/review/round6-or-comma.test.js      (FAKE_OS=android works too)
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

async function sideTurn(lead, heard = 'something else while the card waits') {
  W.plans.push({ say: lead, actions: [], notes: [] });
  await say(heard);
  return reply();
}

(async () => {
  W.plans.length = 0;
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs and toast' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-eggs'), say: 'Eggs and toast: 250 calories.' });
  await say('two eggs and toast');
  ok('setup: the card waits', view().pending?.id === 'food-eggs');

  let q = 'Did you mean the eggs, or the toast?';
  let r = await sideTurn(q, 'make it bigger');
  ok('a choice with a comma before "or" stays on screen while a card waits', r.shown.includes(q), r.shown);
  ok('… and is said before the card question', r.spoken.includes(q) && r.spoken.trim().endsWith(QUESTION), r.spoken);

  q = 'Is that for the morning, afternoon or evening?';
  r = await sideTurn(q, 'remind me to take my vitamins');
  ok('a choice from a list ("morning, afternoon or evening") stays on screen while a card waits', r.shown.includes(q), r.shown);
  ok('… and is said', r.spoken.includes(q), r.spoken);

  // Controls: what round 5 and round 4 meant to drop and keep.
  r = await sideTurn('Tea or coffee both count, want me to log a cup?');
  r = await sideTurn('Do you want me to log your water or not?');
  q = 'Should that go in lunch or dinner?';
  r = await sideTurn(q);
  ok('control: a choice without a comma stays', r.shown.includes(q) && r.spoken.includes(q), r);
  ok('control: the card still waits, its question last', view().pending?.id === 'food-eggs' && r.spoken.trim().endsWith(QUESTION), r.spoken);

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
