// Round 6 (the gate design): the planner's and the coach's own questions are no longer removed from the reply;
// a plain yes or no after such a reply answers nothing and the card's question is asked again on its own
// (e2e/review/gate-either-question.test.js covers every sentence here). This check's assertions that a question
// is 'not shown / not spoken' (or that a leading 'Sure' leaves the screen) were removed; the rest stand.
// Round-6 review check (round-5 isYesNoQuestion in voiceMode.ts): an open question is dropped as yes/no when a
// statement before it starts with one of YES_NO_START's words. Round 5 counts a question as yes/no when ANY clause
// (split at , : ; — –) opens with should/do/is/will/any/anything/need/have/ready/sounds…, whether that clause asks
// anything or not. Ordinary lead-ins are statements that start with those words:
//  - the planner after "I did bench": "Sounds like a good session, how many reps did you get?" ("Sounds…");
//  - the planner asked to plan a shake: "Any day works, which day should I plan it for?" ("Any…").
// While a food card waits each is dropped on screen and out loud, so the person's follow-up goes unanswered and only
// "Should I add this to breakfast?" comes back. AGENTS.md: open questions stay. Round 4 kept both (it judged the
// last clause, "how many reps…?" / "which day…?").
// Controls (round5-trailing-wh, round3-lead-yesno, round3-lead-open): "Should I set a reminder for 8 pm, when your fast
// ends?" and "When you are ready, should I log your water too?" are dropped; "Got it, how many reps?" stays; the
// card's question is asked last.
// Run from macrosnap/: node e2e/unit.js e2e/review/round6-statement-clause.test.js      (FAKE_OS=android works too)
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

  let q = 'how many reps did you get?';
  let r = await sideTurn(`Sounds like a good session, ${q}`, 'I did bench press at 60 kilos');
  ok('an open question after "Sounds like…," stays on screen while a card waits', r.shown.includes(q), r.shown);
  ok('… and is said before the card question', r.spoken.includes(q) && r.spoken.trim().endsWith(QUESTION), r.spoken);

  q = 'which day should I plan it for?';
  r = await sideTurn(`Any day works, ${q}`, 'plan a protein shake');
  ok('an open question after "Any day works," stays on screen while a card waits', r.shown.includes(q), r.shown);
  ok('… and is said', r.spoken.includes(q), r.spoken);

  // Controls: what round 5 and round 3 meant to drop and keep.
  r = await sideTurn('Should I set a reminder for 8 pm, when your fast ends?');
  r = await sideTurn('When you are ready, should I log your water too?');
  r = await sideTurn('Got it, how many reps?');
  ok('control: an open question after a lead-in stays', /how many reps\?/i.test(r.shown) && /how many reps\?/i.test(r.spoken), r);
  ok('control: the card still waits, its question last', view().pending?.id === 'food-eggs' && r.spoken.trim().endsWith(QUESTION), r.spoken);

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
