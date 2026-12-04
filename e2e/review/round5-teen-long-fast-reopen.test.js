// Review check round5-teen-long-fast-reopen (round 5, last pass before the release APK). Round 4's end-fast Undo
// guard (assistantActions.ts endFastAction) only looks at how long ago the fast began. It never looks at the fast's
// goal. start_fast refuses any protocol over 16 h for an under-18 ("Teen safety, for the usual protocol too"). But
// "end my fast" followed by Undo (the chip's button, or a spoken "undo", both run the same closure) puts an under-18's
// 18:6 fast back into running when it began less than 16 h ago. rescheduleAll() then re-arms its "Fast complete"
// notification for hour 18 (reminders.ts, with the default fastEnd setting and notifications allowed). Voice has put a
// fast with an 18 h goal back into running for a 16-year-old, which start_fast would refuse.
// Precondition: the fast was started on the fasting screen, which lets an under-18 pick 18:6 with a warning only
// (listed under "Known, not fixed"). Voice cannot start it, but this Undo restores it. Counter-argument for the owner:
// Undo is documented as exact. Round 3 had the same argument for a fast past 16 h, and the rule won there
// ("never started running, nor reopened by an Undo").
//
// What this check does: as a 16-year-old with an 18:6 fast running for 10 h (seeded as the fasting screen would leave
// it), end_fast by voice, then call that outcome's chip.undo(). It expects no running under-18 fast with a goal over
// 16 h afterwards. Either a refused Undo or a reopen capped at 16 h passes. Today the 18 h fast runs again.
// Controls: start_fast refuses the same 18 h protocol for this under-18; an under-18's 16:8 fast ended and undone at
// 10 h still reopens; an adult's 18:6 fast still reopens.
// Run from macrosnap/: node e2e/unit.js e2e/review/round5-teen-long-fast-reopen.test.js
// (assistantActions.ts with in-memory lib fakes, as promises.test.js and round3-teen-fast-reopen.test.js.)
const Module = require('module');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const LIB = path.join(ROOT, 'src/lib');
const HOUR = 3_600_000;

// Every src/lib module assistantActions.ts imports that touches storage resolves to a fake (as promises.test.js).
const NAMES = ['./db', './trackers', './fasting', './glp1', './glucose', './planner', './logging', './supplements', './reminders', './remindersCore', './settings', './kv', './targets', './theme', './nutrientDb', './aiFeatures', './coach', './gymActions', './assistant'];
const V = {};
for (const n of NAMES) {
  const f = `/virtual-round5-teen-long-fast${n.slice(1)}.js`;
  V[n] = {};
  require.cache[f] = { id: f, filename: f, loaded: true, exports: V[n], children: [], paths: [] };
}
const resolve0 = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (V[request] && parent && parent.filename && parent.filename.startsWith(LIB + '/')) return `/virtual-round5-teen-long-fast${request.slice(1)}.js`;
  return resolve0.call(this, request, parent, ...rest);
};
const real = (m) => require(path.join(LIB, m));
const realFasting = real('fasting.ts');
const { dayKey } = real('day.ts');
const protocol = (id) => realFasting.FAST_PROTOCOLS.find((p) => p.id === id);

const db = { meals: [], fasts: [], rescheduled: 0, nextId: 1 };
const id = () => db.nextId++;
Object.assign(V['./fasting'], {
  ...realFasting,
  getActiveFast: async () => db.fasts.find((f) => f.endTs === null) ?? null,
  getDefaultProtocol: async () => protocol('16:8'),
  startFast: async (p, ts) => {
    db.fasts.forEach((f) => {
      if (f.endTs === null) f.endTs = ts;
    });
    const i = id();
    db.fasts.push({ id: i, startTs: ts, endTs: null, targetHours: p.hours, protocol: p.id });
    return i;
  },
  endFast: async (i, ts) => {
    db.fasts.find((f) => f.id === i).endTs = ts;
  },
  deleteFast: async (i) => {
    db.fasts = db.fasts.filter((f) => f.id !== i);
  },
  // lib/fasting.ts reopenFast: end_ts back to NULL unless another fast is running.
  reopenFast: async (i) => {
    if (db.fasts.some((f) => f.endTs === null)) return false;
    db.fasts.find((f) => f.id === i).endTs = null;
    return true;
  },
});
Object.assign(V['./reminders'], { remindersSupported: true, ensurePermission: async () => true, rescheduleAll: async () => { db.rescheduled++; return 1; } });
Object.assign(V['./db'], { getMealsForDay: async (d) => db.meals.filter((m) => m.day === d) });
Object.assign(V['./assistant'], { plannerModule: { spokenError: () => ({ say: 'Error.', openKeys: false, fatal: false }) } });
const A = require(path.join(LIB, 'assistantActions.ts')).actionsModule;

