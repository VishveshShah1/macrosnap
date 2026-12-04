// Round 4 (2026-11-13): timed holds, bodyweight and assisted sets (incl. backfilling an old backup),
// exercise how-to, the rest timer surviving navigation, "fix this" on a scan, supplements (label scan,
// typed in, upper limits, Today + Vitamins), voice typing (Web Speech API faked), Wendy's Canada,
// and the Log water / Start workout shortcuts.
const path = require('path');
const { start, sampleBackup, daysAgo, sleep } = require('./lib');

const egg = (grams) => ({
  name: 'Scrambled egg', estimated_grams: grams, calories: Math.round(grams * 1.49), protein_g: grams / 10, carbs_g: grams * 0.016, fat_g: grams * 0.11,
  sugar_g: grams * 0.014, sodium_mg: grams * 1.45, potassium_mg: grams * 1.32, processing: 'whole', refined_carbs: false, usda_query: 'Egg, whole, cooked, scrambled',
});
const TOAST = { name: 'Toast', estimated_grams: 30, calories: 80, protein_g: 3, carbs_g: 15, fat_g: 1, sugar_g: 1.5, sodium_mg: 150, potassium_mg: 40, processing: 'processed', refined_carbs: true, usda_query: 'Bread, white, commercially prepared, toasted' };
const ORIGINAL = { dish_name: 'Three eggs on toast', confidence: 0.7, notes: 'test', items: [egg(150), TOAST] };
const FIXED = { dish_name: 'Two eggs on toast', confidence: 0.85, notes: 'Changed 3 eggs to 2.', items: [egg(100), TOAST] };
const SUPP = {
  readable: true, product_name: 'Vitamin D3 1000 IU', serving_description: '1 softgel', calories: -1, sugar_g: -1, folic_acid_mcg: -1, vitamin_a_preformed_mcg: -1,
  nutrients: [{ nutrient: 'vitamin_d_ug', amount: 1000, unit: 'IU', form: 'cholecalciferol' }], notes: '',
};

