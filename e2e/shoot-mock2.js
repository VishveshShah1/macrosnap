// Renders the onboarding / body-map mockups to PNGs (one per phone screen).
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');
(async () => {
  const src = process.argv[2];
  const out = process.argv[3];
  fs.mkdirSync(out, { recursive: true });
  const b = await puppeteer.launch({ executablePath: require('./lib').CHROME, headless: 'new' });
  const p = await b.newPage();
  await p.setViewport({ width: 2300, height: 2000, deviceScaleFactor: 2 });
  await p.goto('file:///' + src.split(path.sep).join('/'), { waitUntil: 'networkidle0' });
  await p.evaluate(() => document.fonts.ready);
  const names = ['1-body-rank', '2-recovery', '3-goal', '4-physique', '5-target-muscles', '6-training', '7-diet', '8-kitchen', '9-ingredients', '10-your-plan'];
  for (let i = 0; i < names.length; i++) {
    const el = await p.$('#s' + (i + 1));
    if (el) await el.screenshot({ path: path.join(out, names[i] + '.png') });
  }
  await b.close();
  console.log('done');
})();