let pass = 0;
let fail = 0;
const ok = (n, c, d = '') => {
  if (c) pass++;
  else {
    fail++;
    console.log(`FAIL ${n}${d ? ' — ' + d : ''}`);
  }
};
const act = (type, over = {}) => ({ type, targetId: null, screen: null, text: null, name: null, meal: null, day: null, fromDay: null, amount: null, amount2: null, unit: null, time: null, on: null, option: null, ...over });
let viewed = dayKey();
const env = { profile: { age: 16, sex: 'male' }, targets: {}, unit: 'kg', getViewedDay: () => viewed, pathname: '/', refresh: async () => {}, setUnit: async () => {}, setDay: (d) => { viewed = d; } };
const run = (a) => A.executeAction(a, env, null);
const running = () => db.fasts.find((f) => f.endTs === null) ?? null;

/** A fast with `protocolId` running for `hoursIn` hours (as the fasting screen leaves it), ended by voice, then undone. */
async function endAndUndo(protocolId, hoursIn) {
  const p = protocol(protocolId);
  db.fasts = [{ id: id(), startTs: Date.now() - hoursIn * HOUR, endTs: null, targetHours: p.hours, protocol: p.id }];
  const ended = await run(act('end_fast'));
  const endedOk = ended.ok && db.fasts.length === 1 && db.fasts[0].endTs !== null && !!ended.chip && typeof ended.chip.undo === 'function';
  const undone = endedOk ? await ended.chip.undo() : 'no undo';
  return { ended, endedOk, undone };
}

(async () => {
  // Under-18, an 18:6 fast from the fasting screen, 10 h in: voice ends it with an Undo...
  let r = await endAndUndo('18:6', 10);
  ok('under-18: end_fast ends the 18:6 fast at 10 h with an Undo', r.endedOk, r.ended.say);
  // ...and that Undo must not put a fast with an 18 h goal back into running (the finding).
  const f = running();
  ok(
    'under-18: the end-fast Undo does not put back into running a fast whose goal is over 16 h',
    !(f && f.targetHours > 16),
    f ? `running again with a ${f.targetHours} h goal, ${((Date.now() - f.startTs) / HOUR).toFixed(1)} h in (undo resolved ${String(r.undone)})` : '',
  );

  // Control: start_fast refuses that same 18 h protocol for this under-18, with the teen warning.
  db.fasts = [];
  const refused = await run(act('start_fast', { amount: 18, unit: 'h' }));
  ok('control: start_fast refuses an 18 h fast for an under-18', !refused.ok && !db.fasts.length && /still growing/.test(refused.say || ''), refused.say);

  // Control: an under-18's 16:8 fast, ended and undone at 10 h, keeps the exact Undo (within the rules).
  r = await endAndUndo('16:8', 10);
  ok('control: under-18, 16:8 ended and undone at 10 h, runs again', r.endedOk && r.undone !== false && !!running(), `undo ${String(r.undone)} | ${JSON.stringify(db.fasts)}`);

  // Control: an adult's 18:6 fast keeps the exact Undo.
  env.profile = { age: 30, sex: 'male' };
  r = await endAndUndo('18:6', 10);
  ok('control: adult, 18:6 ended and undone at 10 h, runs again', r.endedOk && r.undone !== false && running()?.targetHours === 18, `undo ${String(r.undone)} | ${JSON.stringify(db.fasts)}`);

  console.log(`${pass}/${pass + fail} passed`);
  process.exit(fail ? 1 : 0);
})();
