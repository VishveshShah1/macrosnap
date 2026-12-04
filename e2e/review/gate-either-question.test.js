// Round 6 (the gate that replaced the question filter of rounds 3-5): while a card waits, a reply that also asks or
// invites something else is shown and said in full, and a plain "yes" or "no" after it answers NOTHING. It could be
// meant for either question, so the app asks the card's question again on its own ("That could answer either
// question."), and only the next yes or no counts. This table is every sentence the filter rounds tripped on (rounds
// 3-6: suggestions, "or" clauses, trailing "when/which" clauses, "a.m."/"Dr."/"p.m." splits, statements inviting a
// yes), as the planner's lead and as the coach's answer. Controls: the commonest card reply ("Sure, here's the
// estimate.") still takes one yes, and "The rest is on screen." is not said for it.
// Run from macrosnap/: node e2e/unit.js e2e/review/gate-either-question.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { V, W, ok, tick, waitFor, view, act, card, end, done, latestAssistant } = require('../voicemode/harness');
const A = require('../voicemode/fakes/assistantActions').actionsModule;

const QUESTION = 'Should I add this to breakfast?';
const EITHER = 'That could answer either question.';

const TABLE = [
  // rounds 3-5: yes/no questions and suggestions
  'Want a snack idea?',
  'Want a snack idea?!',
  'How about a glass of water too?',
  'What about adding some toast?',
  'When you are ready, should I log your water too?',
  'Do you want me to log your water or not?',
  'Tea or coffee both count, want me to log a cup?',
  "Since you're low on protein, a shake or some Greek yogurt would help — want a few more ideas?",
  'Should I set a reminder for 8 pm, when your fast ends?',
  'Want to try Greek yogurt next time, which has even more protein?',
  'Want a reminder at 8 a.m. tomorrow?',
  'Should I remind you to call Dr. Lee?',
  // round 6
  'Try to finish eating by 7 or 8 p.m. Want me to set a reminder?',
  "Since you're low on protein, a shake or some Greek yogurt would help — more ideas?",
  'Black coffee or plain tea is fine while fasting, up for a reminder at 8 pm?',
  "Say yes and I'll log the water too.",
  'Let me know if you want toast with that.',
  // round 7: offers and opt-outs with no question mark
  'I can add a protein shake to your log as well.',
  'Happy to log a coffee with it too.',
  "Say the word and I'll add toast too.",
  "I'll add toast as well unless you'd rather not.",
  'If you’d like, I can set a reminder for 8 pm.',
  // open questions and choices: still another question, so a bare yes is not taken for the card either
  'How many reps did you do?',
  'Is that 8 in the morning or the evening?',
];

let saves = 0;
let cancels = 0;
A.confirmPending = async () => {
  saves++;
  return { ok: true, clearPending: true, changed: true, say: 'Logged it.' };
};
const realCancel = A.cancelPending;
A.cancelPending = (p) => {
  cancels++;
  return realCancel(p);
};

async function say(heard) {
  const n = W.sessions.length;
  end(heard);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

async function freshCard(lead = '') {
  V.closeVoice();
  await tick(5);
  W.plans.length = 0;
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
  W.plans.push({ say: lead, actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-eggs'), say: 'Eggs: 150 calories.' });
  await say('two eggs');
}

async function sideTurn(text, asCoach) {
  if (asCoach) {
    W.plans.push({ say: '', actions: [act('ask_coach', { text: 'a question' })], notes: [] });
    W.execImpl = () => ({ ok: true, say: text, modelSay: true });
  } else {
    W.plans.push({ say: text, actions: [], notes: [] });
  }
  await say('something else while the card waits');
}

(async () => {
  for (const asCoach of [false, true]) {
    const who = asCoach ? 'coach' : 'planner';
    for (const text of TABLE) {
      await freshCard();
      await sideTurn(text, asCoach);
      const shown = latestAssistant(view()).text;
      ok(`${who} "${text}": shown in full, the card question last`, shown.includes(text) && shown.trim().endsWith(QUESTION), shown);
      const s0 = saves;
      const c0 = cancels;
      await say('yes');
      ok(`${who} "${text}": the first yes saves nothing`, saves === s0 && view().pending?.id === 'food-eggs', { saves: saves - s0, pending: view().pending?.id ?? null });
      const again = W.spoken.at(-1) || '';
      ok(`${who} "${text}": the card question is asked again on its own`, again.includes(EITHER) && again.trim().endsWith(QUESTION) && (again.match(/\?/g) || []).length === 1, again);
      await say('yes');
      ok(`${who} "${text}": the next yes saves the card once`, saves === s0 + 1 && view().pending === null && cancels === c0, { saves: saves - s0, cancels: cancels - c0 });
    }
  }

  // A bare "no" after such a reply doesn't throw the card away either.
  await freshCard();
  await sideTurn('Want a snack idea?', false);
  const c0 = cancels;
  await say('no');
  ok('a bare no after a mixed reply leaves the card waiting', cancels === c0 && view().pending?.id === 'food-eggs', { cancels: cancels - c0 });
  ok('… and asks the card question again on its own', (W.spoken.at(-1) || '').includes(EITHER));
  await say('no');
  ok('the next no leaves the card unsaved', cancels === c0 + 1 && view().pending === null, { cancels: cancels - c0 });

  // The planner's own confirm (a yes it found in longer words) goes through the same gate.
  await freshCard();
  await sideTurn('Want a snack idea?', false);
  const s1 = saves;
  W.plans.push({ say: '', actions: [act('confirm')], notes: [] });
  await say('yeah sure do that');
  ok("the planner's confirm after a mixed reply saves nothing", saves === s1 && view().pending?.id === 'food-eggs', { saves: saves - s1 });

  // Controls.
  await freshCard("Sure, here's the estimate.");
  const s2 = saves;
  const firstReply = W.spoken.at(-1) || '';
  ok('control: the commonest card reply says no "The rest is on screen."', !firstReply.includes('The rest is on screen.'), firstReply);
  ok('control: … and drops only the leading "Sure"', firstReply.includes("Here's the estimate.") && !/\bsure\b/i.test(firstReply), firstReply);
  await say('yes');
  ok('control: one yes saves the card after the commonest reply', saves === s2 + 1 && view().pending === null, { saves: saves - s2 });
  await freshCard();
  await sideTurn('You have 40 grams of protein left.', false);
  const s3 = saves;
  await say('yes');
  ok('control: one yes saves the card after an answer with no question', saves === s3 + 1, { saves: saves - s3 });
  V.closeVoice();

  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
