// Screenshot tour of every main screen, for visual review. `node e2e/tour.js [baseUrl] [light]`
const path = require('path');
const { start, sampleBackup, sleep } = require('./lib');

(async () => {
  const light = process.argv.includes('light');
  const t = await start({ port: 8813, name: light ? 'tour-light' : 'tour', base: process.argv[2]?.startsWith('http') ? process.argv[2] : null, colorScheme: light ? 'light' : 'dark' });
  const { p, BASE } = t;
  await t.onboard({ shots: true });
  await t.restore(sampleBackup());
  const pages = [
    ['01-today', '/', 'kcal left'],
    ['02-add', '/search', 'Add food'],
    ['03-gym', '/workouts', ''],
    ['04-trends', '/trends', 'Calories per day'],
    ['05-scan', '/scan', 'Tap the shutter'],
    ['06-settings', '/settings', 'Units'],
    ['07-report', '/report', 'Averages'],
    ['08-glp1', '/glp1', 'GLP-1'],
    ['09-glucose', '/glucose', 'Log a reading'],
    ['10-trackers', '/trackers', ''],
    ['11-fasting', '/fasting', 'Protocol'],
    ['12-planner', '/planner', ''],
    ['13-coach', '/coach', ''],
    ['14-export', '/export', 'Period'],
    ['15-nutrients', '/nutrients', ''],
    ['16-targets', '/targets', ''],
    ['17-reminders', '/reminders', 'Reminders'],
    ['18-log-exercise', '/log-exercise?id=1', 'REPS'],
    ['19-routines', '/routines', ''],
    ['20-goal', '/goal', ''],
  ];
  for (const [name, url, wait] of pages) {
    await p.goto(BASE + url, { waitUntil: 'domcontentloaded' });
    if (wait) await t.has(wait, 15000).catch(() => {});
    await sleep(1200);
    await t.shot(name);
  }
  await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await t.has('kcal left');
  await sleep(600);
  await p.evaluate(() => {
    const s = [...document.querySelectorAll('div')].find((d) => d.scrollHeight > d.clientHeight + 200 && getComputedStyle(d).overflowY !== 'visible');
    if (s) s.scrollTop = 1100;
  });
  await sleep(600);
  await t.shot('01b-today-scrolled');
  await t.clickText('Porridge today').catch(() => {});
  await sleep(1200);
  await t.shot('21-review');
  await t.finish();
})();
