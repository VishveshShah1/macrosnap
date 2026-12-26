// Core flows: Today, menu logging, photo scan (fake AI), portion rescale, past-day logging,
// restore, trackers, fasting, gym sets, reports, backup export.
const path = require('path');
const fs = require('fs');
const { start, sampleBackup, daysAgo, sleep } = require('./lib');

const SCAN = {
  dish_name: 'Grilled chicken and rice',
  confidence: 0.8,
  notes: 'test',
  items: [
    { name: 'Grilled chicken breast', estimated_grams: 150, calories: 248, protein_g: 46, carbs_g: 0, fat_g: 5.4, sugar_g: 0, sodium_mg: 110, potassium_mg: 380, processing: 'whole', refined_carbs: false, usda_query: 'Chicken, broilers or fryers, breast, meat only, cooked, roasted' },
    { name: 'White rice', estimated_grams: 180, calories: 234, protein_g: 4.9, carbs_g: 51, fat_g: 0.5, sugar_g: 0, sodium_mg: 2, potassium_mg: 63, processing: 'processed', refined_carbs: true, usda_query: 'Rice, white, long-grain, regular, enriched, cooked' },
  ],
};

(async () => {
  const t = await start({ port: 8811, name: 'core', fakeAi: () => SCAN });
  const { p, BASE } = t;

  // A renderer crash right after a page load (seen 9 times in 20 Mac runs with another suite running at once) is
  // handled by lib.js: every p.goto reloads a crashed tab, at most twice, and lists it under PROBLEMS.

  await t.step('onboarding + Today', async () => {
    await t.onboard();
    for (const s of ['Remaining', 'kcal left', 'Protein', 'Carbs', 'Fat']) await t.has(s);
    await t.shot('01-today');
    t.ok('onboarding + Today', 'ring, remaining, macro tiles');
  });

  await t.step('menu logging', async () => {
    await p.goto(BASE + '/search?mode=menus', { waitUntil: 'domcontentloaded' });
    await t.clickText("McDonald's", 15000);
    await t.clickText('Hash Brown');
    await t.clickText('Add to log');
    await t.clickText('Save to log', 10000);
    await t.has('kcal left', 10000);
    await t.has('Hash Brown', 10000);
    t.ok('menu logging', 'McDonald\'s Hash Brown on Today');
  });

  await t.step('photo scan', async () => {
    // A stand-in "photo": any JPEG works, the AI response is faked.
    const img = path.join(t.out, 'food.jpg');
    await p.screenshot({ path: img, type: 'jpeg', quality: 60 });
    await p.goto(BASE + '/scan', { waitUntil: 'domcontentloaded' });
    await t.has('Tap the shutter', 15000);
    const shutter = await p.waitForSelector('::-p-xpath(//*[contains(text(),"Tap the shutter")]/ancestor::div[1]/following::div[@tabindex][1])').catch(() => null);
    void shutter;
    // The shutter is the largest round button in the controls row.
    const [chooser] = await Promise.all([
      p.waitForFileChooser({ timeout: 8000 }),
      p.evaluate(() => {
        const btns = [...document.querySelectorAll('[tabindex="0"]')].filter((b) => {
          const r = b.getBoundingClientRect();
          return Math.abs(r.width - 76) < 3 && Math.abs(r.height - 76) < 3;
        });
        btns[0]?.click();
      }),
    ]);
    await chooser.accept([img]);
    // Item names sit in editable inputs, so check text the card renders as text.
    await t.has('80% confidence', 20000);
    await t.has('482', 5000);
    await t.shot('02-review');
    await t.clickText('Save to log');
    await t.has('Grilled chicken and rice', 10000);
    t.ok('photo scan', 'shutter → system picker → fake AI → review → logged');
  });

  await t.step('portion rescale', async () => {
    await t.clickText('Grilled chicken and rice');
    await t.has('Editing a saved entry', 10000);
    const grams = await p.$$('input[inputmode="numeric"], input[type="number"]');
    let input = null;
    for (const g of grams) if ((await g.evaluate((e) => e.value)) === '150') input = g;
    if (!input) throw new Error('grams box with 150 not found');
    // The box selects its text just after focus (selectTextOnFocus); a key typed before that
    // lands gets replaced, so give it a moment and select again before typing.
    await input.click({ clickCount: 3 });
    await sleep(400);
    await input.click({ clickCount: 3 });
    await input.type('300');
    await t.has('496 kcal', 20000);
    await t.clickText('Save changes');
    await t.has('kcal left', 10000);
    t.ok('portion rescale', '150 g → 300 g doubled 248 → 496 kcal');
  });

  // "Pav bhaji" is a plate: the card lists the bhaji, the pav and the butter, whichever way it was added.
  await t.step('Indian plate', async () => {
    const PARTS = ['Bhaji (for pav bhaji)', 'Pav', 'Butter on top'];
    const listed = () => p.evaluate(() => [...document.querySelectorAll('input')].map((i) => i.value).join('|'));
    const check = async (how, kcal) => {
      await t.has('Save to log', 10000);
      const names = (await listed()).split('|');
      if (!PARTS.every((n) => names.includes(n))) throw new Error(`${how}: ${names.join(', ')}`);
      if (!kcal.test(await t.text())) throw new Error(`${how}: the total isn't ${kcal}`);
    };
    await p.goto(BASE + '/search?mode=menus', { waitUntil: 'domcontentloaded' });
    const box = await p.waitForSelector('input[placeholder^="Search menus and recipes"]', { timeout: 15000 });
    await box.type('pav bhaji');
    await t.clickText('Pav bhaji');
    await t.shot('03-plate-portion');
    await t.clickText('Add to log');
    await check('menus', /\b53\d\b/);
    await t.shot('04-plate-card');
    await p.goto(BASE + '/search?mode=describe', { waitUntil: 'domcontentloaded' });
    const say = await p.waitForSelector('textarea', { timeout: 15000 });
    await say.type('pav bhaji with 3 pav');
    await t.clickText('Log this');
    await check('describe', /\b66\d\b/);
    t.ok('Indian plate', 'pav bhaji from Menus: bhaji, 2 pav and butter, about 530 kcal; "with 3 pav" described: 3 pav, not 5');
  });

  await t.step('log to yesterday + copy', async () => {
    await p.goto(BASE + `/search?day=${daysAgo(1)}&mode=menus`, { waitUntil: 'domcontentloaded' });
    await t.has('not today', 8000);
    await t.clickText("McDonald's");
    await t.clickText('Big Mac');
    await t.clickText('Add to log');
    await t.clickText('Save to log', 10000);
    await t.has('kcal left', 15000); // saving returns to Today
    await p.goto(BASE + '/search?mode=recent', { waitUntil: 'domcontentloaded' });
    await t.clickText("Copy all of yesterday's meals", 10000);
    await t.has('Copied 1 meal', 8000);
    await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await t.has('Big Mac', 10000);
    t.ok('log to yesterday + copy', 'Big Mac logged on yesterday, copied to today');
  });

  await t.step('gym set (rulers)', async () => {
    await p.goto(BASE + '/log-exercise?id=1', { waitUntil: 'domcontentloaded' });
    await t.has('REPS', 10000);
    await new Promise((r) => setTimeout(r, 800));
    // Drag each ruler by scrolling it: 24 ticks of 2.5 kg = 60 kg, 8 ticks = 8 reps.
    const drag = (label, ticks) =>
      p.evaluate(
        (l, n) => {
          const wrap = document.querySelector(`[aria-label="${l}"]`);
          const sc = [...wrap.querySelectorAll('div')].find((d) => d.scrollWidth > d.clientWidth + 50);
          sc.scrollLeft = n * 14;
          sc.dispatchEvent(new Event('scroll'));
        },
        label,
        ticks,
      );
    await drag('Weight', 24);
    await drag('Reps', 8);
    await new Promise((r) => setTimeout(r, 500));
    const vals = await p.evaluate(() => [document.querySelector('[aria-label="Weight value"]').value, document.querySelector('[aria-label="Reps value"]').value]);
    if (vals[0] !== '60' || vals[1] !== '8') throw new Error(`rulers gave ${vals.join(' / ')}`);
    await t.shot('03-gym-rulers');
    await t.clickText('Add set');
    await t.has('60 kg × 8 reps', 8000);
    t.ok('gym set (rulers)', 'dragged to 60 kg × 8, set logged');
  });

  await t.step('fasting', async () => {
    await p.goto(BASE + '/fasting', { waitUntil: 'domcontentloaded' });
    await t.has('Protocol', 10000);
    await t.clickText('14:10');
    await t.clickText('Start a 14:10 fast now');
    await t.has('End fast now', 8000);
    await t.clickText('End fast now');
    await t.has('/ 14 h', 8000);
    t.ok('fasting', 'started and ended into history');
  });

  await t.step('restore backup', async () => {
    await t.restore(sampleBackup());
    await p.goto(BASE + '/trackers', { waitUntil: 'domcontentloaded' });
    await t.has('80.5 cm', 10000);
    await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await t.has('Porridge today', 10000);
    t.ok('restore backup', 'meals, trackers back');
  });

  await t.step('tracker entry', async () => {
    await p.goto(BASE + '/tracker?id=waist', { waitUntil: 'domcontentloaded' });
    await t.has('Log today', 10000);
    const el = await p.waitForSelector('input[placeholder="cm"]');
    await el.type('79');
    await t.clickText('Save');
    await t.has('79 cm', 8000);
    t.ok('tracker entry', 'waist 79 cm saved');
  });

  await t.step('reports + trends + nutrients', async () => {
    await p.goto(BASE + '/report', { waitUntil: 'domcontentloaded' });
    await t.has('Averages per logged day', 15000);
    await p.goto(BASE + '/trends', { waitUntil: 'domcontentloaded' });
    await t.has('Calories per day', 15000);
    await p.goto(BASE + '/nutrients', { waitUntil: 'domcontentloaded' });
    await t.has('Data quality', 15000).catch(() => t.has('quality', 5000));
    t.ok('reports + trends + nutrients', 'all render');
  });

  await t.step('backup export', async () => {
    await p.goto(BASE + '/settings', { waitUntil: 'domcontentloaded' });
    await t.clickText('Export a backup', 10000);
    await t.has('Save backup file', 10000);
    t.ok('backup export', 'backup prepared');
  });

  await t.finish();
})();
