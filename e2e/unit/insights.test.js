const A = '../../src/lib/';
const { weightPlateau, liftPlateaus } = require(A + 'plateau.ts');
const { proteinSpread } = require(A + 'proteinSpread.ts');
const { tallyMuscleSets, volumeStatus } = require(A + 'muscleVolume.ts');
const { ruleReview, statsText, reviewWeek } = require(A + 'weeklyReview.ts');
const { addDays } = require(A + 'day.ts');

let fail = 0;
const check = (name, cond, extra) => {
  if (!cond) fail++;
  console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${extra ? ` — ${extra}` : ''}`);
};

const today = '2026-11-13'; // a Friday
const days = (n, f) => Array.from({ length: n }, (_, i) => f(addDays(today, -(n - 1 - i)), i));

/* ---------------- weight plateau: cutting, flat trend, weekend spikes, short sleep */
const base = {
  today,
  goal: 'lose',
  calorieTarget: 2000,
  bodyweightKg: 80,
  weights: days(35, (day, i) => ({ id: i, day, weightKg: 80 + (i % 3 === 0 ? 0.3 : -0.2), timestamp: 0 })).filter((_, i) => i % 2 === 0),
  intake: days(22, (day) => {
    const wd = new Date(day + 'T12:00').getDay();
    return { day, kcal: [0, 5, 6].includes(wd) ? 2700 : 1950, protein: 110 };
  }).slice(0, 21),
  sleep: days(14, (day) => ({ day, hours: 6.1 })),
  steps: days(28, (day, i) => ({ day, steps: i >= 21 ? 4000 : 8000 })),
  sets: [],
};
const wp = weightPlateau(base);
check('cut + flat trend is a plateau', !!wp, wp && `${wp.weeks} weeks, rate ${wp.rateKgPerWeek.toFixed(2)}`);
const ids = wp ? wp.reasons.map((r) => r.id) : [];
check('explains the weekend spike', ids.includes('weekend'), ids.join(','));
check('explains the step drop', ids.includes('steps'));
check('explains short sleep', ids.includes('sleep'));
if (wp) wp.reasons.forEach((r) => console.log('     · ' + r.text));

const losing = { ...base, weights: days(35, (day, i) => ({ id: i, day, weightKg: 82 - i * 0.07, timestamp: 0 })) };
check('steady loss is not a plateau', weightPlateau(losing) === null);
check('maintain goal never plateaus', weightPlateau({ ...base, goal: 'maintain' }) === null);
const fewWeighIns = { ...base, weights: base.weights.slice(-2) };
check('two weigh-ins are not enough', weightPlateau(fewWeighIns) === null);
const bulk = { ...base, goal: 'lean_bulk', intake: days(21, (day) => ({ day, kcal: 2600, protein: 150 })), calorieTarget: 3000 };
const bp = weightPlateau(bulk);
check('bulk + flat trend is a plateau', !!bp);
check('bulk under target is explained', bp && bp.reasons.some((r) => r.id === 'under'), bp && bp.reasons.map((r) => r.id).join(','));

/* ---------------- lift plateau */
const set = (exerciseId, name, group, day, weightKg, reps, rpe = null, kind = 'weight') => ({
  id: Math.floor(Math.random() * 1e9), exerciseId, name, group, kind, day, timestamp: 0, setIndex: 1, weightKg, reps,
  durationS: null, addedKg: null, bodyweightKg: null, setType: 'normal', rpe, superset: null,
});
const benchDays = [-40, -33, -26, -19, -12, -5].map((d) => addDays(today, d));
const sets = [];
benchDays.forEach((day, i) => {
  // Best on day -26 (82.5 x 8), then stuck at 80 x 8 RPE 10.
  const w = i < 2 ? 77.5 + i * 2.5 : i === 2 ? 82.5 : 80;
  for (let k = 0; k < 3; k++) sets.push(set(1, 'Barbell Bench Press', 'chest', day, w, 8, i > 2 ? 10 : 8));
});
// Squat: steady progress, never stalls.
[-35, -28, -21, -14, -7, -1].forEach((d, i) => sets.push(set(2, 'Back Squat', 'legs', addDays(today, d), 100 + i * 2.5, 5)));
const lp = liftPlateaus({ ...base, goal: 'maintain', sleep: [], steps: [], intake: days(21, (day) => ({ day, kcal: 2100, protein: 90 })), sets });
check('bench stalled for 3 sessions is caught', lp.length === 1 && lp[0].name === 'Barbell Bench Press', lp.map((l) => `${l.name} ${l.sessionsSince} sessions`).join('; '));
const lr = lp[0] ? lp[0].reasons.map((r) => r.id) : [];
check('low chest volume explained', lr.some((id) => id.startsWith('low-')), lr.join(','));
check('low protein explained', lr.includes('protein'));
check('max 3 reasons', lp[0] && lp[0].reasons.length <= 3);
if (lp[0]) lp[0].reasons.forEach((r) => console.log('     · ' + r.text));
const cutLift = liftPlateaus({ ...base, sets });
check('on a cut, the deficit is mentioned first', cutLift[0] && cutLift[0].reasons[0].id === 'cut');

/* ---------------- protein spread */
const meal = (category, protein) => ({ category, totals: { protein_g: protein } });
const ps = proteinSpread([meal('breakfast', 12), meal('lunch', 35), meal('dinner', 40), meal('dinner', 5)], 80);
check('target is 0.4 g/kg', ps.target === 32);
check('breakfast short, lunch and dinner hit', !ps.meals[0].hit && ps.meals[1].hit && ps.meals[2].hit && ps.hits === 2 && ps.logged === 3);
check('snacks not logged', ps.meals[3].logged === false);
check('within 10% counts', proteinSpread([meal('lunch', 29)], 80).meals[1].hit === true);

/* ---------------- muscle sets */
const ms = tallyMuscleSets([
  { name: 'Barbell Bench Press', muscle_group: 'chest', n: 10 },
  { name: 'Lat Pulldown', muscle_group: 'back', n: 8 },
  { name: 'My Weird Curl', muscle_group: 'arms', n: 4 },
]);
check('bench counts full for chest', ms.chest === 10, JSON.stringify(ms));
check('helpers get half (triceps from bench)', ms.triceps === 5);
check('custom curl counts for biceps', (ms.biceps ?? 0) >= 4);
check('status bands', volumeStatus(0) === 'none' && volumeStatus(3) === 'low' && volumeStatus(7) === 'under' && volumeStatus(12) === 'on' && volumeStatus(24) === 'over');

/* ---------------- weekly review rules */
check('Sunday reviews this week', JSON.stringify(reviewWeek('2026-11-15')) === JSON.stringify({ start: '2026-11-09', end: '2026-11-15' }));
check('Friday reviews last week', JSON.stringify(reviewWeek('2026-11-13')) === JSON.stringify({ start: '2026-11-02', end: '2026-11-08' }));
const stats = {
  start: '2026-11-09', end: '2026-11-15', goal: 'lose', age: 17, daysLogged: 4, completeDays: 4, avgKcal: 2400, calorieTarget: 2000,
  avgProtein: 90, proteinTarget: 140, daysOnCalories: 1, daysHitProtein: 0, weekendKcal: 2900, weekdayKcal: 2100,
  proteinMealsHit: 3, proteinMealsLogged: 10, trendStart: 80, trendEnd: 80.1, weighIns: 2, workouts: 3, workSets: 40, volumeKg: 9000,
  cardioMinutes: 30, prs: [{ name: 'Bench', timed: false, best: 82.5, before: 80 }], muscleSets: { chest: 12, lats: 4, quads: 2 }, sleepAvg: 6.2, stepsAvg: 5000, plateaus: [], previous: null,
};
const rv = ruleReview(stats, 'lb');
check('3 changes', rv.changes.length === 3, rv.changes.map((c) => c.title).join(' | '));
check('logging first when < 5 days', rv.changes[0].title === 'Log every day');
check('under-18 never told to eat less', !rv.changes.some((c) => /calories back/i.test(c.title)));
check('PR shown in lb', rv.wins.some((w) => /lb/.test(w.detail)), rv.wins.map((w) => w.title + ': ' + w.detail).join(' | '));
const adult = ruleReview({ ...stats, age: 30, daysLogged: 7 }, 'kg');
check('adult over target gets the calories change', adult.changes.some((c) => /calories back/i.test(c.title)), adult.changes.map((c) => c.title).join(' | '));
check('stats text mentions every main muscle', /Calves 0/.test(statsText(stats)));

console.log(fail ? `${fail} FAILED` : 'all passed');
process.exit(fail ? 1 : 0);
