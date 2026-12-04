// Review check round6-teen-undo-reason (round 6, after the round-5 fixes). Round 5 widened the teen guard in
// assistantActions.ts endFastAction's Undo: an under-18's fast with a goal over 16 h (an 18:6 started on the fasting
// screen) is never put back into running, however soon the Undo comes. The guard says no by resolving false, which is
// the contract's "it changed since" answer, so voiceMode.ts (undoNewestChip / undoChip) tells the person "That changed
// since, so I left it." Nothing changed: a 16-year-old who ends an 18:6 fast at 10 h by voice and says "undo" a moment
// later hears a false reason, and never the real one (the fasting screen's teen warning that start_fast gives for the
// same fast). The chip also loses its Undo, so the person's next "undo", said because the first one seemed not to work,
// reverses the voice write before it. The pattern dates from round 4 (the 16-hours-ago case: round3-teen-fast-reopen);
// round 5's goal-over-16-h case reaches it seconds after ending, where "changed since" is plainly false.
//
// What this check does: the real end_fast outcome (assistantActions.ts with lib fakes, as
// round5-teen-long-fast-reopen.test.js) for a 16-year-old whose 18:6 fast is 10 h in, then the real voiceMode.ts (the
// voicemode harness): "end my fast" gets that outcome (its chip carries the real Undo), then the person says "undo".
// It expects the reply not to claim the fast changed since, and not to say it was undone. Any true reason passes.
// Controls: the fast is not put back into running (the safety rule holds today); for an adult the same steps reopen the
// fast and say "Undone".
// Run from macrosnap/: node e2e/unit.js e2e/review/round6-teen-undo-reason.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const Module = require('module');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const LIB = path.join(ROOT, 'src/lib');
const HOUR = 3_600_000;

// --- 1. The executor (storage modules resolve to in-memory fakes, as round5-teen-long-fast-reopen.test.js).
const NAMES = ['./db', './trackers', './fasting', './glp1', './glucose', './planner', './logging', './supplements', './reminders', './remindersCore', './settings', './kv', './targets', './theme', './nutrientDb', './aiFeatures', './coach', './gymActions', './assistant'];
const VF = {};
for (const n of NAMES) {
  const f = `/virtual-round6-teen-undo${n.slice(1)}.js`;
  VF[n] = {};
  require.cache[f] = { id: f, filename: f, loaded: true, exports: VF[n], children: [], paths: [] };
}
const resolve0 = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (VF[request] && parent && parent.filename && parent.filename.startsWith(LIB + '/')) return `/virtual-round6-teen-undo${request.slice(1)}.js`;
  return resolve0.call(this, request, parent, ...rest);
};
const realFasting = require(path.join(LIB, 'fasting.ts'));
const protocol = (id) => realFasting.FAST_PROTOCOLS.find((p) => p.id === id);
const db = { fasts: [], nextId: 1 };
Object.assign(VF['./fasting'], {
  ...realFasting,
  getActiveFast: async () => db.fasts.find((f) => f.endTs === null) ?? null,
  getDefaultProtocol: async () => protocol('16:8'),
  endFast: async (i, ts) => {
    db.fasts.find((f) => f.id === i).endTs = ts;
  },
  // lib/fasting.ts reopenFast: end_ts back to NULL unless another fast is running.
  reopenFast: async (i) => {
    if (db.fasts.some((f) => f.endTs === null)) return false;
    db.fasts.find((f) => f.id === i).endTs = null;
    return true;
  },
});
Object.assign(VF['./reminders'], { remindersSupported: true, ensurePermission: async () => true, rescheduleAll: async () => 1 });
Object.assign(VF['./assistant'], { plannerModule: { spokenError: () => ({ say: 'Error.', openKeys: false, fatal: false }) } });
const realActions = require(path.join(LIB, 'assistantActions.ts')).actionsModule;
// The controller below gets the harness's fakes (voiceMode.ts imports through '@/lib/…', so nothing above leaks in).
Module._resolveFilename = resolve0;

// --- 2. The controller.
const { V, W, ok, tick, waitFor, view, act, end, done } = require('../../voicemode/harness');

async function hear(text) {
  const n = W.sessions.length;
  end(text);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}
const running = () => db.fasts.find((f) => f.endTs === null) ?? null;

/** An 18:6 fast 10 h in (as the fasting screen leaves it); "end my fast" by voice, then "undo". Returns the undo reply. */
async function endThenUndo(age) {
  db.fasts = [{ id: db.nextId++, startTs: Date.now() - 10 * HOUR, endTs: null, targetHours: 18, protocol: '18:6' }];
  const env = { profile: { age, sex: 'male' }, targets: {}, unit: 'kg', getViewedDay: () => '', pathname: '/', refresh: async () => {}, setUnit: async () => {}, setDay: () => {} };
  const ended = await realActions.executeAction(act('end_fast'), env, null);
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
  W.plans.length = 0;
  W.plans.push({ say: '', actions: [act('end_fast')], notes: [] });
  W.execImpl = () => ended;
  await hear('end my fast');
  const endedOk = ended.ok && !!ended.chip && !running();
  await hear('undo');
  const reply = W.spoken.at(-1) || '';
  V.closeVoice();
  await tick(20);
  return { endedOk, ended, reply };
}

(async () => {
  // A 16-year-old: the Undo is refused by the teen rule.
  let r = await endThenUndo(16);
  ok('setup: end_fast ends the 18:6 fast by voice, with an Undo chip', r.endedOk, r.ended);
  ok('control: the Undo does not put the 18 h fast back into running for an under-18', !running(), db.fasts);
  ok('the refused Undo does not claim the fast changed since (nothing changed)', !/changed since/i.test(r.reply), r.reply);
  ok('the refused Undo does not say it was undone', !/\bundone\b/i.test(r.reply), r.reply);

  // Control: an adult's same fast reopens and says so.
  r = await endThenUndo(30);
  ok('control: adult, the same steps reopen the fast and say "Undone"', r.endedOk && running()?.targetHours === 18 && /\bundone\b/i.test(r.reply), { reply: r.reply, fasts: db.fasts });

  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
