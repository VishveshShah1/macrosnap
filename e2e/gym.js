// Gym tab: last-workout split card and the workout calendar.
const { start, sampleBackup, daysAgo, sleep } = require('./lib');

(async () => {
  const t = await start({ port: 8814, name: 'gym' });
  const { p, BASE } = t;
  const set = (name, d, i, kg, reps) => ({ exercise_name: name, day: daysAgo(d), timestamp: Date.parse(`${daysAgo(d)}T18:00:00`) + i * 60000, set_index: i, weight_kg: kg, reps });
  // The calendar opens on this month and counts only its days. In the first four days of a month the workouts below
  // would straddle two months (on 2026-12-01 the check waited for "3 workout days" on an empty December), so there
  // every day moves back into last month and the calendar step goes back one month.
  const dom = Number(daysAgo(0).slice(8, 10));
  const base = dom <= 4 ? dom : 0;

  await t.step('setup', async () => {
    await t.onboard();
    const b = sampleBackup();
    // A pull day 4 days ago, a push day 2 days ago, cardio only yesterday (each `base` days earlier near a month's start).
    b.workoutSets = [set('Lat Pulldown', base + 4, 1, 50, 10), set('Seated Cable Row', base + 4, 1, 45, 10), set('Chest Press Machine', base + 2, 1, 60, 8), set('Chest Press Machine', base + 2, 2, 65, 6)];
    b.cardio = [{ exercise_name: 'Treadmill', day: daysAgo(base + 1), timestamp: Date.parse(`${daysAgo(base + 1)}T07:00:00`), minutes: 30, distance_km: 4, calories: 300 }];
    await t.restore(b);
    t.ok('setup', 'pull day, push day, cardio day restored');
  });

  await t.step('last workout split', async () => {
    await p.goto(BASE + '/workouts', { waitUntil: 'domcontentloaded' });
    await t.has('LAST WORKOUT', 15000);
    await t.has('Push');
    await t.has('Chest Press Machine');
    await t.has('best 65 kg × 6');
    await t.shot('01-last-workout');
    await t.clickText('Open');
    await t.has('PREVIOUS WORKOUT', 10000);
    await t.has('Pull'); // the one before the push day
    t.ok('last workout split', 'Push (2 days ago, best 65×6); opening it shows the Pull day before');
  });

  await t.step('calendar', async () => {
    await p.goto(BASE + '/workouts', { waitUntil: 'domcontentloaded' });
    await t.clickLabel('Open calendar', 15000);
    if (base) {
      await t.clickLabel('Previous month');
      await sleep(300);
    }
    await t.has('Lifting');
    await t.has('3 workout days', 10000);
    await t.shot('02-calendar');
    // Colours: lifting days use the accent, cardio-only days blue, rest days none.
    const colours = await p.evaluate((days) => {
      const bg = (k) => {
        const el = document.querySelector(`[aria-label^="${k}"] > div`);
        return el ? getComputedStyle(el).backgroundColor : 'missing';
      };
      return days.map(bg);
    }, [daysAgo(base + 2), daysAgo(base + 1), daysAgo(base + 3)]);
    const [lift, cardio, rest] = colours;
    if (lift === rest || cardio === rest || lift === cardio) throw new Error(`colours not distinct: ${colours.join(' | ')}`);
    if (!/rgba\(0, 0, 0, 0\)|transparent/.test(rest)) throw new Error(`rest day is coloured: ${rest}`);
    await t.clickLabel(`${daysAgo(base + 4)} workout`);
    await sleep(500);
    await t.has('Lat Pulldown', 10000);
    await t.has('Back to today');
    t.ok('calendar', `lifting ${lift}, cardio ${cardio}, rest plain; tapping a day opens it`);
  });

  await t.finish();
})();
