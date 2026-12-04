// Review check writes-1 (the hardening that lands with the fix). With something waiting:
//  a. the planner's own words keep no question of their own and nothing a "sure" could take as an answer (shown or
//     spoken), so the card's question is the only one asked;
//  b. a tap that cuts off a reply re-asking a FOOD card from an earlier turn does not count that question as heard;
//  c. a delete question put up by the very reply that was cut off never counts as heard on a tap;
//  d. (control, as e2e/voicemode/web.test.js step 5) a food card put up by the reply that was cut off does.
// Run from macrosnap/: node e2e/unit.js e2e/review/writes-1-controller.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { V, W, L, ok, tick, waitFor, view, act, card, end, latestAssistant, done } = require('../voicemode/harness');
const A = require('../voicemode/fakes/assistantActions').actionsModule;

const QUESTION = 'Should I add this to breakfast?';

async function say(heard) {
  const n = W.sessions.length;
  end(heard);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

/** Taps the orb while the current reply is being read (the listen starts in the same tap). */
async function tapWhileSpeaking() {
  await waitFor(() => view().phase === 'speaking' && !!W.speaking, 3000);
  const n = W.sessions.length;
  V.tapOrb();
  W.autoFinishSpeech = true;
  await waitFor(() => W.sessions.length > n, 3000);
}

async function openFresh() {
  W.plans.length = 0;
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
}

(async () => {
  // a. The planner asks its own yes/no question (and says "sure") while a card goes up.
  await openFresh();
  W.plans.push({ say: 'Sure, here is the estimate. Want a snack idea too?', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-a'), say: 'Eggs: 150 calories.' });
  await say('two eggs');
  const spokenA = W.spoken.at(-1);
  const shownA = latestAssistant(view()).text;
  // Round 6 (the gate design): the planner's own question is shown and said; a plain yes after this reply answers
  // nothing (e2e/review/gate-either-question.test.js). Its leading "Sure" is still never said.
  ok('a: its leading "sure" is not said', !/\bsure\b/i.test(spokenA), { spokenA, shownA });
  ok('a: the card\'s question is asked last', spokenA.endsWith(QUESTION), spokenA);
  ok('a: what is said passes the echo check apart from the question', !L.hasLocalIntentPhrase(spokenA.slice(0, -QUESTION.length)), spokenA);
  // With nothing waiting, the planner's words are untouched.
  W.plans.push({ say: 'You have 70 grams of protein left. Want a snack idea?', actions: [], notes: [] });
  V.cancelTap();
  await waitFor(() => view().pending === null && view().phase !== 'thinking', 3000);
  await waitFor(() => view().phase === 'listening' || view().phase === 'idle', 3000);
  V.submitText('how much protein is left');
  ok('a: with nothing waiting the planner\'s words are kept', await waitFor(() => W.spoken.at(-1) === 'You have 70 grams of protein left. Want a snack idea?', 3000), W.spoken.at(-1));
  V.closeVoice();

  // b. A food card from turn 1 is re-asked at the end of turn 2's long answer; a tap cuts it off before the re-ask.
  await openFresh();
  let saves = 0;
  A.confirmPending = async (p) => {
    W.confirms++;
    if (p.kind === 'confirm') return p.run();
    saves++;
    return { ok: true, clearPending: true, changed: true, say: 'Added 150 calories to breakfast.', chip: { id: `chip-${saves}`, kind: 'food', title: 'Logged Eggs', undo: async () => {} } };
  };
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-b'), say: 'Eggs: 150 calories.' });
  await say('two eggs');
  ok('setup b: the card was asked and heard', view().pending?.id === 'food-b' && view().pending.promptSpokenAt > 0);
  W.autoFinishSpeech = false;
  W.plans.push({ say: "You've had 1,450 calories and 92 grams of protein so far today, with about 600 calories left for dinner.", actions: [], notes: [] });
  end('wait how many calories have I had');
  await tapWhileSpeaking();
  ok('b: the carried-over card\'s question is not counted as heard on a tap', view().pending?.id === 'food-b' && view().pending.promptSpokenAt === 0, { promptSpokenAt: view().pending?.promptSpokenAt });
  W.plans.push({ say: 'Noted.', actions: [], notes: [] });
  await say('okay');
  ok('b: a bare "okay" after the tap does not save the card', saves === 0, { saves, spoken: W.spoken.at(-1) });
  V.closeVoice();

  // c. "Delete the porridge": the reply puts up the delete question; a tap cuts it off; "yes" must not delete.
  await openFresh();
  let deleted = 0;
  const question = { kind: 'confirm', id: 'del-c', question: 'Delete Porridge, 300 calories, from today?', askedTurn: 0, promptSpokenAt: 0, run: async () => { deleted++; return { ok: true, clearPending: true, changed: true, say: 'Deleted Porridge.' }; } };
  W.plans.push({ say: '', actions: [act('delete_meal', { name: 'porridge' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: question });
  W.autoFinishSpeech = false;
  end('delete the porridge');
  await tapWhileSpeaking();
  ok('c: a delete question is never counted as heard on a tap', view().pending?.id === 'del-c' && view().pending.promptSpokenAt === 0, { promptSpokenAt: view().pending?.promptSpokenAt });
  W.plans.push({ say: '', actions: [act('confirm')], notes: [] });
  await say('yes');
  ok('c: a "yes" right after the tap does not delete', deleted === 0, { deleted, spoken: W.spoken.at(-1) });
  V.closeVoice();

  // d. Control: the card put up by the reply that was cut off counts (its question was part of what was cut off).
  await openFresh();
  W.plans.push({ say: '', actions: [act('log_food', { text: 'toast' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-d'), say: 'Toast: 80 calories.' });
  W.autoFinishSpeech = false;
  end('toast');
  await tapWhileSpeaking();
  const before = saves;
  await say('yes');
  ok('d (control): a yes after cutting off the reply that put up the card saves it', saves === before + 1, { saves: saves - before, spoken: W.spoken.at(-1) });
  V.closeVoice();

  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
