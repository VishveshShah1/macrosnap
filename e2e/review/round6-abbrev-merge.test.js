// Round 6 (the gate design): the planner's and the coach's own questions are no longer removed from the reply;
// a plain yes or no after such a reply answers nothing and the card's question is asked again on its own
// (e2e/review/gate-either-question.test.js covers every sentence here). This check's assertions that a question
// is 'not shown / not spoken' (or that a leading 'Sure' leaves the screen) were removed; the rest stand.
// Round-6 review check (round-5 ABBREVIATION in voiceMode.ts sentencesOf): an abbreviation's point never ends a
// sentence now, even when it really does end one. "8 p.m." or "etc." at the END of a sentence glues it to the next
// sentence, and the filters then judge the pair as one sentence by its last "?":
//  - the coach's answer (modelSay) while a food card waits, to a 17-year-old: "At 17, keep fasts to 14 hours at most, so
//    finish eating by 8 p.m. Want a few dinner ideas?" The pair counts as one yes/no question and is dropped whole, on
//    screen and out loud, with no note. The under-18 fasting advice vanishes and only the card's question is said.
//    Round 4 dropped only "Want a few dinner ideas?".
//  - the planner while a card waits: "Try to finish eating by 7 or 8 p.m. Want me to set a reminder?" The pair has an
//    "or", so it passes as a choice, and the yes/no question is shown and said just before "Should I add this to
//    breakfast?". A yes meant for the reminder saves the card. Round 4 dropped the question.
// Controls (round5-abbrev-split, what ABBREVIATION is for): "Want a reminder at 8 a.m. tomorrow?" and "Should I remind
// you to call Dr. Lee?" are not shown in part; a decimal stays whole; the card's question is asked last.
// Run from macrosnap/: node e2e/unit.js e2e/review/round6-abbrev-merge.test.js      (FAKE_OS=android works too)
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

  // The coach's under-18 advice, in a sentence that ends with "p.m.", before a yes/no offer.
  const advice = 'At 17, keep fasts to 14 hours at most, so finish eating by 8 p.m.';
  let r = await sideTurn('', () => ({ ok: true, say: `${advice} Want a few dinner ideas?`, modelSay: true }), [act('ask_coach', { text: 'how long should I fast' })]);
  ok("the coach's advice ending in \"p.m.\" stays on screen while a card waits", r.shown.includes(advice), r.shown);
  ok('… and is said (it has no command word)', r.spoken.includes('keep fasts to 14 hours at most'), r.spoken);

  // The planner's yes/no question after a sentence that ends with "p.m." and holds an "or".
  const yesNo = 'Want me to set a reminder?';
  r = await sideTurn(`Try to finish eating by 7 or 8 p.m. ${yesNo}`);
  ok('control: the card question is asked last', r.spoken.trim().endsWith(QUESTION) && view().pending?.id === 'food-eggs', r.spoken);

  // Controls from round5-abbrev-split: an abbreviation inside a question keeps it whole (and dropped).
  r = await sideTurn('Want a reminder at 8 a.m. tomorrow?');
  r = await sideTurn('', () => ({ ok: true, say: 'Should I remind you to call Dr. Lee?', modelSay: true }), [act('ask_coach', { text: 'remind me to call my doctor' })]);
  r = await sideTurn('Your last weigh-in was 72.4 kg. How many reps did you do?');
  ok('control: a decimal stays whole and an open question after it stays', r.shown.includes('72.4 kg.') && r.shown.includes('How many reps did you do?'), r.shown);

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
