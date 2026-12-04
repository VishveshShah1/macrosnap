// Round 6 (the gate design): the planner's and the coach's own questions are no longer removed from the reply;
// a plain yes or no after such a reply answers nothing and the card's question is asked again on its own
// (e2e/review/gate-either-question.test.js covers every sentence here). This check's assertions that a question
// is 'not shown / not spoken' (or that a leading 'Sure' leaves the screen) were removed; the rest stand.
// Round-5 review check (sentencesOf in voiceMode.ts, which the round-4 filters all run on): a sentence ends at any
// . ! ? … followed by a space, so an abbreviation inside a question ("8 a.m. tomorrow", "Dr. Lee") cuts it in two. While
// a food card waits, the tail ("tomorrow?", "Lee?") is dropped as a yes/no question, but the head has lost its "?" and
// passes as a statement: it is shown and spoken just before the card's question, still a question a "yes" answers,
// and the line reads garbled ("Want a reminder at 8 a.m. Should I add this to breakfast?").
//  - "Want a reminder at 8 a.m. tomorrow?"
//  - the coach's answer (modelSay): "Should I remind you to call Dr. Lee?"
// sentencesOf is unchanged from before round 4 (pre-existing), but round 4 now runs the coach's longer answers and every
// app read-back through it.
// Control: a decimal ("72.4 kg") stays whole and an open question after it stays.
// Run from macrosnap/: node e2e/unit.js e2e/review/round5-abbrev-split.test.js      (FAKE_OS=android works too)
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

  let r = await sideTurn('Want a reminder at 8 a.m. tomorrow?');

  r = await sideTurn('', () => ({ ok: true, say: 'Should I remind you to call Dr. Lee?', modelSay: true }), [act('ask_coach', { text: 'remind me to call my doctor' })]);
  ok('control: the card still waits, its question last', view().pending?.id === 'food-eggs' && r.spoken.trim().endsWith(QUESTION), r.spoken);

  r = await sideTurn('Your last weigh-in was 72.4 kg. How many reps did you do?');
  ok('control: a decimal stays whole and the open question after it stays', r.shown.includes('72.4 kg.') && r.shown.includes('How many reps did you do?'), r.shown);

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
