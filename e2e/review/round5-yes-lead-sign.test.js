// Round 6 (the gate design): the planner's and the coach's own questions are no longer removed from the reply;
// a plain yes or no after such a reply answers nothing and the card's question is asked again on its own
// (e2e/review/gate-either-question.test.js covers every sentence here). This check's assertions that a question
// is 'not shown / not spoken' (or that a leading 'Sure' leaves the screen) were removed; the rest stand.
// Round-5 review check (round-4 YES_LEAD in voiceMode.ts): while a food card waits, a yes word leading the model's
// sentence is cut off together with the separators after it, `[\s,!.:;—–-]*`. That class also holds "-" and ".", so the
// minus sign or the leading point of the number that follows goes too, on screen and out loud:
//  - the coach's answer (modelSay), quoting its CONTEXT's signed trend ("changing -0.42 kg/week", coach.ts; the coach
//    is told to "quote their actual numbers"): "Okay, -0.42 kg a week is a steady pace." → "0.42 kg a week is a steady
//    pace." (the direction is lost);
//  - the planner: "Sure, .5 mg is what you logged last week." → "5 mg is what you logged last week." (a GLP-1 dose
//    said ten times too big).
// Controls: "Okay - 300 calories left." loses only its dash; "Yes. 2.5 mg logged last week." keeps 2.5; the card waits.
// Run from macrosnap/: node e2e/unit.js e2e/review/round5-yes-lead-sign.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { V, W, ok, tick, waitFor, view, act, card, end, done, latestAssistant } = require('../voicemode/harness');

async function say(heard) {
  const n = W.sessions.length;
  end(heard);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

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

  let r = await sideTurn('', () => ({ ok: true, say: 'Okay, -0.42 kg a week is a steady pace.', modelSay: true }), [act('ask_coach', { text: 'how is my weight going' })]);
  ok("the coach's signed trend keeps its minus sign on screen", r.shown.includes('-0.42 kg a week'), r.shown);
  ok('… and out loud', r.spoken.includes('-0.42'), r.spoken);

  r = await sideTurn('Sure, .5 mg is what you logged last week.');
  ok('a dose written ".5 mg" is not shown as "5 mg"', !/(^|\s)5 mg/.test(r.shown), r.shown);
  ok('… nor said as "5 milligrams"', !/(^|\s)5 milligrams/.test(r.spoken), r.spoken);

  r = await sideTurn('Okay - 300 calories left.');
  r = await sideTurn('Yes. 2.5 mg logged last week.');
  ok('control: a decimal after "Yes." stays whole', r.shown.includes('2.5 mg logged last week.'), r.shown);
  ok('control: the card still waits', view().pending?.id === 'food-eggs');

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
