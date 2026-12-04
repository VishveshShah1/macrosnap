// Round 6 (the gate design): the planner's and the coach's own questions are no longer removed from the reply;
// a plain yes or no after such a reply answers nothing and the card's question is asked again on its own
// (e2e/review/gate-either-question.test.js covers every sentence here). This check's assertions that a question
// is 'not shown / not spoken' (or that a leading 'Sure' leaves the screen) were removed; the rest stand.
// Round 4 (the session's own additions to the round-3 review fixes), while a food card waits:
//  - a yes word only leading the model's sentence goes and the rest stays ("Okay, how many reps did you do?" → "How
//    many reps did you do?"); a sentence that is only a yes word goes;
//  - "… or not?" is a yes/no question even though it has "or";
//  - the coach's answer (an outcome with modelSay) is filtered like the planner's words; with nothing waiting it is
//    shown and said whole;
//  - an app read-back that carries a raw name with a command word ("Logged No-Bake Bars") is shown but not said.
// The card's question is asked last every time.
// Run from macrosnap/: node e2e/unit.js e2e/review/round4-filters.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const path = require('path');
const { V, W, ok, tick, waitFor, view, act, card, end, done, latestAssistant } = require('../voicemode/harness');
const L = require(path.join(__dirname, '..', '..', 'src', 'lib', 'assistantLogic.ts'));

async function say(heard) {
  const n = W.sessions.length;
  end(heard);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

const QUESTION = 'Should I add this to breakfast?';
const reply = () => ({ shown: latestAssistant(view()).text, spoken: W.spoken.at(-1) || '' });

async function openWithCard() {
  W.plans.length = 0;
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-eggs'), say: 'Eggs: 150 calories.' });
  await say('two eggs');
}

async function sideTurn(lead, exec = null, actions = []) {
  W.plans.push({ say: lead, actions, notes: [] });
  if (exec) W.execImpl = exec;
  await say('something else while the card waits');
  return reply();
}

(async () => {
  await openWithCard();
  ok('setup: the card waits', view().pending?.id === 'food-eggs');

  let r = await sideTurn('Okay, how many reps did you do?');
  ok('… and spoken', r.spoken.includes('How many reps did you do?') && !/\bokay\b/i.test(r.spoken), r.spoken);
  ok('the card question is last', r.spoken.trim().endsWith(QUESTION), r.spoken);

  r = await sideTurn("Sure. Perfect, that's 12 grams of protein left.");
  ok('… spoken too', r.spoken.includes("That's 12 grams of protein left.") && !/\b(sure|perfect)\b/i.test(r.spoken), r.spoken);

  r = await sideTurn('Do you want me to log your water or not?');
  ok('a real choice stays', (await sideTurn('Should that go in lunch or dinner?')).shown.includes('Should that go in lunch or dinner?'));

  const coach = 'Sure! Eggs are a solid protein source. Want a few high-protein snack ideas?';
  r = await sideTurn('', () => ({ ok: true, say: coach, modelSay: true }), [act('ask_coach', { text: 'are eggs good protein' })]);
  ok("the coach's answer keeps its content while a card waits", r.shown.includes('Eggs are a solid protein source.') && r.spoken.includes('Eggs are a solid protein source.'), r);
  ok('the card question is last after the coach', r.spoken.trim().endsWith(QUESTION), r.spoken);
  ok('the card still waits after the coach', view().pending?.id === 'food-eggs');

  r = await sideTurn('', () => ({ ok: true, changed: true, say: 'Logged No-Bake Bars, 300 calories.', chip: { id: 'chip-nobake', kind: 'food', title: 'No-Bake Bars' } }), [act('log_saved', { name: 'no-bake bars' })]);
  ok('a read-back with a raw command word is shown while a card waits', r.shown.includes('Logged No-Bake Bars, 300 calories.'), r.shown);
  ok('… but not said', !r.spoken.includes('No-Bake') && !L.hasLocalIntentPhrase(r.spoken), r.spoken);
  ok('the card question is last after the read-back', r.spoken.trim().endsWith(QUESTION), r.spoken);
  V.closeVoice();

  // Control: with nothing waiting, the coach's answer is shown and said whole.
  W.plans.length = 0;
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
  r = await sideTurn('', () => ({ ok: true, say: coach, modelSay: true }), [act('ask_coach', { text: 'are eggs good protein' })]);
  ok("control: with nothing waiting the coach's answer is shown whole", r.shown.includes(coach), r.shown);
  ok("control: … and said whole", r.spoken.includes('Want a few high-protein snack ideas?') && r.spoken.includes('Eggs are a solid protein source.'), r.spoken);
  V.closeVoice();

  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
