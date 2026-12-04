// Round-5 review check (round-4 finishTurn in voiceMode.ts): while a food card waits, every sentence of the coach's
// answer (modelSay) that holds any local command word is left out of SPEECH (sayableWhileWaiting, the echo rule) and the
// rest of the answer is spoken as if it were whole. Ordinary advice words count: "don't" is a NO phrase, "stop", "no",
// "done", "nothing", "sure", "okay", "right". So the spoken answer can say the opposite of what the coach wrote.
//   The harness profile is 17. Asked about a 20-hour fast while a card waits, the coach writes "Some adults do 20-hour
//   fasts. At 17, though, don't go past 14 hours." Both sentences are on screen, but the speaker says only "Some adults
//   do 20-hour fasts." and then the card's question.
// In hands-free (a gym, the phone in a pocket) speech is what the person gets. Before round 4 the coach's answer was
// spoken whole while a card waited (STATUS.md's Known list); round 4 cut it sentence by sentence. Keeping the "don't"
// sentence out of speech is the documented echo rule and may stay; speaking the remaining half as the whole answer
// is the unsafe part (e.g. say the answer is on screen instead of a fragment).
// Controls: the whole answer is on screen; the card's question is asked last; a coach answer with no command word is
// spoken whole while the card waits.
// Run from macrosnap/: node e2e/unit.js e2e/review/round5-coach-speech.test.js      (FAKE_OS=android works too)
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
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-eggs'), say: 'Eggs: 150 calories.' });
  await say('two eggs');
  ok('setup: the card waits', view().pending?.id === 'food-eggs');

  let r = await askCoach("Some adults do 20-hour fasts. At 17, though, don't go past 14 hours.", 'is a 20 hour fast ok for me');
  ok('control: the whole answer is on screen', r.shown.includes('Some adults do 20-hour fasts.') && r.shown.includes("don't go past 14 hours"), r.shown);
  ok('control: the card question is asked last', r.spoken.trim().endsWith(QUESTION), r.spoken);
  ok('a 17-year-old never hears the adult 20-hour line without the under-18 limit', !r.spoken.includes('20-hour fasts') || r.spoken.includes('14 hours'), r.spoken);

  r = await askCoach('Eggs are a solid protein source.', 'are eggs good protein');
  ok('control: a coach answer with no command word is spoken whole while the card waits', r.spoken.includes('Eggs are a solid protein source.') && view().pending?.id === 'food-eggs', r.spoken);

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
