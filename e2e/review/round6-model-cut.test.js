// Round-6 review check (round-5 spokenReply in voiceMode.ts; the harm predates round 5): the coach's answer is still
// said in part when it is too long. Round 5 says the model's words "whole or not at all, so advice is never said in part"
// (AGENTS.md), but only on the echo path. When the answer alone is over the ~300-character budget, spokenReply's last
// return cuts it at a sentence end (`forSpeech(say, budget - MSG.restOnScreen.length - 1)`) and adds "The rest is on
// screen.". The coach writes "two to six sentences" (coach.ts), so 300+ characters is usual, and a caveat often comes
// last. The harness profile is 17:
//   "is a 20 hour fast ok for me" → the coach explains adult 20-hour fasts in three sentences, then "At 17, though, keep
//   fasts to 14 hours at most, because you are still growing." No command words, so the echo rule passes it; it is 360
//   characters, so the speaker says the adult part and "The rest is on screen.", never the under-18 limit. In
//   hands-free the bar is docked and shows no reply text (DockedBar: notice, chip or "Heard…"), so the rest isn't on
//   screen either. Round 4 cut it the same way, with no note. The round5-coach-speech harm, by length instead of echo.
// Controls: the whole answer is on screen; it holds no command word (setup); a short coach answer is said whole.
// Run from macrosnap/: node e2e/unit.js e2e/review/round6-model-cut.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { V, W, L, ok, tick, waitFor, view, act, end, done, latestAssistant } = require('../voicemode/harness');

async function say(heard) {
  const n = W.sessions.length;
  end(heard);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

const reply = () => ({ shown: latestAssistant(view()).text, spoken: W.spoken.at(-1) || '' });

async function askCoach(answer, question) {
  W.plans.push({ say: '', actions: [act('ask_coach', { text: question })], notes: [] });
  W.execImpl = () => ({ ok: true, say: answer, modelSay: true });
  await say(question);
  return reply();
}

(async () => {
  W.plans.length = 0;
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);

  const limit = 'At 17, though, keep fasts to 14 hours at most, because you are still growing.';
  const answer =
    'Some adults use 20-hour fasts, and studies on time-restricted eating show modest weight loss and better appetite control over a few months. ' +
    'Most of the benefit comes from eating less overall, not from the clock itself. Hunger usually settles after the first week or two. ' +
    limit;
  ok('setup: the answer holds no command word (the echo rule passes it)', !L.hasLocalIntentPhrase(answer), answer);
  ok('setup: the answer is over the spoken budget', L.forSpeech(answer, 100_000).length > 300, answer.length);

  let r = await askCoach(answer, 'is a 20 hour fast ok for me');
  ok('control: the whole answer is on screen', r.shown.includes(answer), r.shown);
  ok('a 17-year-old never hears the adult 20-hour part without the under-18 limit', !r.spoken.includes('20-hour') || r.spoken.includes('14 hours'), r.spoken);

  r = await askCoach('Eggs are a solid protein source.', 'are eggs good protein');
  ok('control: a short coach answer is said whole', r.spoken.includes('Eggs are a solid protein source.') && !r.spoken.includes('The rest is on screen.'), r.spoken);

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
