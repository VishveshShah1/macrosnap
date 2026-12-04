// kotlin-1: the voice assistant must not speak while a screen mic (Say your set) is listening.
// Run from macrosnap/: node e2e/unit.js e2e/review/kotlin-1.test.js
//
// Spec: docs/voice/map/speech.md, hard rule: "speech.speak() is never called while a VoiceHandle is live". On a phone
// the recogniser types out the app's own voice (voice.ts:209), so a read-back spoken into Say your set's open session
// comes back as "logged 80 kilos for 8", which parseSpokenSet reads as {80 kg, 8 reps}: a second set saved.
//
// Drives the real src/lib/voiceMode.ts through e2e/voicemode/harness.js (planner, actions, mic and speech are fakes).
// Case 1: hands-free docked; "80 kilos for 8" goes to the planner; Say your set takes the free mic while it thinks.
// Case 2: paused for that screen mic; the bar's "same again" hint chip runs a typed turn (submitText only bails on
//         'thinking').
// Fails now: finishTurn (voiceMode.ts:1539-1544) speaks with voiceBusy() === 'screen'. Passes once replies are only
// shown while a screen session holds the mic.
process.env.FAKE_OS = 'android';
const { V, W, ok, tick, waitFor, view, act, end, lastSession, latestAssistant, done } = require('../voicemode/harness');
const fakeVoice = require('../voicemode/fakes/voice');

// Who held the mic at each speak() call (the fake speech module pushes every spoken text here).
const calls = [];
const push = W.spoken.push.bind(W.spoken);
W.spoken.push = (...texts) => {
  for (const text of texts) calls.push({ text, busy: W.busy });
  return push(...texts);
};
const spokenOverScreenMic = (from) => calls.slice(from).filter((c) => c.busy === 'screen').map((c) => c.text);
const replyText = () => latestAssistant(view())?.text ?? '';
const setChip = (id) => ({ id, kind: 'gym', title: 'Logged 80 kg × 8', undo: async () => {} });

(async () => {
  V.openVoice({ source: 'bubble' });
  ok('setup: assistant listening', await waitFor(() => W.sessions.length === 1 && lastSession().opts.owner === 'assistant'));
  V.setHandsFree(true);
  ok('setup: hands-free docked', view().handsFree && view().docked);

  // ---- Case 1: Say your set starts while the planner is thinking.
  let release;
  const gate = new Promise((r) => {
    release = r;
  });
  W.plans.push(async () => {
    await gate;
    return { say: '', actions: [act('log_set', { amount: 80, amount2: 8, unit: 'kg' })], notes: [] };
  });
  W.execImpl = (action) =>
    action.type === 'log_set' || action.type === 'repeat_set'
      ? { ok: true, changed: true, say: 'Logged 80 kilos for 8.', chip: setChip(`set-${W.exec.length}`) }
      : { ok: true };
  end('80 kilos for 8');
  ok('setup: thinking', await waitFor(() => view().phase === 'thinking' && W.planCalls.length === 1), view().phase);

  // Say your set: a 'screen' session (the default owner), one phrase. The mic is free, so it takes it.
  const screen = await fakeVoice.startVoice({ onText() {}, onError() {}, onEnd() {} }, { single: true });
  ok('setup: screen mic live', !!screen && W.busy === 'screen');

  const c1 = calls.length;
  release();
  ok('setup: log_set ran once', await waitFor(() => W.exec.filter((e) => e.action.type === 'log_set').length === 1));
  await tick(1500); // the reply, the 700 ms gap and the next listen attempt
  ok('case 1: nothing spoken while Say your set is listening', spokenOverScreenMic(c1).length === 0, spokenOverScreenMic(c1));
  ok('case 1: the reply is still shown', /Logged 80 kilos for 8\./.test(replyText()), replyText());
  ok('setup: Say your set still listening', W.busy === 'screen');

  // ---- Case 2: still paused for the screen mic; the docked bar's "same again" chip.
  W.plans.push({ say: '', actions: [act('repeat_set')], notes: [] });
  const c2 = calls.length;
  V.submitText('same again');
  ok('setup: repeat_set ran', await waitFor(() => W.exec.some((e) => e.action.type === 'repeat_set')));
  await tick(1500);
  ok('case 2: nothing spoken while Say your set is listening', spokenOverScreenMic(c2).length === 0, spokenOverScreenMic(c2));
  ok('case 2: the reply is still shown', /Logged 80 kilos for 8\./.test(replyText()), replyText());

  done();
})();
