// Round-7 review check (spokenReply "The rest is on screen." + afterReply/goTo in voiceMode.ts; the note is from round 5,
// the hands-free undock from round 6): a reply that withholds the model's words AND opens a screen says "The rest is
// on screen." and then takes the reply off the screen. afterReply runs goTo(ctx.navigate) after speaking, and goTo,
// with nothing waiting, closes the session in conversation mode (`closeSession(false)`; the next openVoice starts with
// no turns) or docks the sheet in hands-free (the bar shows no reply). So:
//   "my blood sugar is 3.2, open my blood sugar log" → [log_glucose 3.2, open_screen tracker-glucose], with the
//   planner's own advice as its lead ("That's low. Have 15 grams of fast sugar now…"). The read-back and the fixed
//   low-blood-sugar copy fill the 300-character budget, so the lead is withheld whole, and the speaker says
//   "Logged 3.2 … recheck in 15 minutes). The rest is on screen." Then the sheet closes and the blood sugar screen
//   opens. The planner's words are now neither said nor shown anywhere. The coach's answer goes the same way
//   ([log_glucose, ask_coach, open_screen] with a long answer); it survives only in the coach chat, which the person
//   is not pointed to.
// Outcome class 6 (model safety advice lost from speech and screen after the app said it was on screen); in hands-free
// also class 8 (docked wrongly). The docking-only paths (two withheld replies in a row, a card's sheet) are
// round7-android-redock; this is the navigate path, which also fails on the web fake (conversation mode).
// Either fix passes: keep the reply on screen when its words were withheld (the screen can open underneath), or say
// those words. The check reads the outcome: the withheld words are said, or still on screen afterwards.
// Controls: without open_screen the note is said and the sheet stays open; with open_screen and nothing withheld the
// sheet closes as usual and no note is said.
// Run from macrosnap/: node e2e/unit.js e2e/review/round7-rest-then-close.test.js      (FAKE_OS=android adds hands-free)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { V, W, ok, tick, waitFor, view, act, end, done, latestAssistant } = require('../voicemode/harness');

async function say(heard) {
  const n = W.sessions.length;
  end(heard);
  await waitFor(() => W.sessions.length > n || !view().open || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

const NOTE = 'The rest is on screen.';
const LEAD = "That's low. Have 15 grams of fast sugar now, like half a cup of juice or four glucose tablets, then check again in 15 minutes, and eat a snack once it's back up.";
const READ_BACK =
  'Logged 3.2 millimoles per litre, and that is low. If you feel shaky or sweaty, follow your low-blood-sugar plan (Diabetes Canada: 15 g of fast sugar, recheck in 15 minutes).';
const COACH_ONE =
  'A reading of 3.2 is below the usual range, so treat it first and recheck. Fast sugar works quickest: juice, regular pop or glucose tablets. Once you feel steady, a snack with some protein and starch helps keep it up until your next meal. If lows keep happening, talk to your doctor or diabetes educator about why.';
const COACH = `${COACH_ONE} ${COACH_ONE}`;
const HREF = '/tracker?id=glucose';

const glucose = act('log_glucose', { amount: 3.2 });
const coach = act('ask_coach', { text: 'is 3.2 bad' });
const open = act('open_screen', { screen: 'tracker', targetId: 'tracker-glucose' });

function exec(a) {
  if (a.type === 'ask_coach') return { ok: true, say: COACH, modelSay: true };
  if (a.type === 'open_screen') return { ok: true, navigate: HREF, chip: { id: `chip-open-${W.exec.length}`, kind: 'open', title: 'Opened Blood sugar', openHref: HREF } };
  return { ok: true, changed: true, say: READ_BACK, chip: { id: `chip-low-${W.exec.length}`, kind: 'health', title: 'Blood sugar 3.2 mmol/L', detail: 'Low' } };
}

async function openFresh(handsFree = false) {
  V.closeVoice();
  await tick(5);
  W.plans.length = 0;
  let n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
  if (handsFree) {
    n = W.sessions.length;
    V.setHandsFree(true);
    await waitFor(() => W.sessions.length > n, 4000);
    await tick(5);
  }
}

async function turn(lead, actions, heard) {
  W.plans.push({ say: lead, actions, notes: [] });
  W.execImpl = exec;
  const pushes = W.pushes.length;
  await say(heard);
  const st = view();
  const reply = latestAssistant(st);
  return { spoken: W.spoken.at(-1) || '', shown: reply ? reply.text : '', open: st.open, docked: st.docked, opened: W.pushes.slice(pushes) };
}

/** The withheld words were said, or the reply that holds them is still on screen (the sheet open, not docked). */
const kept = (r, words) => r.spoken.includes(words) || (r.open && !r.docked && r.shown.includes(words));

(async () => {
  // Control: the same turn without opening a screen keeps the sheet open with the lead on it.
  await openFresh();
  let r = await turn(LEAD, [glucose], 'my blood sugar is 3.2');
  ok('control: too long, so the lead is withheld with the note, and the sheet stays open showing it', r.spoken.includes(NOTE) && !r.spoken.includes('four glucose tablets') && kept(r, LEAD), r);

  // Control: opening a screen with nothing withheld closes the sheet as usual (no note).
  await openFresh();
  r = await turn('Here it is.', [glucose, open], 'my blood sugar is 3.2, open my blood sugar log');
  ok('control: nothing withheld, so no note, and the sheet closes for the screen', !r.spoken.includes(NOTE) && !r.open && r.opened.includes(HREF), r);

  // C1. The planner's advice withheld, and the screen opened in the same reply.
  await openFresh();
  r = await turn(LEAD, [glucose, open], 'my blood sugar is 3.2, open my blood sugar log');
  ok('setup C1: the note is said and the planner advice is not', r.spoken.includes(NOTE) && !r.spoken.includes('four glucose tablets'), r.spoken);
  ok('C1: after "The rest is on screen." the withheld advice is still on screen', kept(r, LEAD), { open: r.open, docked: r.docked, opened: r.opened });

  // C2. The coach's answer withheld, and the screen opened in the same reply.
  await openFresh();
  r = await turn('Let me look at that.', [glucose, coach, open], 'my blood sugar is 3.2, is that bad, open my blood sugar log');
  ok('setup C2: the note is said and the coach answer is not', r.spoken.includes(NOTE) && !r.spoken.includes('Fast sugar works quickest'), r.spoken);
  ok("C2: after \"The rest is on screen.\" the coach's withheld answer is still on screen", kept(r, COACH), { open: r.open, docked: r.docked, opened: r.opened });

  if (W.os !== 'web') {
    // C3. Hands-free (Android): round 6 opens the sheet for the withheld words, then goTo docks it right away.
    await openFresh(true);
    ok('setup C3: hands-free is on and docked', view().handsFree && view().docked, { handsFree: view().handsFree, docked: view().docked });
    r = await turn(LEAD, [glucose, open], 'my blood sugar is 3.2, open my blood sugar log');
    ok('setup C3: the note is said and the planner advice is not', r.spoken.includes(NOTE) && !r.spoken.includes('four glucose tablets'), r.spoken);
    ok('C3: in hands-free, after "The rest is on screen." the withheld advice is still on screen (not docked)', kept(r, LEAD), { open: r.open, docked: r.docked, opened: r.opened });
  }
  V.closeVoice();

  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
