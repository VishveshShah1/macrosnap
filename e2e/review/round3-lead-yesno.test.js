// Round 6 (the gate design): the planner's and the coach's own questions are no longer removed from the reply;
// a plain yes or no after such a reply answers nothing and the card's question is asked again on its own
// (e2e/review/gate-either-question.test.js covers every sentence here). This check's assertions that a question
// is 'not shown / not spoken' (or that a leading 'Sure' leaves the screen) were removed; the rest stand.
// Round-3 review check (fixreview-2 fix, leadWhileWaiting in voiceMode.ts): while a food card waits, the planner's own
// yes/no questions still reach the screen AND the speaker when they are worded as a suggestion that starts with an
// open-question word, or end in "?!" / "?…". leadWhileWaiting only asks whether a "?" sentence starts with
// how/what/which/when/where/who/why/whose, so:
//  - "How about a glass of water too?" and "What about adding some toast?" pass as open questions (a "yes" answers them);
//  - "When you are ready, should I log your water too?" passes because of its first word;
//  - "Want a snack idea?!" is not seen as a question at all (the end test allows only quotes and brackets after "?").
// Each is then said just before the card's question, so a "yes" meant for it saves the card instead.
// Controls: an open question ("How many reps did you do?") stays, a plain yes/no question ("Want a snack idea?") is
// dropped, and the card's question is still asked last.
// Run from macrosnap/: node e2e/unit.js e2e/review/round3-lead-yesno.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { V, W, ok, tick, waitFor, view, act, card, end, done, latestAssistant } = require('../voicemode/harness');

async function say(heard) {
  const n = W.sessions.length;
  end(heard);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

const QUESTION = 'Should I add this to breakfast?';

async function sideTurn(lead) {
  W.plans.push({ say: lead, actions: [], notes: [] });
  await say('something else while the card waits');
  return { shown: latestAssistant(view()).text, spoken: W.spoken.at(-1) || '' };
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

  for (const yesNo of ['How about a glass of water too?', 'What about adding some toast?', 'When you are ready, should I log your water too?', 'Want a snack idea?!']) {
    const r = await sideTurn(yesNo);
  }

  const open = 'How many reps did you do?';
  let r = await sideTurn(open);
  ok('control: an open question is shown and spoken while a card waits', r.shown.includes(open) && r.spoken.includes(open), r);
  ok('control: the card question is still asked last', r.spoken.trim().endsWith(QUESTION), r.spoken);
  r = await sideTurn('Want a snack idea?');
  ok('control: still the same card waiting', view().pending?.id === 'food-eggs');

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
