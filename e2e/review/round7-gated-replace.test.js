// Review check round7-gated-replace (round 7, the last review before the release APK). The round-6 gate: after a reply
// that also asked something else, a yes or no "answers nothing: 'That could answer either question.' and the item's
// question is asked again on its own" (AGENTS.md). The planner's confirm/cancel go through the same gate (runAction).
// But only the confirm/cancel is held back: the rest of the plan still runs, and a card action in it (log_food or
// delete_meal, always last) replaces the waiting card through offerPending, which leaves it unsaved. PLANNER_SYSTEM
// (assistant.ts) prescribes exactly that plan: 'If they accept it and add a separate food ("yes, and a coffee"),
// return confirm, then log_food.' So:
//   card: two eggs. Reply: "Want me to log a glass of water too? Should I add this to breakfast?"
//   Person: "yes, and a coffee" → [confirm, log_food coffee] → confirm is gated, then the coffee card replaces the
//   eggs: "Adding your coffee. Coffee: 5 calories. That could answer either question. I left the earlier card unsaved.
//   Should I add this to breakfast?"
// The ambiguous yes resolved the waiting card after all, the opposite way to either reading of it (it was the eggs'
// yes, or the water's, and then the eggs should simply be asked again). The reply contradicts itself. New in round 6:
// before the gate this yes saved the eggs. (Nothing is written either way, and the reply does say the card was left
// unsaved.) Not covered here: [cancel, log_food] ends the same way, but it did before round 6 too.
// Outcome class 1: a waiting card resolved by an ambiguous yes/no.
//
// What this check does: the real voiceMode.ts (the voicemode harness) puts up an eggs card, gives a reply that also asks
// something else, then runs the planner's [confirm, log_food]. It expects the eggs card to stay
// waiting, unsaved and not left unsaved, with its question asked again (the new card can wait: "Tell me the next one
// after this." is the app's existing line for a card it can't take yet).
// Controls: without the mixed reply, "yes, and a coffee" saves the eggs once and puts up the coffee card; with it, a
// bare yes is gated.
// Run from macrosnap/: node e2e/unit.js e2e/review/round7-gated-replace.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { V, W, ok, tick, waitFor, view, act, card, end, done } = require('../voicemode/harness');

const QUESTION = 'Should I add this to breakfast?';
const EITHER = 'That could answer either question.';
const MIXED = 'Want me to log a glass of water too?';

async function hear(text) {
  const n = W.sessions.length;
  end(text);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

async function eggsCard(mixed) {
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
  if (mixed) {
    W.plans.push({ say: MIXED, actions: [], notes: [] });
    await hear('I had some water this morning');
  }
}

async function answerPlus(heard, answer) {
  W.plans.push({ say: 'Adding your coffee.', actions: [act(answer), act('log_food', { text: 'a coffee' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-coffee'), say: 'Coffee: 5 calories.' });
  const s0 = W.confirms;
  const c0 = W.cancels;
  await hear(heard);
  return { saved: W.confirms - s0, leftUnsaved: W.cancels - c0, pending: view().pending?.id ?? null, reply: W.spoken.at(-1) || '' };
}

(async () => {
  // Control: no mixed reply, so the yes is clear: the eggs are saved and the coffee card goes up.
  await eggsCard(false);
  let r = await answerPlus('yes and a coffee', 'confirm');
  ok('control: without a mixed reply, "yes, and a coffee" saves the eggs once and puts up the coffee', r.saved === 1 && r.pending === 'food-coffee', r);

  // Control: after the mixed reply a bare yes is gated.
  await eggsCard(true);
  ok('setup: the mixed reply asks the card question last', (W.spoken.at(-1) || '').includes(MIXED) && (W.spoken.at(-1) || '').trim().endsWith(QUESTION), W.spoken.at(-1));
  const s1 = W.confirms;
  await hear('yes');
  ok('control: after the mixed reply a bare yes saves nothing and asks again', W.confirms === s1 && view().pending?.id === 'food-eggs' && (W.spoken.at(-1) || '').includes(EITHER), W.spoken.at(-1));

  // The finding: the planner's prescribed plan for "yes, and a coffee" after the mixed reply.
  await eggsCard(true);
  r = await answerPlus('yes and a coffee', 'confirm');
  ok('setup: the gate holds the confirm (the eggs are not saved)', r.saved === 0, r);
  ok(
    'the gated yes leaves the eggs card waiting, not thrown away by the coffee card in the same plan, and asks its question again',
    r.leftUnsaved === 0 && r.pending === 'food-eggs' && r.reply.trim().endsWith(QUESTION),
    r,
  );

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
