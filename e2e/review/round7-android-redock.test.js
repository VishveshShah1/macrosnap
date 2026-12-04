// Review check round7-android-redock (round 7, the last review before the release APK). Round 6: when some of a reply's
// words are not said, "The rest is on screen." is said and, in hands-free, the sheet opens for that reply
// (undockedForReply in voiceMode.ts); it docks again after the next reply. But finishTurn only records the reply when
// the sheet was docked at that moment (`withheld && state.handsFree && state.docked`), and afterReply docks whenever
// the reply that opened it is not this one, or the card that opened it is answered. So the sheet folds into the bar
// right after a reply that itself said "The rest is on screen." whenever the sheet was already open:
//   A. Two replies in a row with withheld words (hands-free in the gym, docked): "my blood sugar is 3.2, is that bad"
//      opens the sheet for the coach's long answer; "what should I eat now" gets another long answer, "The rest is on
//      screen." is said, and the sheet docks as the speech ends. The bar (DockedBar) shows a chip or "Heard …", never
//      the reply.
//   B. A card opened the sheet (undockedForCard); "yes, and is 3.2 bad" saves it and the coach's long answer is
//      withheld: "Added 236 calories to breakfast. The rest is on screen." and the sheet docks.
// The coach's answer (here the low-blood-sugar advice "talk to your doctor or diabetes educator") is then neither said
// nor on screen, after the app said it was on screen. Outcome class 8 (the sheet docked wrongly), and class 6 for the
// coach's safety advice. Hands-free exists only on Android, so this check always runs the Android fake.
//
// What this check does: the real voiceMode.ts (the voicemode harness, Android fake) with hands-free on and docked plays
// the turns above with a coach answer longer than its 800 characters of speech. It expects that after any reply that
// said "The rest is on screen." the sheet is open (not docked).
// Controls: the first such reply opens the sheet (round 6's fix), and a following reply with nothing withheld docks it.
// Run from macrosnap/: node e2e/unit.js e2e/review/round7-android-redock.test.js
process.env.FAKE_OS = 'android'; // hands-free and the docked bar are Android-only
const { V, W, ok, tick, waitFor, view, act, card, end, done } = require('../voicemode/harness');

const NOTE = 'The rest is on screen.';
const COACH_ONE =
  'A reading of 3.2 is below the usual range, so treat it first and recheck. Fast sugar works quickest: juice, regular pop or glucose tablets. Once you feel steady, a snack with some protein and starch helps keep it up until your next meal. If lows keep happening, talk to your doctor or diabetes educator about why.';
// Longer than COACH_SPEECH_MAX (800): said whole or not at all, so it is withheld.
const COACH = `${COACH_ONE} ${COACH_ONE} ${COACH_ONE}`;

async function hear(text) {
  const n = W.sessions.length;
  end(text);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

async function handsFreeDocked() {
  V.closeVoice();
  await tick(5);
  W.plans.length = 0;
  let n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
  n = W.sessions.length;
  V.setHandsFree(true);
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
}

async function coachTurn(heard, extra = []) {
  W.plans.push({ say: 'Let me look at your history.', actions: [...extra, act('ask_coach', { text: heard })], notes: [] });
  W.execImpl = () => ({ ok: true, say: COACH, modelSay: true });
  await hear(heard);
  return { spoken: W.spoken.at(-1) || '', docked: view().docked };
}

(async () => {
  // A. Two replies in a row with withheld words.
  await handsFreeDocked();
  ok('setup: hands-free is on and docked', view().handsFree && view().docked, { handsFree: view().handsFree, docked: view().docked });
  let r = await coachTurn('my blood sugar is 3.2, is that bad');
  ok('control: the first reply with withheld words says the note and opens the sheet', r.spoken.includes(NOTE) && !r.docked, r);
  r = await coachTurn('what should I eat now');
  ok('setup: the second reply withholds the coach answer too', r.spoken.includes(NOTE), r.spoken);
  ok('A: after a second reply that said "The rest is on screen." the sheet stays open', !r.docked, { docked: r.docked, spoken: r.spoken });

  // Control: a reply with nothing withheld docks the sheet again (the round-6 "docks after the next one").
  await handsFreeDocked();
  await coachTurn('my blood sugar is 3.2, is that bad');
  W.plans.push({ say: 'You have 40 grams of protein left.', actions: [], notes: [] });
  await hear('how much protein is left');
  ok('control: the next reply with nothing withheld docks the sheet', view().docked && !(W.spoken.at(-1) || '').includes(NOTE), { docked: view().docked, spoken: W.spoken.at(-1) });

  // B. The card opened the sheet; the reply that answers it withholds the coach answer.
  await handsFreeDocked();
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-eggs'), say: 'Eggs: 150 calories.' });
  await hear('two eggs');
  ok('setup: the card opened the sheet', !view().docked && view().pending?.id === 'food-eggs', { docked: view().docked });
  r = await coachTurn('yes and is 3.2 bad', [act('confirm')]);
  ok('setup: the card is saved and the coach answer withheld', view().pending === null && r.spoken.includes(NOTE), r.spoken);
  ok('B: after the reply that answered the card said "The rest is on screen." the sheet stays open', !r.docked, { docked: r.docked, spoken: r.spoken });

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
