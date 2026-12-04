// Review check (known item 4): "finish my workout" lands on that workout's summary (/session?summary=<id>, built by
// sessionSummaryHref) instead of the bare /session, which shows "Start a workout" once nothing is running.
// session.tsx reads ?summary for a finished session (and shows a reopened one as live). Calls the real gymActions
// directly (joins-gym.js).
// Run from macrosnap/:  node e2e/unit.js e2e/review/finish-summary.test.js
process.env.FAKE_OS = 'web';
const { H, G, store, gymEnv } = require('./joins-gym.js');
const { ok, act, done } = H;
const { sessionSummaryHref } = require('../../src/lib/assistantTypes.ts');

(async () => {
  store.session = null;
  store.sessions = [];
  await G.executeGymAction(act('start_workout', { name: 'empty workout' }), gymEnv());
  const id = store.sessions[0] && store.sessions[0].id;
  const o = await G.executeGymAction(act('finish_workout'), gymEnv());
  ok('finish_workout finishes the running workout', o.ok && store.sessions[0].endTs != null, { o });
  ok('and opens that workout\'s summary', o.navigate === `/session?summary=${id}` && o.navigate === sessionSummaryHref(id), { navigate: o.navigate, id });

  // Nothing running: no navigation at all.
  const none = await G.executeGymAction(act('finish_workout'), gymEnv());
  ok('with nothing running it refuses and opens nothing', !none.ok && !none.navigate, { none });
  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
