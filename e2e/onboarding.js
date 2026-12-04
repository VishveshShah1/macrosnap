// The step-by-step onboarding: personal answers flow into the plan (split + meal ideas).
const { start, sleep } = require('./lib');

(async () => {
  const t = await start({ port: 8816, name: 'onboarding' });
  const { p } = t;
  await t.step('wizard with personal answers', async () => {
    await p.goto(t.BASE + '/', { waitUntil: 'domcontentloaded' });
    await t.has("What's your main goal?", 20000);
    await t.shot('01-goal');
    await t.clickText('Build muscle (lean bulk)');
    await t.clickText('Continue');
    const type = async (ph, v) => { const el = await p.waitForSelector(`input[placeholder="${ph}"]`); await el.click({ clickCount: 3 }); await el.type(v); };
    await type('30', '17');
    await t.clickText('Continue');
    await type('175', '178');
    await type('70', '72');
    await t.clickText('Continue');
    await t.clickText('Moderate');
    await t.clickText('Continue');
    await t.clickText('Aesthetic / V-taper');
    await t.shot('05-physique');
    await t.clickText('Continue');
    for (const m of ['Shoulders', 'Chest', 'Biceps', 'Back']) await t.clickText(m);
    await sleep(300);
    await t.shot('06-focus');
    await t.clickText('Continue');
    await t.clickText('4');
    await t.clickText('Continue');
    await t.clickText('Halal');
    await t.clickText('Lactose-free');
    await t.shot('08-diet');
    await t.clickText('Continue');
    await t.clickText('Air fryer');
    await t.clickText('Blender');
    await t.shot('09-kitchen');
    await t.clickText('Continue');
    for (const i of ['Chicken breast', 'Rice', 'Eggs', 'Bread', 'Oats', 'Bananas', 'Peanut butter', 'Tuna']) await t.clickText(i);
    await t.shot('10-pantry');
    await t.clickText('See my plan');
    await t.has('Your plan', 10000);
    await t.has('Upper / Lower + delts & arms');
    await t.has('MEALS YOU CAN MAKE NOW');
    await t.has('Chicken, rice & veg bowl', 15000);
    const txt = await t.text();
    // Lactose-free must rule out the milk shake and yogurt bowls.
    if (txt.includes('PB banana oat shake') || txt.includes('Greek yogurt berry bowl')) throw new Error('lactose-free not respected');
    await sleep(500);
    await t.shot('11-plan');
    await t.clickText('Start tracking');
    await t.has('kcal left', 15000);
    await p.goto(t.BASE + '/workouts', { waitUntil: 'domcontentloaded' });
    await t.has('YOUR SPLIT · 4 DAYS', 15000);
    await t.has('TO GROW YOUR PRIORITY MUSCLES');
    await t.shot('12-gym-for-you');
    t.ok('wizard with personal answers', 'split from physique+days, meals from kitchen+pantry, lactose-free respected, Gym shows split + picks');
  });
  await t.finish();
})();
