// Review check (known item, with kotlin-1): a question that was not heard because a screen mic (Say your set, voice
// typing) had the mic must not count as asked. Before the fix, finishTurn stamped promptSpokenAt as soon as speak()
// resolved, and voice.ts ends speech early when a screen session starts, so a later bare "yes" saved the card.
//  1. The screen mic starts DURING the spoken reply: speech stops short, the question was cut off.
//  2. The screen mic is already live when the reply is ready (hands-free docked): the reply is only shown (kotlin-1).
// In both, a later spoken "yes" goes to the planner and gets the question asked again; only a yes after that saves.
// Run from macrosnap/: node e2e/unit.js e2e/review/known-promptstamp.test.js
process.env.FAKE_OS = 'android';
const { V, W, L, ok, tick, waitFor, view, act, card, end, lastSession, done } = require('../voicemode/harness');
const fakeVoice = require('../voicemode/fakes/voice');

const QUESTION = 'Should I add this to breakfast?';

/** A bare "yes" now: no save; the planner's confirm is refused and the question asked again (and heard this time). */
async function yesIsReasked(label) {
  const confirms = W.confirms;
  W.plans.push({ say: '', actions: [act('confirm')], notes: [] });
  const n = W.sessions.length;
  end('yes');
  await waitFor(() => W.sessions.length > n, 4000);
  ok(`${label}: a "yes" after the unheard question does not save the card`, W.confirms === confirms, { confirms: W.confirms - confirms });
  ok(`${label}: the question is asked again`, W.spoken.at(-1)?.startsWith(L.PLAN_NOTES.reask) && W.spoken.at(-1).endsWith(QUESTION), W.spoken.at(-1));
  ok(`${label}: and counts once heard`, view().pending?.promptSpokenAt > 0);
  const m = W.sessions.length;
  end('yes');
  ok(`${label}: a yes after hearing it saves`, (await waitFor(() => W.confirms === confirms + 1, 4000)) && (await waitFor(() => W.sessions.length > m, 4000)));
}

(async () => {
  V.openVoice({ source: 'bubble' });
  ok('setup: listening', await waitFor(() => W.sessions.length === 1));

  // ---- 1. Say your set starts while the card's question is being read.
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-cut'), say: 'Eggs: 150 calories.' });
  W.autoFinishSpeech = false;
  end('two eggs');
  ok('setup 1: reading the reply and its question', await waitFor(() => view().phase === 'speaking' && !!W.speaking, 3000));
  // voice.ts: a screen session claims the mic and stops our speech.
  W.busy = 'screen';
  const stopReply = W.speaking;
  W.speaking = null;
  stopReply();
  W.autoFinishSpeech = true;
  await tick(30);
  ok('1: the question cut off by a screen mic is not counted as heard', view().pending?.id === 'food-cut' && view().pending.promptSpokenAt === 0, { promptSpokenAt: view().pending?.promptSpokenAt });
  ok('1: the assistant waits for the screen mic', await waitFor(() => view().phase === 'paused', 3000), view().phase);
  // Say your set ends; the person taps the orb to talk again.
  W.busy = null;
  for (const cb of [...W.idle]) cb();
  const n1 = W.sessions.length;
  V.tapOrb();
  ok('setup 1: listening again', await waitFor(() => W.sessions.length > n1, 3000));
  await yesIsReasked('1');
  await waitFor(() => view().phase === 'listening', 3000);

  // ---- 2. Hands-free: Say your set is already listening when the reply is ready (kotlin-1: shown, not spoken).
  V.setHandsFree(true);
  ok('setup 2: hands-free docked', view().handsFree && view().docked);
  let release;
  const gate = new Promise((r) => { release = r; });
  W.plans.push(async () => {
    await gate;
    return { say: '', actions: [act('log_food', { text: 'a bowl of oats' })], notes: [] };
  });
  W.execImpl = () => ({ ok: true, pending: card('food-shown'), say: 'Oats: 300 calories.' });
  end('a bowl of oats');
  ok('setup 2: thinking', await waitFor(() => view().phase === 'thinking', 3000));
  const screen = await fakeVoice.startVoice({ onText() {}, onError() {}, onEnd() {} }, { single: true });
  ok('setup 2: a screen mic is live', !!screen && W.busy === 'screen');
  const spoken = W.spoken.length;
  release();
  ok('setup 2: the card is up', await waitFor(() => view().pending?.id === 'food-shown', 3000));
  await tick(1200); // the reply, the 700 ms gap and the listen attempt
  ok('2: nothing is spoken over the screen mic', W.spoken.length === spoken, W.spoken.slice(spoken));
  ok('2: the question is shown', view().turns.some((t) => t.role === 'assistant' && t.text.endsWith(QUESTION)));
  ok('2: the question that was only shown over a screen mic is not counted as heard', view().pending?.promptSpokenAt === 0, { promptSpokenAt: view().pending?.promptSpokenAt });
  // Say your set ends: hands-free carries on by itself.
  W.busy = null;
  const n2 = W.sessions.length;
  for (const cb of [...W.idle]) cb();
  ok('setup 2: hands-free listens again once the screen mic is free', await waitFor(() => W.sessions.length > n2, 3000));
  await yesIsReasked('2');

  V.closeVoice();
  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
