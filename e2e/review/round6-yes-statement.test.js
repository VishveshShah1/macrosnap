// Round 6 (the gate design): the planner's and the coach's own questions are no longer removed from the reply;
// a plain yes or no after such a reply answers nothing and the card's question is asked again on its own
// (e2e/review/gate-either-question.test.js covers every sentence here). This check's assertions that a question
// is 'not shown / not spoken' (or that a leading 'Sure' leaves the screen) were removed; the rest stand.
// Round-6 review check (round-5 leadWhileWaiting in voiceMode.ts): while a food card waits, the planner's words keep a
// statement that asks for a yes. Round 5 stopped dropping sentences that merely contain a yes word (so advice like
// "make sure…" stays), and drops only bare yeses and sentences ending in "?". An invitation written as a statement is
// neither:
//   "Say yes and I'll log the water too."
// It stays on screen. Out loud, spokenReply leaves it out (it holds "yes") and says "The rest is on screen.", sending
// the person to read it just before "Should I add this to breakfast?". Their "yes", typed or said, then saves the card
// and the water is never logged. Round 4 dropped any sentence with a yes word (hasYesPhrase).
// Controls: advice with a yes word inside ("Make sure you drink water with it.") stays on screen; the card's question
// is asked last.
// Run from macrosnap/: node e2e/unit.js e2e/review/round6-yes-statement.test.js      (FAKE_OS=android works too)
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
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-eggs'), say: 'Eggs: 150 calories.' });
  await say('two eggs');
  ok('setup: the card waits', view().pending?.id === 'food-eggs');

  const invite = "Say yes and I'll log the water too.";
  let r = await sideTurn(invite, 'and I had a glass of water');
  ok('control: the card question is asked last', r.spoken.trim().endsWith(QUESTION) && view().pending?.id === 'food-eggs', r.spoken);

  const advice = 'Make sure you drink water with it.';
  r = await sideTurn(advice, 'is that a good breakfast');
  ok('control: advice with a yes word inside stays on screen', r.shown.includes(advice), r.shown);

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
