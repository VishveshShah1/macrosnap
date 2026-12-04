// Integration check for known item 4 (finish lands on the summary), controller side: finish_workout navigates to
// /session?summary=<id>. Said on the live workout's own screen, that summary REPLACES the screen, as the screen's own
// Finish does (router.replace); pushed on top, its Done (back) would land on the emptied workout screen. From any other
// screen it is pushed, so Done goes back there. finish-summary.test.js covers the gym side (the href itself).
// Drives the real voiceMode.ts with the e2e/voicemode fakes (planner, actions, mic, speech, router).
// Run from macrosnap/:  node e2e/unit.js e2e/review/finish-summary-route.test.js   (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const path = require('path');
const { V, W, ok, tick, waitFor, view, act, end, today, done } = require(path.join(__dirname, '..', 'voicemode', 'harness.js'));

const bridge = (pathname) =>
  V.setVoiceBridge({ profile: { age: 17 }, targets: { calories: 2000, protein: 150, carbs: 250, fat: 70, notes: [], trainingDay: null, addedBack: 0 }, unit: 'kg', day: today, pathname, refresh: async () => { W.refreshes++; }, setUnit: async () => {}, setDay: () => {} });

async function finishFrom(pathname, href) {
  bridge(pathname);
  W.plans.length = 0;
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length === n + 1, 4000);
  await tick(5);
  W.plans.push({ say: 'Finishing your workout.', actions: [act('finish_workout')], notes: [] });
  W.execImpl = () => ({ ok: true, changed: true, say: 'Push day done: 40 minutes, 12 sets.', navigate: href });
  const pushes = W.pushes.length;
  end('finish my workout');
  await waitFor(() => W.pushes.length > pushes, 5000);
  await tick(20);
  const went = W.pushes.slice(pushes);
  if (view().open) V.closeVoice();
  return went;
}

(async () => {
  let went = await finishFrom('/session', '/session?summary=7');
  ok('said on the live workout screen, the summary replaces it', went.length === 1 && went[0] === 'replace:/session?summary=7', went);

  went = await finishFrom('/log-exercise', '/session?summary=8');
  ok('said on Log sets, the summary is pushed (Done goes back there)', went.length === 1 && went[0] === '/session?summary=8', went);

  went = await finishFrom('/workouts', '/session?summary=9');
  ok('said on the Gym tab, the summary is pushed', went.length === 1 && went[0] === '/session?summary=9', went);

  // Control: any other route said on /session is pushed as before.
  went = await finishFrom('/session', '/log-exercise?id=12');
  ok('control: another route from /session is still pushed', went.length === 1 && went[0] === '/log-exercise?id=12', went);

  bridge('/');
  done();
})().catch((e) => {
  console.log('FAIL harness error', e && e.stack);
  process.exit(1);
});
