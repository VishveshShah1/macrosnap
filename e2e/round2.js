// Round 2 features: meal time edit, GLP-1, blood sugar, reminders (web), CSV + PDF export.
const path = require('path');
const fs = require('fs');
const { execFileSync } = require('child_process');
const { start, sampleBackup, sleep } = require('./lib');

(async () => {
  const t = await start({ port: 8812, name: 'round2' });
  const { p, BASE } = t;
  const DL = path.join(t.out, 'downloads');
  fs.mkdirSync(DL, { recursive: true });
  const cdp = await p.createCDPSession();
  await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DL, browserContextId: t.ctx.id });
  const waitForDownload = async (pattern, timeout = 15000) => {
    const end = Date.now() + timeout;
    while (Date.now() < end) {
      const f = fs.readdirSync(DL).find((x) => pattern.test(x) && !x.endsWith('.crdownload'));
      if (f) return path.join(DL, f);
      await sleep(250);
    }
    throw new Error(`no download matching ${pattern}`);
  };
  // PyMuPDF (pdftext.py) also proves a real PDF reader can open the file. Where it isn't installed
  // (the Mac has python3 but no PyMuPDF), read the text operators directly: pdf.ts writes plain,
  // uncompressed content streams with WinAnsi strings, so "(text) Tj" holds every word drawn.
  const pdfText = (file) => {
    try {
      return execFileSync(process.platform === 'win32' ? 'python' : 'python3', [path.join(__dirname, 'pdftext.py'), file], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      });
    } catch {
      const raw = fs.readFileSync(file, 'latin1');
      const strings = [...raw.matchAll(/\(((?:\\.|[^\\)])*)\)\s*Tj/g)].map((m) =>
        m[1].replace(/\\([0-7]{1,3}|.)/g, (_, c) => (/^[0-7]+$/.test(c) ? String.fromCharCode(parseInt(c, 8)) : c === 'n' ? '\n' : c)),
      );
      return strings.join('\n').replace(/\x96/g, '–').replace(/\x97/g, '—');
    }
  };

  await t.step('setup', async () => {
    await t.onboard();
    await t.restore(sampleBackup());
    t.ok('setup', 'onboarded + restored sample history');
  });

  // Expected times are formatted by the browser, so they use the same time zone as the app.
  let moved = { clock: '', csv: '' };
  await t.step('meal time edit', async () => {
    await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await t.has('Porridge today', 15000);
    const ts = sampleBackup().meals[0].timestamp;
    const shown = await p.evaluate((x) => new Date(x).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }).replace(/ /g, ' '), ts);
    moved = await p.evaluate((x) => {
      const d = new Date(x + 75 * 60000);
      d.setDate(d.getDate() - 1);
      return {
        clock: d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }).replace(/ /g, ' '),
        csv: `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`,
      };
    }, ts);
    if (!(await t.text()).includes(`${shown} ·`)) throw new Error(`meal time ${shown} not shown on Today`);
    await t.clickText('Porridge today');
    await t.has('WHEN', 10000);
    await t.clickLabel('Later by 1h');
    await t.clickLabel('Later by 15m');
    await t.has(moved.clock);
    await t.clickLabel('Previous day');
    await t.has('Yesterday');
    await t.clickText('Save changes');
    await t.has('kcal left', 10000);
    await sleep(500);
    if ((await t.text()).includes('Porridge today')) throw new Error('meal still on today');
    t.ok('meal time edit', `shown ${shown} on Today; moved to yesterday ${moved.clock}`);
  });

  await t.step('glp1', async () => {
    await p.goto(BASE + '/glp1', { waitUntil: 'domcontentloaded' });
    await t.clickText('Turn on GLP-1 mode', 15000);
    await t.has('Log a dose');
    await (await p.waitForSelector('[aria-label="Dose in milligrams"]')).type('0.5');
    await t.clickText('Thigh, left');
    await t.clickText('Log dose');
    await t.has('Dose logged.');
    await t.has('Next dose in 7 days');
    await t.clickLabel('Nausea: Mild');
    await t.clickLabel('Vomiting: Severe');
    await t.has('can be pancreatitis');
    if ((await t.text()).includes('Thigh, left ★')) throw new Error('rotation still suggests the site just used');
    await t.shot('glp1');
    await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await t.has('dose in', 10000);
    t.ok('glp1', 'dose, 7-day schedule, rotation, warning, Today card');
  });

  await t.step('blood sugar', async () => {
    await p.goto(BASE + '/glucose', { waitUntil: 'domcontentloaded' });
    await t.has('Log a reading', 15000);
    const inp = await p.waitForSelector('[aria-label="Blood glucose"]');
    await inp.type('5.6');
    await t.clickText('Save');
    await t.has('5.6 mmol/L — in range.');
    await inp.click({ clickCount: 3 });
    await inp.type('3.5');
    await t.clickText('Save');
    await t.has('is low');
    await t.clickText('2 h after a meal');
    await inp.click({ clickCount: 3 });
    await inp.type('11.2');
    await t.clickText('Save');
    await t.has('above your target range');
    await (await p.waitForSelector('[aria-label="Insulin units"]')).type('4');
    await t.clickText('Log');
    await t.has('4 units logged.');
    await t.has('33%');
    await t.clickText('mg/dL');
    await t.has('101 mg/dL');
    await t.clickText('Show on Today');
    await t.shot('glucose');
    await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await t.has('1/3 in range', 10000);
    t.ok('blood sugar', 'context ranges, insulin, 33% in range, mg/dL, Today card');
  });

  await t.step('reminders (web)', async () => {
    await p.goto(BASE + '/reminders', { waitUntil: 'domcontentloaded' });
    await t.has('cannot send reminders', 10000);
    await t.clickText('Off');
    await t.clickText('Breakfast');
    await t.clickText('+15');
    await t.has('9:15 AM');
    await p.reload({ waitUntil: 'domcontentloaded' });
    await t.has('9:15 AM', 10000);
    t.ok('reminders (web)', 'explains iOS limit; edits persist');
  });

  await t.step('csv export', async () => {
    await p.goto(BASE + '/export', { waitUntil: 'domcontentloaded' });
    await t.clickText('Food diary (CSV)', 15000);
    await t.clickText('Save or share', 10000);
    const raw = fs.readFileSync(await waitForDownload(/food-diary.*\.csv$/));
    if (raw[0] !== 0xef || raw[1] !== 0xbb || raw[2] !== 0xbf) throw new Error('no UTF-8 BOM');
    const lines = raw.subarray(3).toString('utf8').trim().split(/\r\n/);
    if (!lines[0].startsWith('Date,Time,Meal')) throw new Error('bad header');
    if (!lines.some((l) => l.includes(`${moved.csv},Breakfast,Porridge today,"Oatmeal, cooked",250,180`))) throw new Error('moved meal not in CSV');
    t.ok('csv export', `${lines.length - 1} rows, quoted names, moved time`);
  });

  await t.step('pdf export', async () => {
    await p.goto(BASE + '/export', { waitUntil: 'domcontentloaded' });
    await t.clickText('Health summary for your doctor (PDF)', 15000);
    await t.clickText('Save or share', 15000);
    const out = pdfText(await waitForDownload(/health-summary.*\.pdf$/));
    for (const n of ['Health summary', 'Blood pressure', '118/76', 'Blood sugar', 'GLP-1 medication', 'Thigh, left', 'Nausea']) {
      if (!out.includes(n)) throw new Error(`PDF missing "${n}"`);
    }
    t.ok('pdf export', 'doctor summary has BP, glucose, GLP-1, side effects');
  });

  await t.finish();
})();
