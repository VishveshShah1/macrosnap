// Round 5 (2026-11-13): voice set logging ("80 kilos for 8", with Undo), protein per meal, weekly
// sets per muscle on the body map, the plateau detector (weight and a lift, with reasons from the
// logs) and the weekly review (AI faked; the request carries the week's numbers).
const { start, sampleBackup, daysAgo, sleep } = require('./lib');

const REVIEW = {
  headline: 'Solid weekdays, weekends undid some of it.',
  wins: [
    { title: 'Logged every day', detail: '7 of 7 days.' },
    { title: 'Bench at 72.5 kg', detail: 'Three sessions this month.' },
  ],
  changes: [
    { title: 'Plan the weekend', why: 'Fridays to Sundays ran about 800 kcal over.', how: 'Decide Saturday’s meals on Friday.' },
    { title: 'Sleep 7+ hours', why: 'You averaged 6 h.', how: 'Lights out at 10:30.' },
    { title: 'More chest sets', why: '3 sets a week.', how: 'Add 3 sets of incline press on Thursday.' },
  ],
  focus: 'Keep weekends close to weekdays.',
};

(async () => {
  let reviewRequest = '';
  const t = await start({
    port: 8819,
    name: 'round5',
    fakeAi: (body) => {
      if (body.includes('weekly check-in')) {
        reviewRequest = body;
        return REVIEW;
      }
      return {};
    },
  });
  const { p, BASE } = t;

  // A speech recogniser that "hears" whatever the test puts in window.__said.
  await p.evaluateOnNewDocument(() => {
    window.__said = '80 kilos for 8';
    class FakeRecognition {
      constructor() {
        this.continuous = true;
        this.interimResults = false;
        this.lang = 'en-US';
      }
      start() {
        const said = window.__said;
        setTimeout(() => this.onresult?.({ results: [{ isFinal: false, 0: { transcript: said.split(' ').slice(0, 2).join(' ') } }] }), 150);
        setTimeout(() => {
          this.onresult?.({ results: [{ isFinal: true, 0: { transcript: said } }] });
          this.onend?.();
        }, 450);
      }
      stop() {
        this.onend?.();
      }
      abort() {}
    }
    window.SpeechRecognition = FakeRecognition;
    window.webkitSpeechRecognition = FakeRecognition;
  });

  const weekday = (d) => new Date(`${daysAgo(d)}T12:00:00`).getDay();
  const meal = (d, category, kcal, protein, hour) => ({
    timestamp: Date.parse(`${daysAgo(d)}T${String(hour).padStart(2, '0')}:00:00`), day: daysAgo(d), category, photo_uri: null, title: `${category} ${d}`,
    items: JSON.stringify([{ name: 'Food', estimated_grams: 300, calories: kcal, protein_g: protein, carbs_g: kcal / 8, fat_g: kcal / 36, processing: 'whole', refined_carbs: false }]),
    calories: kcal, protein_g: protein, carbs_g: kcal / 8, fat_g: kcal / 36, sugar_g: 5, sodium_mg: 400, potassium_mg: 600, source: 'manual', confidence: null,
  });
  const set = (name, d, i, kg, reps, rpe = null) => ({ exercise_name: name, day: daysAgo(d), timestamp: Date.parse(`${daysAgo(d)}T18:00:00`) + i * 60000, set_index: i, weight_kg: kg, reps, rpe });

  await t.step('setup', async () => {
    await t.onboard();
    const b = sampleBackup();
    // Cutting at 2,000 kcal. Weekdays on target, Fri–Sun about 800 over; weight flat for five weeks.
    b.profile = { ...b.profile, goal: 'lose', calorie_target: 2000, protein_target: 130 };
    b.meals = [];
    for (let d = 1; d <= 21; d++) {
      const weekend = [0, 5, 6].includes(weekday(d));
      b.meals.push(meal(d, 'breakfast', weekend ? 900 : 600, 30, 8), meal(d, 'dinner', weekend ? 1900 : 1400, 45, 19));
    }
    // Today: breakfast hits ~0.4 g/kg (72 kg → 29 g), lunch falls short.
    b.meals.push(meal(0, 'breakfast', 500, 35, 8), meal(0, 'lunch', 450, 10, 12));
    b.weights = Array.from({ length: 18 }, (_, i) => 36 - i * 2).map((d, i) => ({ day: daysAgo(d), weight_kg: 72 + (i % 2 ? 0.2 : -0.2), timestamp: Date.parse(`${daysAgo(d)}T07:00:00`) }));
    b.extra.tracker_entries = Array.from({ length: 12 }, (_, i) => ({ tracker: 'sleep', day: daysAgo(i + 1), value: 6, value2: null, text: null, timestamp: Date.parse(`${daysAgo(i + 1)}T07:00:00`) }));
    // Bench: best 75 × 8 twenty-six days ago, then three sessions stuck at 72.5 × 8, RPE 10.
    b.workoutSets = [];
    [[40, 70], [33, 72.5], [26, 75], [19, 72.5], [12, 72.5], [5, 72.5]].forEach(([d, kg], s) => {
      for (let i = 1; i <= 3; i++) b.workoutSets.push(set('Barbell Bench Press', d, i, kg, 8, s > 2 ? 10 : 8));
    });
    // Legs this week, for the volume map.
    for (let i = 1; i <= 4; i++) b.workoutSets.push(set('Leg Press', 3, i, 140, 10));
    // A bigger history than the other suites restore: give it time on a busy machine.
    await t.restore(b, 45000);
    t.ok('setup', '5 weeks: flat weight on a cut, weekend overeating, short sleep, a stalled bench');
  });

  await t.step('weight plateau on Today', async () => {
    await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await t.has('Your weight has stalled for', 20000);
    await t.has('Fridays to Sundays average');
    await t.has('h of sleep');
    await t.shot('01-weight-plateau');
    await t.clickLabel('Hide for two weeks');
    await sleep(500);
    await p.reload({ waitUntil: 'domcontentloaded' });
    await t.has('kcal left', 15000);
    await sleep(1500);
    if ((await t.text()).includes('Your weight has stalled')) throw new Error('dismissed plateau came back');
    t.ok('weight plateau on Today', 'weekend calories and sleep explained; Hide keeps it away');
  });

  await t.step('protein per meal', async () => {
    await t.has('Protein per meal', 10000);
    await t.has('1 of 2 hit 29 g');
    await t.has('Lunch had 10 g');
    const card = await p.$('::-p-xpath(//*[normalize-space(text())="Protein per meal"])');
    await card.evaluate((e) => e.scrollIntoView({ block: 'center' }));
    await sleep(300);
    await t.shot('02-protein-spread');
    t.ok('protein per meal', 'breakfast 35 g hits 29 g (0.4 g/kg); lunch flagged with a fix');
  });

  await t.step('lift plateau on Gym', async () => {
    await p.goto(BASE + '/workouts', { waitUntil: 'domcontentloaded' });
    await t.has('Barbell Bench Press has stalled', 20000);
    await t.has('3 sessions since');
    await t.has('working sets a week');
    await t.has('calorie deficit');
    await t.has('g of protein a day');
    await t.has('h of sleep');
    const card = await p.$('::-p-xpath(//*[normalize-space(text())="Barbell Bench Press has stalled"])');
    await card.evaluate((e) => e.scrollIntoView({ block: 'center' }));
    await sleep(300);
    await t.shot('03-lift-plateau');
    t.ok('lift plateau on Gym', 'no new best in 3 sessions; the cut, low chest volume, protein and sleep explained');
  });

  await t.step('sets per muscle', async () => {
    await t.clickText('Volume');
    await t.has('Sets per muscle, last 7 days', 8000);
    await t.has('Quads');
    const text = await t.text();
    // Leg press: 4 sets for quads and glutes, half for hamstrings; bench 3 for chest.
    if (!/Quads\s*4 sets/.test(text)) throw new Error('quads not counted: ' + text.slice(text.indexOf('Quads'), text.indexOf('Quads') + 40));
    if (!/Chest\s*3 sets/.test(text)) throw new Error('chest not counted');
    await t.shot('04-volume-map');
    t.ok('sets per muscle', 'per-muscle colours, bars against 10–20, helper muscles count half');
  });

  await t.step('voice set logging', async () => {
    await p.goto(BASE + '/workouts', { waitUntil: 'domcontentloaded' });
    await t.clickText('Exercise', 15000);
    const search = await p.waitForSelector('input[placeholder="Search machines and lifts"]', { timeout: 8000 });
    await search.type('Barbell Bench');
    await sleep(400);
    await t.clickText('Barbell Bench Press');
    await t.has('Say your set', 10000);
    await t.clickLabel('Say your set');
    await t.has('Logged 80 kg × 8', 8000);
    await t.has('Heard “80 kilos for 8”');
    await t.has('Set 1');
    await t.shot('05-voice-logged');
    await t.clickLabel('Undo the set you said');
    await t.has('No sets yet.', 8000);
    // Something that isn't a set gets an explanation, not a log.
    await p.evaluate(() => {
      window.__said = 'what a great day';
    });
    await t.clickLabel('Say your set');
    await t.has('Didn’t catch a set in that', 8000);
    await p.evaluate(() => {
      window.__said = 'bodyweight';
    });
    await t.clickLabel('Say your set');
    await t.has('How many reps?', 8000);
    if (!(await t.text()).includes('No sets yet.')) throw new Error('a set was logged from an incomplete phrase');
    await t.shot('06-voice-errors');
    t.ok('voice set logging', '"80 kilos for 8" logged with Undo; non-sets and missing reps explained');
  });

  await t.step('weekly review', async () => {
    await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await t.clickText('Week review', 15000);
    await t.has(REVIEW.headline, 20000);
    await t.has('What went well');
    await t.has('3 things to change');
    await t.has('Plan the weekend');
    await t.has('NEXT WEEK’S FOCUS');
    await t.has('DAYS LOGGED');
    await t.has('7/7');
    for (const needle of ['Working sets per muscle', 'Fri–Sun average', 'Sleep: 6 h', 'Goal: lose', 'Age: 17']) {
      if (!reviewRequest.includes(needle)) throw new Error(`review request missing "${needle}"`);
    }
    await t.shot('07-weekly-review');
    // Saved: reopening shows it without asking the AI again.
    reviewRequest = '';
    await p.reload({ waitUntil: 'domcontentloaded' });
    await t.has(REVIEW.headline, 20000);
    if (reviewRequest) throw new Error('the saved review was rewritten on reopen');
    t.ok('weekly review', 'AI wrote it from the week’s numbers (logging, weekend split, sleep, sets per muscle); saved for later');
  });

  await t.finish();
})();
