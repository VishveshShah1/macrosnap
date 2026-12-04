// Round-5 review check (round-4 startTyping in voiceMode.ts): after a spoken reply, the automatic listen waits out the
// 700 ms speaker gap while `phase` is still 'speaking' (finishTurn sets it before speak() and nothing resets it; the next
// listen does). Round 4's startTyping now clears that deferred listen (so it can't close the text box), but it resets the
// phase only when `phase === 'listening' || session`. A "Type instead" tapped inside the gap therefore leaves the sheet
// in 'speaking' for good: the orb shows the speaker icon and the sheet reports "speaking" (aria-valuetext, read by the
// e2e suites and screen readers) while nothing plays, and on Android the first orb tap is treated as a barge-in and
// waits another 700 ms. Before round 4 the timer fired and startListening's typing guard set 'idle'.
// Control: "Type instead" after the listen has opened goes to idle (startTyping's own reset).
// Run from macrosnap/: node e2e/unit.js e2e/review/round5-type-gap.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { V, W, ok, tick, waitFor, view, end, done } = require('../voicemode/harness');

async function openFresh() {
  W.plans.length = 0;
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
}

(async () => {
  // Type instead inside the gap after a spoken reply.
  await openFresh();
  W.plans.push({ say: 'You have 40 grams of protein left.', actions: [], notes: [] });
  const spoken = W.spoken.length;
  const sessions = W.sessions.length;
  end('how much protein is left');
  await waitFor(() => W.spoken.length > spoken, 3000);
  await tick(30); // the reply finished playing; the next listen is waiting out the gap
  ok('setup: the reply was spoken and the next listen has not opened yet', W.spoken.length > spoken && W.sessions.length === sessions && !W.speaking, {
    phase: view().phase,
    sessions: W.sessions.length - sessions,
  });
  V.startTyping();
  await tick(1200);
  ok('setup: the text box shows and no listen opened (round 4 fix holds)', view().typing === true && W.sessions.length === sessions, {
    typing: view().typing,
    sessions: W.sessions.length - sessions,
  });
  ok('"Type instead" in the gap leaves the sheet idle, not "speaking" with nothing playing', view().phase === 'idle', { phase: view().phase, playing: !!W.speaking });
  V.closeVoice();

  // Control: Type instead once the listen has opened.
  await openFresh();
  W.plans.push({ say: 'You have 40 grams of protein left.', actions: [], notes: [] });
  const s0 = W.sessions.length;
  end('how much protein is left');
  await waitFor(() => W.sessions.length > s0, 3000);
  V.startTyping();
  await tick(50);
  ok('control: "Type instead" while listening goes to idle with the text box', view().phase === 'idle' && view().typing === true, { phase: view().phase, typing: view().typing });
  V.closeVoice();

  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
