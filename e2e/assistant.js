// Floating AI bubble: drag between corners (remembered after reload), opens the voice assistant; the coach screen sends full context.
const { start, sampleBackup, sleep } = require('./lib');

let lastPrompt = '';
(async () => {
  const t = await start({
    port: 8817,
    name: 'assistant',
    fakeAi: (body) => {
      lastPrompt = body;
      return { reply: 'ok' };
    },
  });
  const { p, BASE } = t;
  const box = async () => (await p.$('[aria-label="Open AI assistant"]'))?.boundingBox();
  const drag = async (toX, toY) => {
    const b = await box();
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await p.mouse.down();
    for (let i = 1; i <= 10; i++) await p.mouse.move(b.x + b.width / 2 + ((toX - b.x) * i) / 10, b.y + b.height / 2 + ((toY - b.y) * i) / 10);
    await p.mouse.up();
    await sleep(900);
  };

  await t.step('setup', async () => {
    await t.onboard();
    const b = sampleBackup();
    b.workoutSets = [{ exercise_name: 'Chest Press Machine', day: b.meals[1].day, timestamp: Date.now() - 86400000, set_index: 1, weight_kg: 60, reps: 10 }];
    await t.restore(b);
    t.ok('setup');
  });

  await t.step('bubble corners', async () => {
    await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await t.has('kcal left', 15000);
    await p.waitForSelector('[aria-label="Open AI assistant"]', { timeout: 10000 });
    await sleep(800);
    let b = await box();
    if (!(b.x > 250 && b.y > 500)) throw new Error(`not bottom-right: ${JSON.stringify(b)}`);
    await drag(20, 120);
    b = await box();
    if (!(b.x < 60 && b.y < 300)) throw new Error(`did not snap top-left: ${JSON.stringify(b)}`);
    await t.shot('01-top-left');
    await p.reload({ waitUntil: 'domcontentloaded' });
    await t.has('kcal left', 15000);
    await sleep(1200);
    b = await box();
    if (!(b.x < 60 && b.y < 300)) throw new Error(`corner not remembered: ${JSON.stringify(b)}`);
    await drag(330, 140);
    b = await box();
    if (!(b.x > 250 && b.y < 300)) throw new Error(`did not snap top-right: ${JSON.stringify(b)}`);
    await drag(20, 700);
    b = await box();
    if (!(b.x < 60 && b.y > 500)) throw new Error(`did not snap bottom-left: ${JSON.stringify(b)}`);
    t.ok('bubble corners', 'BR → TL (remembered after reload) → TR → BL');
  });

  await t.step('bubble opens the voice assistant', async () => {
    const b = await box();
    await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    await p.waitForSelector('[aria-label="Voice assistant"]', { timeout: 10000 });
    if (await p.$('[aria-label="Open AI assistant"]')) throw new Error('the bubble stayed on screen over the sheet');
    await t.shot('02-voice-sheet');
    await t.clickLabel('Close voice assistant');
    await p.waitForFunction(() => !document.querySelector('[aria-label="Voice assistant"]'), { timeout: 8000 });
    await p.waitForSelector('[aria-label="Open AI assistant"]', { timeout: 8000 });
    t.ok('bubble opens the voice assistant', 'tap opens the sheet (the bubble hides), close brings the bubble back; e2e/voice.js tests the conversation');
  });

  // The coach is still its own screen (Today's tools row, the "Ask AI" shortcut, or "open the coach" by voice).
  await t.step('coach answers with full context', async () => {
    await p.goto(BASE + '/coach', { waitUntil: 'domcontentloaded' });
    await t.has('Coach', 10000);
    await t.clickText('How am I doing today?');
    for (let i = 0; i < 30 && !lastPrompt; i++) await sleep(300);
    for (const needle of ['Workouts last 14 days', 'Chest Press Machine', 'Muscle recovery', 'Strength ranks', 'Physique goal', "Today's meals"]) {
      if (!lastPrompt.includes(needle)) throw new Error(`context missing "${needle}": ${lastPrompt.slice(0, 1500)}`);
    }
    t.ok('coach answers with full context', 'prompt includes meals, workouts, recovery, ranks, profile');
  });
  await t.finish();
})();
