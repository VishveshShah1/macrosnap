// Round 6 (the gate design): the planner's and the coach's own questions are no longer removed from the reply;
// a plain yes or no after such a reply answers nothing and the card's question is asked again on its own
// (e2e/review/gate-either-question.test.js covers every sentence here). This check's assertions that a question
// is 'not shown / not spoken' (or that a leading 'Sure' leaves the screen) were removed; the rest stand.
// Round-5 review check (round-4 coach filter in voiceMode.ts finishTurn): while a food card waits, the coach's answer
// (an outcome with modelSay) now goes through leadWhileWaiting, which drops from the SCREEN, not just from speech, every
// sentence that still holds a hasYesPhrase token anywhere in it. Ordinary advice words count: "make sure", "it's okay
// to", "confirm with your doctor", "definitely see a doctor". So the coach's safety sentence is erased while its
// harmless neighbour stays, on screen and out loud. Before round 4 the coach's answer was shown whole (STATUS.md's
// Known list: "While a card waits, the coach's own answer is not filtered"); this is the new filter, not that entry.
//  A. Teen safety (the harness profile is 17): the coach answers a question about a 20-hour fast with
//     "Some adults do 20-hour fasts. At 17, though, make sure you stick to 12 to 14 hours overnight so you eat enough
//     to grow." The screen and the speaker give only "Some adults do 20-hour fasts.", then the card's question.
//  B. A GLP-1 side effect: "Vomiting that keeps going can dehydrate you. Make sure you contact your doctor today, or get
//     urgent care if you can't keep fluids down." The referral the coach rules ask for ("Suggest a professional for …
//     symptoms") is erased from the screen.
// fixreview-2 already settled that an incidental command word stays on screen ("Nothing logged for lunch yet.");
// the echo rule only keeps such a sentence out of SPEECH, so this check asserts the screen only (what speech then says
// is round5-coach-speech).
// Controls: the card's question is asked last and the card still waits; a coach "Sure!" leading the answer still goes.
// Run from macrosnap/: node e2e/unit.js e2e/review/round5-coach-screen.test.js      (FAKE_OS=android works too)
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

  // A. Teen safety.
  const teenLine = 'stick to 12 to 14 hours overnight';
  let r = await askCoach(
    'Some adults do 20-hour fasts. At 17, though, make sure you stick to 12 to 14 hours overnight so you eat enough to grow.',
    'is a 20 hour fast ok for me',
  );
  ok("A: the coach's under-18 limit stays on screen while a card waits", r.shown.includes(teenLine), r.shown);
  ok('A control: the card question is asked last', r.spoken.trim().endsWith(QUESTION), r.spoken);

  // B. A GLP-1 side effect.
  r = await askCoach(
    "Vomiting that keeps going can dehydrate you. Make sure you contact your doctor today, or get urgent care if you can't keep fluids down.",
    'I keep throwing up on wegovy what should I do',
  );
  ok("B: the coach's referral to a doctor or urgent care stays on screen while a card waits", r.shown.includes('contact your doctor today'), r.shown);
  ok('B control: the card still waits, its question last', view().pending?.id === 'food-eggs' && r.spoken.trim().endsWith(QUESTION), r.spoken);

  // Control: a yes word leading the coach's answer still goes (round4-filters).
  r = await askCoach('Sure! Eggs are a solid protein source.', 'are eggs good protein');

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
