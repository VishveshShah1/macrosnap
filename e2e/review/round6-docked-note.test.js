// Round-6 review check (round-5 spokenReply in voiceMode.ts): "The rest is on screen." is said while hands-free is
// docked, where no reply text is on screen. Round 5 leaves the model's words out of speech (too long, or not
// echo-safe) and points at the screen instead. In hands-free (Android) the sheet folds into the bar whenever nothing
// waits, and DockedBar (components/voice-mode.tsx) draws only the notice, the newest chip or "Heard …", never the
// reply. So in the gym, with the phone docked:
//   "my blood sugar is 3.2, is that bad" → [log_glucose, ask_coach]: too long, so the read-back is said and the coach's
//   answer is left out "on screen". The bar shows the chip "Blood sugar 3.2 Low"; the coach's answer is in the
//   unmounted sheet. The person is told to look and finds nothing.
// Hands-free needs Android: on the web fake the docked part doesn't apply and the check only runs its control.
// Control: the same turn with the sheet open (hands-free off) says the note, and the coach's answer is on screen.
// Run from macrosnap/: FAKE_OS=android node e2e/unit.js e2e/review/round6-docked-note.test.js   (web: control only)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { V, W, ok, tick, waitFor, view, act, end, done, latestAssistant } = require('../voicemode/harness');

async function say(heard) {
  const n = W.sessions.length;
  end(heard);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

const NOTE = 'The rest is on screen.';
// Round 6: a coach answer gets 800 characters of speech, so the answer is doubled to stay too long to say (the
// case this check is about: some of the model's words withheld while docked).
const COACH_ONE =
  'A reading of 3.2 is below the usual range, so treat it first and recheck. Fast sugar works quickest: juice, regular pop or glucose tablets. Once you feel steady, a snack with some protein and starch helps keep it up until your next meal. If lows keep happening, talk to your doctor or diabetes educator about why.';
const COACH = `${COACH_ONE} ${COACH_ONE}`;
const READ_BACK =
  'Logged 3.2 millimoles per litre, and that is low. If you feel shaky or sweaty, follow your low-blood-sugar plan (Diabetes Canada: 15 g of fast sugar, recheck in 15 minutes).';

async function lowTurn() {
  W.plans.push({ say: 'Let me look at that.', actions: [act('log_glucose', { amount: 3.2 }), act('ask_coach', { text: 'is 3.2 bad' })], notes: [] });
  W.execImpl = (a) =>
    a.type === 'ask_coach'
      ? { ok: true, say: COACH, modelSay: true }
      : { ok: true, changed: true, say: READ_BACK, chip: { id: `chip-low-${W.exec.length}`, kind: 'health', title: 'Blood sugar 3.2 mmol/L', detail: 'Low' } };
  await say('my blood sugar is 3.2, is that bad');
  return { shown: latestAssistant(view()).text, spoken: W.spoken.at(-1) || '', docked: view().docked };
}

(async () => {
  // Control: the sheet open.
  W.plans.length = 0;
  let n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
  let r = await lowTurn();
  ok('control: with the sheet open the note is said and the coach answer is on screen', r.spoken.includes(NOTE) && r.shown.includes(COACH) && !r.docked, r);
  V.closeVoice();

  if (W.os === 'web') {
    ok('n/a on web: hands-free (the docked bar) is Android-only', true);
    done();
    return;
  }

  // Hands-free, docked.
  W.plans.length = 0;
  n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
  const before = W.sessions.length;
  V.setHandsFree(true);
  await waitFor(() => W.sessions.length > before, 4000);
  await tick(5);
  ok('setup: hands-free is on and docked', view().handsFree && view().docked, { handsFree: view().handsFree, docked: view().docked });
  r = await lowTurn();
  ok('setup: the note is said', r.spoken.includes(NOTE), r.spoken);
  ok('"The rest is on screen." is only said while the reply is on screen (not with the bar docked)', !r.spoken.includes(NOTE) || !r.docked, { docked: r.docked, spoken: r.spoken });
  V.closeVoice();

  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
