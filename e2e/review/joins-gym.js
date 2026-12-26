// Shared by joins-3, joins-4 and joins-5 and the *-gym / gym undo checks (not a test itself): the voiceMode harness
// (e2e/voicemode/harness.js) plus the REAL src/lib/gymActions.ts, so the controller's join to the gym actions runs as
// shipped. db, personal and the widget are in-memory fakes; restAlert, workout and settings are the harness's misc
// fake, extended here with what gymActions uses. Require it after setting process.env.FAKE_OS.
const Module = require('module');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const LIB = path.join(ROOT, 'src', 'lib');

// session: a workout row a check sets by hand (joins-5); sessions: the rows startSession made. restSeconds: the saved
// default rest (settings). cardio: cardio_entries rows (addCardioEntry).
const store = { exercises: [], sets: [], nextId: 1000, session: null, sessions: [], rest: null, restSeconds: 120, cardio: [] };
const allSessions = () => [...(store.session ? [store.session] : []), ...store.sessions.filter((s) => s !== store.session)];

// As getWorkoutForDay: the day's sets by time (ORDER BY timestamp), grouped by exercise. Stable, so sets logged in the
// same millisecond keep the order they went in.
function groups(day) {
  const by = new Map();
  for (const s of store.sets.filter((x) => x.day === day).sort((a, b) => a.timestamp - b.timestamp)) {
    const exercise = store.exercises.find((e) => e.id === s.exerciseId);
    if (!by.has(exercise.id)) by.set(exercise.id, { exercise, sets: [] });
    by.get(exercise.id).sets.push(s);
  }
  return [...by.values()];
}

const db = {
  getExercises: async () => store.exercises,
  getWorkoutForDay: async (day) => groups(day),
  addWorkoutSet: async (exerciseId, weightKg, reps, day, extra = {}) => {
    const id = store.nextId++;
    store.sets.push({ id, exerciseId, day, timestamp: Date.now(), setIndex: 0, weightKg, reps, durationS: extra.durationS ?? null, addedKg: extra.addedKg ?? null, bodyweightKg: extra.bodyweightKg ?? null, setType: extra.setType ?? 'normal', rpe: extra.rpe ?? null, superset: extra.superset ?? null });
    return id;
  },
  deleteWorkoutSet: async (id) => {
    store.sets = store.sets.filter((s) => s.id !== id);
  },
  // A copy, as a fresh SELECT returns: an edit made since (a check changing store.sets) is what the caller then sees.
  getWorkoutSetById: async (id) => {
    const s = store.sets.find((x) => x.id === id);
    return s ? { ...s } : null;
  },
  // delete_set's Undo: the exact row back with its id; false when that id exists (INSERT … WHERE NOT EXISTS).
  restoreWorkoutSet: async (s) => {
    if (store.sets.some((x) => x.id === s.id)) return false;
    store.sets.push({ ...s });
    return true;
  },
  addCardioEntry: async (exerciseId, entry, day) => {
    const id = store.nextId++;
    store.cardio.push({ id, exerciseId, day, timestamp: Date.now(), minutes: entry.minutes, distanceKm: entry.distanceKm ?? 0, level: entry.level ?? 0, calories: entry.calories ?? 0, floors: entry.floors ?? 0, feet: entry.feet ?? 0 });
    return id;
  },
  // False when the row was already gone.
  deleteCardioEntry: async (id) => {
    const before = store.cardio.length;
    store.cardio = store.cardio.filter((c) => c.id !== id);
    return store.cardio.length < before;
  },
  getCardioForDay: async (day) => {
    const by = new Map();
    for (const c of store.cardio.filter((x) => x.day === day).sort((a, b) => a.timestamp - b.timestamp)) {
      const exercise = store.exercises.find((e) => e.id === c.exerciseId);
      if (!exercise) continue;
      if (!by.has(exercise.id)) by.set(exercise.id, { exercise, entries: [] });
      by.get(exercise.id).entries.push(c);
    }
    return [...by.values()];
  },
  getExercisePR: async () => null,
  currentBodyweightKg: async () => 70,
  getLastSessionFor: async () => null,
  getRoutineExercises: async () => [],
  getRoutines: async () => [],
  getRoutinesForDay: async () => [],
  getRecentExerciseIds: async () => [],
  weekdayOf: () => 1,
};
const personal = { getPersonal: async () => ({}), suggestSplit: () => ({ days: [] }) };
const widget = { updateWidget: async () => {}, updateGymWidget: async () => {} };

