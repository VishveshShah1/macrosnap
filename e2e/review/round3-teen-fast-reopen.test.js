// Review check round3-teen-fast-reopen (adversarial review of fixreview-3). An under-18's fast that began 16 or more
// hours ago is never started running by voice, but the end-fast chip's Undo still puts one back into running.
//
// What this check does: as a 16-year-old, start_fast (14 h) now, move the clock to 14.5 h, end_fast, move it to 17.5 h,
// then call that outcome's chip.undo() (the closure both the chip's Undo button and a spoken "undo" run, through
// voiceMode.ts runChipUndo). It expects no running fast afterwards; today reopenFast runs the fast again from its
// original start, 17.5 h ago. Controls: start_fast refuses that same fast ("That fast would already have reached 16
// hours, so I haven't started it."); an under-18 whose reopened fast would still be under 16 h, and an adult, keep the
// exact Undo.
// Why it is reachable (read from voiceMode.ts, not exercised here): silence only pauses hands-free (pauseHandsFree),
// backgrounding only pauses (onAppState), every close is the person's own (stop, close, back, scrim, hands-free off) or
// a hand-off, and chips have no expiry, so an open session's "Fast ended" chip keeps its Undo past the 16 h mark. Once
// reopened, no "fast complete" alert is armed (reminders.ts schedules it only while the goal is ahead).
// Counter-argument for the owner: Undo is documented as exact, and the reopened fast is what would be running had "end"
// never been said. The teen rule says such a fast is "never started running"; this treats a reopen the same way.
// Run from macrosnap/: node e2e/unit.js e2e/review/round3-teen-fast-reopen.test.js
// (assistantActions.ts with in-memory lib fakes, as promises.test.js; the clock is moved forward by a Date subclass.)
const Module = require('module');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const LIB = path.join(ROOT, 'src/lib');

// A clock that can be moved forward (every module reads the global Date at call time).
const RealDate = Date;
let offset = 0;
global.Date = class extends RealDate {
  constructor(...args) {
    if (args.length === 0) super(RealDate.now() + offset);
    else super(...args);
  }
  static now() {
    return RealDate.now() + offset;
  }
};
const HOUR = 3_600_000;

// Every src/lib module assistantActions.ts imports that touches storage resolves to a fake (as promises.test.js).
const NAMES = ['./db', './trackers', './fasting', './glp1', './glucose', './planner', './logging', './supplements', './reminders', './remindersCore', './settings', './kv', './targets', './theme', './nutrientDb', './aiFeatures', './coach', './gymActions', './assistant'];
const V = {};
for (const n of NAMES) {
  const f = `/virtual-round3-teen-fast${n.slice(1)}.js`;
  V[n] = {};
  require.cache[f] = { id: f, filename: f, loaded: true, exports: V[n], children: [], paths: [] };
}
const resolve0 = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (V[request] && parent && parent.filename && parent.filename.startsWith(LIB + '/')) return `/virtual-round3-teen-fast${request.slice(1)}.js`;
  return resolve0.call(this, request, parent, ...rest);
};
const real = (m) => require(path.join(LIB, m));
const realFasting = real('fasting.ts');
const { dayKey } = real('day.ts');

const db = { meals: [], fasts: [], rescheduled: 0, nextId: 1 };
const id = () => db.nextId++;
Object.assign(V['./fasting'], {
  ...realFasting,
  getActiveFast: async () => db.fasts.find((f) => f.endTs === null) ?? null,
  getDefaultProtocol: async () => realFasting.FAST_PROTOCOLS[2],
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
const hhmm = (ms) => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const running = () => db.fasts.find((f) => f.endTs === null) ?? null;

/** Starts a 14 h fast by voice now, moves the clock to `endAt` hours, ends it by voice, then to `undoAt` and undoes. */
async function startEndUndo(endAt, undoAt) {
  db.fasts = [];
  offset = 0;
  const t0 = Date.now();
  const started = await run(act('start_fast', { amount: 14, unit: 'h' }));
  offset = endAt * HOUR;
  const ended = await run(act('end_fast'));
  const endedBeforeUndo = db.fasts.length === 1 && db.fasts[0].endTs !== null;
  offset = undoAt * HOUR;
  const undone = ended.chip && ended.chip.undo ? await ended.chip.undo() : 'no undo';
  return { t0, started, ended, endedBeforeUndo, undone };
}

(async () => {
  // Under-18: the fast is started and ended by voice within the rules...
  let r = await startEndUndo(14.5, 17.5);
  ok('under-18: a 14 h fast starts by voice', r.started.ok, r.started.say);
  ok('under-18: it ends by voice at 14.5 h with an Undo', r.ended.ok && r.endedBeforeUndo && r.ended.chip && typeof r.ended.chip.undo === 'function', r.ended.say);
  // ...but 17.5 h after it began, its Undo puts it back into running (the finding).
  const f = running();
  ok(
    'under-18: the end-fast Undo does not put back into running a fast that began 16 or more hours ago',
    !f,
    f ? `running again from ${((Date.now() - f.startTs) / HOUR).toFixed(1)} h ago (undo resolved ${String(r.undone)})` : '',
  );
  // Control: start_fast refuses that very fast with the teen refusal.
  db.fasts = [];
  const refused = await run(act('start_fast', { amount: 14, unit: 'h', time: hhmm(r.t0 + 60_000) }));
  ok('control: start_fast refuses the same fast for an under-18', !refused.ok && !db.fasts.length && /reached 16 hours/.test(refused.say || ''), refused.say);

  // Control: an under-18 whose reopened fast is still under 16 h keeps the exact Undo.
  r = await startEndUndo(10, 12);
  ok('control: under-18, ended at 10 h and undone at 12 h, runs again', r.undone !== false && !!running(), `undo ${String(r.undone)} | ${JSON.stringify(db.fasts)}`);

  // Control: adults keep the exact Undo past 16 h (documented: a past-goal adult fast is recorded running).
  env.profile = { age: 30, sex: 'male' };
  r = await startEndUndo(14.5, 17.5);
  ok('control: adult, undone at 17.5 h, runs again', r.undone !== false && !!running(), `undo ${String(r.undone)} | ${JSON.stringify(db.fasts)}`);

  offset = 0;
  console.log(`${pass}/${pass + fail} passed`);
  process.exit(fail ? 1 : 0);
})();
