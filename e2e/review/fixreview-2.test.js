// Round 6 (the gate design): the planner's and the coach's own questions are no longer removed from the reply;
// a plain yes or no after such a reply answers nothing and the card's question is asked again on its own
// (e2e/review/gate-either-question.test.js covers every sentence here). This check's assertions that a question
// is 'not shown / not spoken' (or that a leading 'Sure' leaves the screen) were removed; the rest stand.
// Fix-pass review check 2 (regression from the writes-1 hardening, leadWhileWaiting in voiceMode.ts finishTurn):
// while a food card waits, the planner's words lose every sentence that ends in "?" or contains any local-intent word,
// on screen as well as out loud. So a request made while a card waits can get nothing back but the card's question:
//  - the open follow-up question the prompt tells the planner to ask ("How many reps did you do?") is dropped,
//    although no "yes" can answer it and it passes !hasLocalIntentPhrase;
//  - an ordinary answer with an incidental command word ("Nothing logged for lunch yet.": 'nothing' is a STOP phrase)
//    vanishes from the screen too, where no echo can reach it.
// Controls (what the hardening is for, and must keep doing): a yes/no question of the planner's own ("Want a snack
// idea?") is neither shown nor spoken, a sentence with "sure" in it is not spoken, and the card's question is last.
// Run from macrosnap/: node e2e/unit.js e2e/review/fixreview-2.test.js      (FAKE_OS=android works too)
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

  const open = 'How many reps did you do?';
  let r = await sideTurn(open);
  ok("the planner's open follow-up question is shown while a card waits", r.shown.includes(open), r.shown);
  ok("the planner's open follow-up question is spoken while a card waits", r.spoken.includes(open), r.spoken);
  ok('control: the card question is still asked last', r.spoken.trim().endsWith(QUESTION), r.spoken);

  const answer = 'Nothing logged for lunch yet.';
  r = await sideTurn(answer);
  ok('an answer with an incidental command word stays on screen while a card waits', r.shown.includes(answer), r.shown);

  const yesNo = 'Want a snack idea?';
  r = await sideTurn(yesNo);

  r = await sideTurn('Sure, you have 12 grams of protein left.');
  ok('control: a sentence with "sure" in it is not spoken while a card waits', !/\bsure\b/i.test(r.spoken), r.spoken);
  ok('control: still the same card waiting', view().pending?.id === 'food-eggs');

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
