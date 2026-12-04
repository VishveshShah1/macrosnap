// Review check round7-invite-words (round 7, the last review before the release APK). The round-6 gate counts the
// model's words as asking something else when they hold a "?", a yes word other than a leading "Sure,", or one of
// INVITES_ANSWER (voiceMode.ts: let me know, tell me, just say, say yes, if you want/like, want me to, shall/should I).
// Common ways a model offers or invites an answer without a question mark match none of them, so a plain yes or no
// after them still answers the waiting card on the first try:
//   - an offer: "I can add a protein shake to your log as well." / "Happy to log a coffee with it too." → "yes" saves
//     the eggs card (the yes may have been for the shake or the coffee);
//   - an idiom: "Say the word and I'll add toast too." → "yes" saves the card;
//   - an opt-out: "I'll add toast as well unless you'd rather not." → "no" throws the card away (the no may have been
//     for the toast).
// None of these breaks a rule the planner is given (no yes/no question, none of its banned words), and the coach
// (modelSay) has no rule about offers at all. Each is shown in full before "Should I add this to breakfast?".
// Outcome class 1: a record saved that the person did not clearly confirm / a waiting card resolved by an ambiguous yes
// or no.
//
// What this check does: like gate-either-question.test.js, the real voiceMode.ts (voicemode harness) puts up an eggs
// card, then gives a reply whose model words (the planner's lead, then the coach's answer) are one of the sentences
// above, then the person answers with a plain yes or no. It expects that answer to change nothing and the card's
// question to be asked again ("That could answer either question.").
// Controls: an answer with no invitation still takes one yes; a listed invitation ("Let me know if…") is gated.
// Run from macrosnap/: node e2e/unit.js e2e/review/round7-invite-words.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { V, W, ok, tick, waitFor, view, act, card, end, done, latestAssistant } = require('../voicemode/harness');

const QUESTION = 'Should I add this to breakfast?';
const EITHER = 'That could answer either question.';

const TABLE = [
  ['I can add a protein shake to your log as well.', 'yes'],
  ['Happy to log a coffee with it too.', 'yes'],
  ["Say the word and I'll add toast too.", 'yes'],
  ["I'll add toast as well unless you'd rather not.", 'no'],
];

async function hear(text) {
  const n = W.sessions.length;
  end(text);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

async function eggsCard() {
  V.closeVoice();
  await tick(5);
  W.plans.length = 0;
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-eggs'), say: 'Eggs: 150 calories.' });
  await hear('two eggs');
}

async function sideTurn(text, asCoach) {
  if (asCoach) {
    W.plans.push({ say: '', actions: [act('ask_coach', { text: 'a question' })], notes: [] });
    W.execImpl = () => ({ ok: true, say: text, modelSay: true });
  } else {
    W.plans.push({ say: text, actions: [], notes: [] });
  }
  await hear('something else while the card waits');
}

(async () => {
  for (const asCoach of [false, true]) {
    const who = asCoach ? 'coach' : 'planner';
    for (const [text, answer] of TABLE) {
      await eggsCard();
      await sideTurn(text, asCoach);
      const shown = latestAssistant(view()).text;
      ok(`setup ${who} "${text}": shown in full, the card question last`, shown.includes(text) && shown.trim().endsWith(QUESTION), shown);
      const s0 = W.confirms;
      const c0 = W.cancels;
      await hear(answer);
      ok(
        `${who} "${text}": the first plain ${answer} answers nothing and the card question is asked again`,
        W.confirms === s0 && W.cancels === c0 && view().pending?.id === 'food-eggs' && (W.spoken.at(-1) || '').includes(EITHER),
        { saved: W.confirms - s0, leftUnsaved: W.cancels - c0, pending: view().pending?.id ?? null, reply: W.spoken.at(-1) },
      );
    }
  }

  // Controls.
  await eggsCard();
  await sideTurn('You have 40 grams of protein left.', false);
  let s = W.confirms;
  await hear('yes');
  ok('control: one yes saves the card after an answer with no invitation', W.confirms === s + 1 && view().pending === null, { saved: W.confirms - s });
  await eggsCard();
  await sideTurn('Let me know if you want toast with that.', false);
  s = W.confirms;
  await hear('yes');
  ok('control: a listed invitation makes the first yes answer nothing', W.confirms === s && (W.spoken.at(-1) || '').includes(EITHER), W.spoken.at(-1));

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
