// Round 5 (the session's own part of the fixes): when some of the model's words are not said, the reply says
// "The rest is on screen." instead of leaving them out silently.
//  - while a card waits, a coach answer with a sentence an echo could answer is not said at all (never in part), and
//    the note is said before the card's question;
//  - a reply too long to say keeps the app's own sentences (read-back, fixed safety copy) and points at the screen
//    for the coach's answer;
//  - a short coach answer with nothing to leave out is said whole with no note.
// Run from macrosnap/: node e2e/unit.js e2e/review/round5-rest-on-screen.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { V, W, ok, tick, waitFor, view, act, card, end, done, latestAssistant } = require('../voicemode/harness');

const NOTE = 'The rest is on screen.';
const QUESTION = 'Should I add this to breakfast?';

async function say(heard) {
  const n = W.sessions.length;
  end(heard);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}
async function openFresh() {
  W.plans.length = 0;
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
}
const reply = () => ({ shown: latestAssistant(view()).text, spoken: W.spoken.at(-1) || '' });

(async () => {
  // While a card waits.
  await openFresh();
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-eggs'), say: 'Eggs: 150 calories.' });
  await say('two eggs');
  const coach = "Some adults do 20-hour fasts. At 17, though, don't go past 14 hours.";
  W.plans.push({ say: '', actions: [act('ask_coach', { text: 'is a 20 hour fast ok' })], notes: [] });
  W.execImpl = () => ({ ok: true, say: coach, modelSay: true });
  await say('is a 20 hour fast ok for me');
  let r = reply();
  ok('the whole coach answer is on screen', r.shown.includes(coach), r.shown);
  ok('none of it is said in part', !r.spoken.includes('20-hour') && !r.spoken.includes('14 hours'), r.spoken);
  ok('the note says where it is, before the card question', r.spoken.includes(NOTE) && r.spoken.trim().endsWith(QUESTION) && r.spoken.indexOf(NOTE) < r.spoken.indexOf(QUESTION), r.spoken);
  V.closeVoice();

  // Too long to say, nothing waiting: the read-back and the fixed advice are said, the coach's answer is pointed at.
  await openFresh();
  // Round 6: a coach answer gets 800 characters of speech, so this one is three times as long as a typical answer.
  const one =
    'A reading of 3.2 is below the usual range, so treat it as a low. Have fifteen grams of fast sugar such as juice or glucose tablets, wait a quarter of an hour, then check again, and once it is back up have a snack with some protein and carbohydrate so it stays up until your next meal.';
  const long = `${one} ${one} ${one}`;
  const advice = 'If you feel shaky or sweaty, follow your low-blood-sugar plan (Diabetes Canada: 15 g of fast sugar, recheck in 15 minutes).';
  W.plans.push({ say: '', actions: [act('ask_coach', { text: 'is 3.2 bad' }), act('log_glucose', { amount: 3.2 })], notes: [] });
  W.execImpl = (a) => (a.type === 'ask_coach' ? { ok: true, say: long, modelSay: true } : { ok: true, changed: true, say: `Logged 3.2 millimoles per litre, and that is low. ${advice}` });
  await say('my blood sugar is 3.2, is that bad');
  r = reply();
  ok('too long: the read-back and the fixed advice are said', r.spoken.includes('that is low') && /15 (g|grams) of fast sugar/.test(r.spoken), r.spoken);
  ok('too long: the coach answer stays on screen, with a note out loud', r.shown.includes(long) && r.spoken.includes(NOTE) && !r.spoken.includes('quarter of an hour'), r);
  V.closeVoice();

  // A typical coach answer (four sentences, about 420 characters: "two to six sentences") is said whole.
  await openFresh();
  const typical =
    'Eggs are a solid protein source, about six grams each. Two eggs with toast make a good breakfast for your goal. If you want more protein, add Greek yogurt or a glass of milk on the side. Spread protein across your meals, since your body uses it best in portions of twenty to forty grams at a time.';
  W.plans.push({ say: '', actions: [act('ask_coach', { text: 'are eggs good protein' })], notes: [] });
  W.execImpl = () => ({ ok: true, say: typical, modelSay: true });
  await say('are eggs a good protein source');
  r = reply();
  ok('a typical-length coach answer is said whole', r.spoken.includes('twenty to forty grams at a time') && r.spoken.includes('six grams each') && !r.spoken.includes(NOTE), r.spoken);
  V.closeVoice();

  // Control: a short coach answer, nothing waiting, nothing to leave out.
  await openFresh();
  W.plans.push({ say: '', actions: [act('ask_coach', { text: 'are eggs good' })], notes: [] });
  W.execImpl = () => ({ ok: true, say: 'Eggs are a solid protein source.', modelSay: true });
  await say('are eggs good protein');
  r = reply();
  ok('control: a short coach answer is said whole, with no note', r.spoken.includes('Eggs are a solid protein source.') && !r.spoken.includes(NOTE), r.spoken);
  V.closeVoice();

  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
