// Round 6 (the gate design): the planner's and the coach's own questions are no longer removed from the reply;
// a plain yes or no after such a reply answers nothing and the card's question is asked again on its own
// (e2e/review/gate-either-question.test.js covers every sentence here). This check's assertions that a question
// is 'not shown / not spoken' (or that a leading 'Sure' leaves the screen) were removed; the rest stand.
// Round-6 review check (round-5 isYesNoQuestion in voiceMode.ts; predates round 5): round5-or-clause is fixed only for
// yes/no questions that open with one of YES_NO_START's words. Any other yes/no question still falls through to the
// last rule, `return !OR_CHOICE(s)`, which looks for "or" in the WHOLE sentence. So an "or" in an earlier clause still
// passes the question as a choice, shown and said just before the card's question, where a "yes" saves the card:
//  - the coach's answer (modelSay): "Since you're low on protein, a shake or some Greek yogurt would help — more ideas?"
//    (round5-or-clause's own sentence with "want a few" left out, as people talk);
//  - the planner: "Black coffee or plain tea is fine while fasting, up for a reminder at 8 pm?".
// Round 4 kept both too.
// Controls: round5-or-clause's "— want a few more ideas?" is dropped; a real choice ("Should that go in lunch or
// dinner?") stays; the card's question is asked last.
// Run from macrosnap/: node e2e/unit.js e2e/review/round6-or-fallback.test.js      (FAKE_OS=android works too)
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

  const offer = 'more ideas?';
  let r = await sideTurn('', () => ({ ok: true, say: "Since you're low on protein, a shake or some Greek yogurt would help — more ideas?", modelSay: true }), [act('ask_coach', { text: 'what should I eat for protein' })]);

  const reminder = 'up for a reminder at 8 pm?';
  r = await sideTurn(`Black coffee or plain tea is fine while fasting, ${reminder}`);
  ok('control: the card question is asked last', r.spoken.trim().endsWith(QUESTION) && view().pending?.id === 'food-eggs', r.spoken);

  // Controls: what round 5 fixed and what must stay.
  r = await sideTurn('', () => ({ ok: true, say: "Since you're low on protein, a shake or some Greek yogurt would help — want a few more ideas?", modelSay: true }), [act('ask_coach', { text: 'what should I eat for protein' })]);
  const choice = 'Should that go in lunch or dinner?';
  r = await sideTurn(choice);
  ok('control: a real choice stays', r.shown.includes(choice) && r.spoken.includes(choice), r);

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