const virtual = (name, exports) => {
  const f = `/virtual-joins-review/${name}.js`;
  require.cache[f] = { id: f, filename: f, loaded: true, exports, children: [], paths: [] };
  return f;
};
const FAKES = { db: virtual('db', db), personal: virtual('personal', personal), widget: virtual('widget', widget) };
// Installed before the harness (which wraps it), so no src/lib module ever resolves the real db.ts.
const prev = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  const out = prev.call(this, request, parent, ...rest);
  if (out === path.join(LIB, 'db.ts')) return FAKES.db;
  if (out === path.join(LIB, 'personal.ts')) return FAKES.personal;
  if (out.startsWith(path.join(ROOT, 'src', 'widget', 'update'))) return FAKES.widget;
  return out;
};

const H = require('../voicemode/harness.js');
const M = require('../voicemode/fakes/misc.js');
const { dayKey } = require(path.join(LIB, 'day.ts'));
const findSession = (id) => allSessions().find((s) => s.id === id) ?? null;
const liveSession = () => allSessions().find((s) => s.endTs == null) ?? null;
Object.assign(M, {
  // restAlert: a rest is active until its end time.
  activeRest: () => (store.rest && store.rest.endsAt > Date.now() ? store.rest : null),
  scheduleRestAlert: async (endsAt, label) => {
    store.rest = { endsAt, label: label ?? null };
  },
  cancelRestAlert: async () => {
    store.rest = null;
  },
  // workout: as workout.ts, over store.session / store.sessions (one live session at a time).
  getActiveSession: async () => liveSession(),
  getSession: async (id) => findSession(id),
  startSession: async (name = null, planned = []) => {
    const now = Date.now();
    for (const s of allSessions()) if (s.endTs == null) s.endTs = now;
    const s = { id: store.nextId++, day: dayKey(), startTs: now, endTs: null, name, planned };
    store.sessions.push(s);
    return { ...s };
  },
  finishSession: async (id) => {
    const s = findSession(id);
    if (s) s.endTs = Date.now();
  },
  discardSession: async (id) => {
    store.sessions = store.sessions.filter((s) => s.id !== id);
    if (store.session && store.session.id === id) store.session = null;
  },
  // The raw workout_sessions row (snake_case, planned as JSON, notes), as SELECT * returns it.
  getSessionRow: async (id) => {
    const s = findSession(id);
    return s ? { id: s.id, day: s.day, start_ts: s.startTs, end_ts: s.endTs ?? null, name: s.name ?? null, planned: JSON.stringify(s.planned ?? []), notes: s.notes ?? null } : null;
  },
  // discard_workout's Undo: the row back with its id, live; false while any session is live or the id exists.
  restoreSession: async (r) => {
    if (liveSession() || findSession(r.id)) return false;
    store.sessions.push({ id: r.id, day: r.day, startTs: r.start_ts, endTs: null, name: r.name ?? null, planned: r.planned ? JSON.parse(r.planned) : [], notes: r.notes ?? null });
    return true;
  },
  reopenSession: async (id) => {
    const live = liveSession();
    if (live) return live.id === id;
    const s = findSession(id);
    if (!s) return false;
    s.endTs = null;
    return true;
  },
  sessionSummary: async (s) => {
    const end = s.endTs ?? Date.now();
    const sets = store.sets.filter((x) => x.day === s.day && x.timestamp >= s.startTs && x.timestamp <= end);
    const work = sets.filter((x) => x.setType !== 'warmup');
    return { minutes: Math.max(0, Math.round((end - s.startTs) / 60000)), exercises: [], workSets: work.length, warmups: sets.length - work.length, volumeKg: work.reduce((v, x) => v + x.weightKg * x.reps, 0), prs: 0, muscles: [] };
  },
  clampRestSeconds: (s) => Math.min(300, Math.max(90, Math.round(s))),
  REST_MIN_SECONDS: 90,
  // settings
  getWeightUnit: async () => 'kg',
  getRestSeconds: async () => store.restSeconds,
  setRestSeconds: async (s) => {
    store.restSeconds = Math.round(s);
  },
});

const G = require(path.join(LIB, 'gymActions.ts'));
const R = require(path.join(LIB, 'voiceRegistry.ts'));
const GYM = new Set(['start_workout', 'log_set', 'repeat_set', 'start_rest', 'stop_rest', 'rest_status', 'next_exercise', 'finish_workout', 'discard_workout', 'log_cardio', 'delete_set', 'set_rest_length', 'edit_routine', 'create_exercise', 'plan_workout']);
// The controller's executeAction, forwarding gym actions to the real gymActions as assistantActions.executeAction does.
H.W.execImpl = (action, env) => (GYM.has(action.type) ? G.executeGymAction(action, env) : { ok: false, say: 'Not here.' });

/** An ActionEnv for calling G.executeGymAction directly (no controller). */
const gymEnv = (over = {}) => ({ profile: { age: 30 }, targets: {}, unit: 'kg', getViewedDay: () => dayKey(), pathname: '/', refresh: async () => {}, setUnit: async () => {}, setDay: () => {}, ...over });

module.exports = { H, G, R, M, db, store, gymEnv, dayKey };
