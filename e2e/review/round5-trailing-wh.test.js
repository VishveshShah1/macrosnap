// Round 6 (the gate design): the planner's and the coach's own questions are no longer removed from the reply;
// a plain yes or no after such a reply answers nothing and the card's question is asked again on its own
// (e2e/review/gate-either-question.test.js covers every sentence here). This check's assertions that a question
// is 'not shown / not spoken' (or that a leading 'Sure' leaves the screen) were removed; the rest stand.
// Round-5 review check (round-4 isYesNoQuestion in voiceMode.ts): while a food card waits, a yes/no question of the
// model's own is kept, shown AND spoken, when a trailing clause after its comma starts with a wh-word. Round 4 classifies
// only the LAST clause (`s.split(/[,:;—–]|\s-\s/).pop()`) to keep "Got it, how many reps?", so the mirror image passes as
// an open question:
//  - the planner: "Should I set a reminder for 8 pm, when your fast ends?"
//  - the coach's answer (modelSay): "Want to try Greek yogurt next time, which has even more protein?"
// Each is said just before the card's question, so a "yes" meant for it saves the card. Before round 4 both were
// dropped (they don't start with a wh-word).
// Controls: "Got it, how many reps?" (open) stays, "When you are ready, should I log your water too?" (round3-lead-yesno)
// is dropped, and the card's question is asked last.
// Run from macrosnap/: node e2e/unit.js e2e/review/round5-trailing-wh.test.js      (FAKE_OS=android works too)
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

  const planner = 'Should I set a reminder for 8 pm';
  let r = await sideTurn('Should I set a reminder for 8 pm, when your fast ends?');
  ok('control: the card question is asked last', r.spoken.trim().endsWith(QUESTION), r.spoken);

  const offer = 'Want to try Greek yogurt next time';
  const coach = 'Want to try Greek yogurt next time, which has even more protein?';
  r = await sideTurn('', () => ({ ok: true, say: coach, modelSay: true }), [act('ask_coach', { text: 'are eggs good protein' })]);
  ok('control: the card still waits', view().pending?.id === 'food-eggs');

  // Controls: what round 3 and round 4 fixed.
  r = await sideTurn('Got it, how many reps?');
  ok('control: an open question after a lead-in stays (shown and spoken)', r.shown.includes('How many reps?') || r.shown.includes('how many reps?'), r.shown);
  r = await sideTurn('When you are ready, should I log your water too?');

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