(async () => {
  const t = await start({
    // Not 8816: onboarding.js uses it too, and when suites run side by side the one that finishes
    // first kills the server the other is still using.
    port: 8824,
    name: 'round4',
    fakeAi: (body) => (body.includes('supplement label') ? SUPP : body.includes("The person's correction") ? FIXED : ORIGINAL),
  });
  const { p, BASE } = t;

  // A browser speech recogniser that "hears" a fixed sentence: interim words first, then the final text.
  await p.evaluateOnNewDocument(() => {
    class FakeRecognition {
      constructor() {
        this.continuous = false;
        this.interimResults = false;
        this.lang = 'en-US';
      }
      start() {
        setTimeout(() => this.onresult?.({ results: [{ isFinal: false, 0: { transcript: 'how much protein' } }] }), 150);
        setTimeout(() => {
          this.onresult?.({ results: [{ isFinal: true, 0: { transcript: 'how much protein did I eat today' } }] });
          this.onend?.();
        }, 400);
      }
      stop() {
        this.onend?.();
      }
      abort() {}
    }
    // Chrome now has an unprefixed SpeechRecognition too; replace both.
    window.SpeechRecognition = FakeRecognition;
    window.webkitSpeechRecognition = FakeRecognition;
  });

  const set = (name, d, i, kg, reps) => ({ exercise_name: name, day: daysAgo(d), timestamp: Date.parse(`${daysAgo(d)}T18:00:00`) + i * 60000, set_index: i, weight_kg: kg, reps });
  // Number boxes select their text just after focus (selectTextOnFocus), which can swallow the first
  // keystroke; check what actually landed and retry.
  const typeInto = async (selector, value) => {
    for (let attempt = 0; attempt < 3; attempt++) {
      const el = await p.waitForSelector(selector, { timeout: 10000 });
      await el.click({ clickCount: 3 });
      await sleep(350);
      await el.click({ clickCount: 3 });
      await el.type(value);
      await sleep(150);
      if ((await el.evaluate((e) => e.value)) === value) return;
    }
    throw new Error(`could not type ${value} into ${selector}`);
  };
  // Resolves once the element's box has stopped moving (the picker slides up), or after 3 s.
  const settled = (el) =>
    el.evaluate(
      (node) =>
        new Promise((resolve) => {
          const end = Date.now() + 3000;
          let last = '';
          let same = 0;
          const tick = () => {
            const r = node.getBoundingClientRect();
            const box = [r.x, r.y, r.width, r.height].map(Math.round).join();
            same = box === last ? same + 1 : 0;
            last = box;
            if (same >= 3 || Date.now() > end) resolve();
            else requestAnimationFrame(tick);
          };
          tick();
        }),
    );
  const pathname = () => p.evaluate(() => location.pathname);
  // Taps until the app reaches `to`: a tap that lands mid-render is lost, so check and tap again.
  const tapUntil = async (selector, to, what) => {
    await p.waitForSelector(selector, { timeout: 8000 });
    for (let i = 0; i < 3 && (await pathname()) !== to; i++) {
      const el = await p.$(selector);
      if (el) {
        await settled(el);
        await el.click().catch(() => undefined); // detached = the previous tap went through
      }
      await p.waitForFunction((x) => location.pathname === x, { timeout: 3000 }, to).catch(() => undefined);
    }
    if ((await pathname()) !== to) throw new Error(`${what} did not open ${to}`);
  };
  // The Gym screen under the picker lists exercises too (today's sets, the last workout) and comes
  // first in the page, so a plain text match can pick a row hidden under the picker; the click then
  // lands on empty picker space (seen on the Mac). Pick the row inside the picker dialog.
  const pickExercise = async (name) => {
    await t.clickText('Exercise', 15000);
    const search = await p.waitForSelector('input[placeholder="Search machines and lifts"]', { timeout: 8000 });
    // The picker keeps its last search when reopened in-app; replace it rather than append.
    await search.evaluate((e) => {
      e.focus();
      e.select();
    });
    await search.type(name);
    await sleep(400);
    await tapUntil(`::-p-xpath(//*[@aria-modal="true"]//*[normalize-space(text())=${JSON.stringify(name)}])`, '/log-exercise', `picking ${name}`);
  };
  const openExercise = async (name) => {
    await p.goto(BASE + '/workouts', { waitUntil: 'domcontentloaded' });
    await pickExercise(name);
    await t.has('Last time', 1500).catch(() => undefined);
  };

  await t.step('setup + backfill', async () => {
    await t.onboard();
    const b = sampleBackup();
    // An old-format backup: bodyweight sets stored only the added weight, assisted ones the assist.
    b.workoutSets = [set('Pull-Up', 3, 1, 0, 8), set('Pull-Up', 3, 2, 10, 5), set('Assisted Pull-Up Machine', 2, 1, 30, 10)];
    await t.restore(b);
    await p.goto(BASE + '/prs', { waitUntil: 'domcontentloaded' });
    await t.has('Pull-Up', 15000);
    await t.has('BW + 10 kg');
    await t.has('Assist 30 kg');
    await t.shot('01-pr-board');
    t.ok('setup + backfill', 'old bodyweight sets now include body weight: Pull-Up BW + 10 kg, Assist 30 kg');
  });

  await t.step('bodyweight set + how-to', async () => {
    await openExercise('Pull-Up');
    await t.has('ADDED WEIGHT', 10000);
    await t.has('BW + 10 kg × 5 reps'); // last time
    await t.has('How to do it');
    await t.clickLabel('How to do it');
    await t.has('KEY CUE', 5000);
    await t.has('Works Lats & upper back');
    await t.shot('02-pullup-guide');
    await typeInto('[aria-label="Weight value"]', '0');
    await typeInto('[aria-label="Reps value"]', '9');
    await t.clickText('Add set');
    await t.has('BW × 9 reps', 8000);
    t.ok('bodyweight set + how-to', 'guide opens with steps and key cue; BW × 9 logged');
  });

  await t.step('rest timer survives leaving', async () => {
    // Logging the set above started the rest timer; leave and come back mid-rest. In-app (Done, then
    // the picker), as you would: the web build keeps the rest in memory, so after a page load the
    // card is idle and the check below only matched the slider's "1:30" label.
    await tapUntil('::-p-xpath(//*[normalize-space(text())="Done"])', '/workouts', 'Done');
    await sleep(1500);
    await pickExercise('Pull-Up');
    await t.has('Rest timer', 8000);
    // Running, the countdown follows the title; idle, the 2:00 start button does.
    await p.waitForFunction(() => /Rest timer\s+1:[0-5]\d/.test(document.body.innerText), { timeout: 5000 }).catch(async () => {
      const card = await p.evaluate(() => document.body.innerText.match(/Rest timer[^]{0,30}/)?.[0]);
      throw new Error(`rest countdown not resumed: ${JSON.stringify(card)}`);
    });
    const running = await p.evaluate(() => /\b1:[0-5]\d\b/.test(document.body.innerText));
    if (!running) throw new Error('rest countdown not resumed');
    t.ok('rest timer survives leaving', 'countdown picked up again after navigating away');
  });

  await t.step('assisted set', async () => {
    await openExercise('Assisted Pull-Up Machine');
    await t.has('ASSIST', 10000);
    await typeInto('[aria-label="Weight value"]', '25');
    await typeInto('[aria-label="Reps value"]', '10');
    await t.clickText('Add set');
    await t.has('Assist 25 kg × 10 reps', 8000);
    t.ok('assisted set', 'Assist 25 kg × 10 logged');
  });

  await t.step('timed hold', async () => {
    await openExercise('Plank');
    await t.has('TIME HELD', 10000);
    await t.clickText('Time my hold');
    await sleep(1300);
    await t.clickLabel('Stop timing the hold');
    const timed = await p.$eval('[aria-label="Seconds value"]', (e) => Number(e.value));
    if (!(timed >= 1)) throw new Error(`stopwatch gave ${timed}`);
    await typeInto('[aria-label="Seconds value"]', '45');
    await t.clickText('Add hold');
    await t.has('45 s', 8000);
    await t.has('longest hold', 8000);
    await t.shot('03-plank');
    t.ok('timed hold', `stopwatch filled ${timed} s; 45 s hold logged as the record`);
  });

  await t.step('fix this', async () => {
    const img = path.join(t.out, 'food.jpg');
    await p.screenshot({ path: img, type: 'jpeg', quality: 60 });
    await p.goto(BASE + '/scan', { waitUntil: 'domcontentloaded' });
    await t.has('Tap the shutter', 15000);
    const [chooser] = await Promise.all([
      p.waitForFileChooser({ timeout: 8000 }),
      p.evaluate(() => {
        const btn = [...document.querySelectorAll('[tabindex="0"]')].find((b) => {
          const r = b.getBoundingClientRect();
          return Math.abs(r.width - 76) < 3 && Math.abs(r.height - 76) < 3;
        });
        btn?.click();
      }),
    ]);
    await chooser.accept([img]);
    await t.has('SOMETHING WRONG? TELL THE AI', 20000);
    await t.has('304'); // 224 + 80 kcal
    await typeInto('[aria-label="Correction for the AI"]', 'it was 2 eggs, not 3');
    await t.clickText('Fix it');
    await t.has('Updated with your correction', 20000);
    await t.has('229'); // 149 + 80 kcal
    await t.shot('04-fixed');
    t.ok('fix this', 'correction re-estimated the meal: 304 → 229 kcal');
  });

  await t.step('voice typing (coach)', async () => {
    await p.goto(BASE + '/coach', { waitUntil: 'domcontentloaded' });
    await t.has('Ask your coach', 15000);
    await t.clickLabel('Voice typing');
    await p.waitForFunction(
      () => document.querySelector('textarea[placeholder="Ask anything about your eating or training"]')?.value === 'How much protein did I eat today',
      { timeout: 5000 },
    );
    await t.shot('05-voice');
    t.ok('voice typing (coach)', 'speech typed into the chat box: "How much protein did I eat today"');
  });

  await t.step('supplement label scan', async () => {
    const img = path.join(t.out, 'food.jpg');
    await p.goto(BASE + '/supplements', { waitUntil: 'domcontentloaded' });
    await t.has('Your supplements', 15000);
    const btn = await p.waitForSelector('::-p-xpath(//*[normalize-space(text())="Scan a label"])');
    const [chooser] = await Promise.all([p.waitForFileChooser({ timeout: 8000 }), btn.click()]);
    await chooser.accept([img]);
    await t.has('READ FROM THE LABEL', 20000);
    await t.has('25 µg'); // 1000 IU of vitamin D
    await t.clickText('Save supplement');
    await t.has('Saved Vitamin D3 1000 IU', 8000);
    await t.clickLabel('Took Vitamin D3 1000 IU');
    await t.has('Logged Vitamin D3 1000 IU', 8000);
    t.ok('supplement label scan', '1000 IU read as 25 µg vitamin D, saved and logged');
  });

  await t.step('supplement typed + upper limit', async () => {
    await p.goto(BASE + '/supplements', { waitUntil: 'domcontentloaded' });
    await t.clickText('Type it in', 15000);
    await typeInto('input[placeholder="e.g. Vitamin D3"]', 'Magnesium citrate');
    await typeInto('[aria-label="Magnesium amount"]', '500');
    await t.clickText('Save supplement');
    await t.clickLabel('Took Magnesium citrate', 8000);
    await t.has('over the 350 mg upper limit', 8000);
    await t.shot('06-supplements');
    await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await t.has('Supplements', 15000);
    await t.has('Magnesium citrate');
    await p.goto(BASE + '/nutrients', { waitUntil: 'domcontentloaded' });
    await t.has('2 logged', 15000);
    t.ok('supplement typed + upper limit', '500 mg magnesium flags the 350 mg supplement limit; shows on Today and Vitamins');
  });

  await t.step("Wendy's Canada", async () => {
    await p.goto(BASE + '/search?mode=menus', { waitUntil: 'domcontentloaded' });
    await t.clickText("Wendy's", 15000);
    await t.clickText('Dave’s Double');
    await t.clickText('Add to log');
    await t.clickText('Save to log', 10000);
    await t.has('Dave’s Double', 10000);
    t.ok("Wendy's Canada", "Dave's Double (810 kcal, Canadian panel) logged");
  });

  await t.step('new chains from official PDFs', async () => {
    for (const [chain, item] of [['Pizza Hut', 'Pepperoni, medium pan slice'], ["Mary Brown's", 'Big Mary'], ['Booster Juice', 'Ripped Berry']]) {
      // Search every menu for the item, as you would; the chain shows under each result.
      await p.goto(BASE + '/search?mode=menus', { waitUntil: 'domcontentloaded' });
      await t.has('Everyday basics', 20000);
      const search = await p.waitForSelector('input[placeholder="Search every menu — e.g. junior chicken"]');
      await search.type(item);
      await t.has(chain, 8000);
      await t.clickText(item);
      await t.clickText('Add to log');
      await t.clickText('Save to log', 10000);
      await t.has('kcal left', 15000);
      await t.has(item, 10000);
    }
    t.ok('new chains from official PDFs', 'Pizza Hut slice, Big Mary and Ripped Berry logged');
  });

  await t.step('shortcuts: water + workout', async () => {
    await p.goto(BASE + '/?addWater=1', { waitUntil: 'domcontentloaded' });
    await t.has('kcal left', 20000);
    await t.has('Added a glass of water', 20000);
    await p.goto(BASE + '/session?start=1', { waitUntil: 'domcontentloaded' });
    await t.has('IN PROGRESS', 15000);
    t.ok('shortcuts: water + workout', 'deep links log a cup of water and start a workout');
  });

  await t.finish();
})();
