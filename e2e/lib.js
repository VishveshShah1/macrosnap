// Shared helpers for the headless end-to-end suites (web build, iPhone-sized viewport).
// Run from macrosnap/: `npm run build:web`, then `node e2e/<suite>.js [baseUrl]`.
const puppeteer = require('puppeteer-core');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

// Linux is the Claude cloud machine, which comes with Chromium; the others are the usual installed places.
const LINUX_CHROME = ['/opt/pw-browsers/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium'];
const CHROME =
  process.platform === 'darwin'
    ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
    : process.platform === 'linux'
      ? LINUX_CHROME.find((f) => fs.existsSync(f)) || LINUX_CHROME[0]
      : 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const daysAgo = (n) => dayKey(new Date(Date.now() - n * 86400000));

/** Starts the local server (unless a base URL is given) and a mobile-sized page. */
async function start({ port, name, base = process.argv[2], fakeAi, colorScheme = 'dark', withKey = true }) {
  const BASE = base || `http://localhost:${port}`;
  const server = base ? null : spawn(process.execPath, [path.join(__dirname, '..', 'scripts', 'serve-dist.js'), String(port)]);
  await sleep(800);
  // Chrome refuses site storage when its profile's drive is under ~1% free, which breaks the app's
  // OPFS database. C: on this PC is nearly full, so the throwaway profile lives on D: when it exists.
  const userDataDir = fs.existsSync('D:/') ? fs.mkdtempSync('D:/macrosnap-e2e-') : undefined;
  // The cloud machine runs as root, and Chrome refuses to start as root with its sandbox on.
  const args = process.platform === 'linux' && process.getuid() === 0 ? ['--no-sandbox'] : [];
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', userDataDir, args });
  const ctx = await browser.createBrowserContext();
  const p = await ctx.newPage();
  await p.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: colorScheme }]);
  const out = path.join(__dirname, 'out', name);
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  const problems = [];
  p.on('dialog', (d) => d.accept());
  p.on('pageerror', (e) => problems.push(`[pageerror] ${e.message}`));
  p.on('console', (m) => m.type() === 'error' && problems.push(`[console] ${m.text()}`));
  // On the Mac (Chrome 158) the tab's renderer sometimes crashes ("Page crashed!") within about a second of a full
  // page load, before the new page has started its database worker, mostly while something else loads the machine
  // (another suite, a Gradle build). Chrome logs no reason; the saved data is fine and loading the page again brings
  // the tab back. So every p.goto, including the ones in onboard() and restore(), waits until the new page starts its
  // database worker, and loads the page again (at most twice) if the renderer died first. Each crash is listed under
  // PROBLEMS at the end. (This lived in core.js until 2026-11-27; every suite has it now.)
  const navigate = p.goto.bind(p);
  p.goto = async (url, options) => {
    const where = url.replace(BASE, '') || '/';
    for (let attempt = 1; ; attempt++) {
      let crashed = false;
      let onWorker;
      let onCrash;
      const started = new Promise((resolve) => {
        onWorker = resolve;
        onCrash = () => {
          crashed = true;
          resolve();
        };
      });
      p.on('workercreated', onWorker);
      p.on('error', onCrash);
      try {
        const response = await navigate(url, options);
        await Promise.race([started, sleep(5000)]); // no worker after 5 s: carry on, the step's own wait reports it
        if (!crashed) return response;
      } catch (e) {
        if (!crashed) throw e;
      } finally {
        p.off('workercreated', onWorker);
        p.off('error', onCrash);
      }
      problems.push(`[renderer crash] the tab crashed after goto ${where} (load ${attempt}); ${attempt < 3 ? 'loaded it again' : 'giving up'}`);
      if (attempt >= 3) throw new Error(`the tab's renderer crashed ${attempt} times after goto ${where}`);
    }
  };
  // A crash at any other time (not during a goto) is listed too, so a timed-out step can be read for what it was.
  p.on('error', (e) => problems.push(`[renderer crash] ${e.message}`));
  await p.evaluateOnNewDocument((withKey) => {
    // Most suites start with a (fake) Gemini key; the key-setup suite starts with none.
    if (withKey) {
      localStorage.setItem('macrosnap.geminiApiKey', 'test-key-not-real');
      localStorage.setItem('macrosnap.visionModel', 'gemini-3.8-flash');
    }
    // Desktop Chrome's share sheet can't be driven headless; exports take the download path.
    Object.defineProperty(navigator, 'share', { value: undefined });
    Object.defineProperty(navigator, 'canShare', { value: undefined });
  }, withKey);
  if (fakeAi) {
    // Fake the AI inside the page by wrapping fetch. Puppeteer request interception would also
    // work, but it stalls the SQLite worker's requests and makes the database open flaky.
    await p.exposeFunction('__fakeAi', (body) => JSON.stringify({ status: 'completed', output_text: JSON.stringify(fakeAi(body)) }));
    await p.evaluateOnNewDocument(() => {
      const real = window.fetch.bind(window);
      window.fetch = async (input, init) => {
        const url = typeof input === 'string' ? input : input.url;
        if (!url.includes('generativelanguage.googleapis.com')) return real(input, init);
        const text = await window.__fakeAi(typeof init?.body === 'string' ? init.body : '');
        return new Response(text, { status: 200, headers: { 'content-type': 'application/json' } });
      };
    });
  }
  const results = [];
  const t = {
    p, BASE, out, problems, results, browser, ctx,
    ok: (n, d = '') => results.push(`PASS ${n}${d ? ' — ' + d : ''}`),
    // Chrome formats times as "8:00 AM"; normalise the narrow space so tests can write "8:00 AM".
    has: (s, timeout = 10000) => p.waitForFunction((x) => document.body.innerText.replace(/ /g, ' ').includes(x), { timeout }, s),
    text: () => p.evaluate(() => document.body.innerText.replace(/ /g, ' ')),
    shot: (n) => p.screenshot({ path: path.join(out, `${n}.png`) }),
    async clickText(label, timeout = 8000) {
      const el = await p.waitForSelector(`::-p-xpath(//*[normalize-space(text())=${JSON.stringify(label)}])`, { timeout });
      await el.click();
    },
    async clickLabel(label, timeout = 8000) {
      const el = await p.waitForSelector(`[aria-label=${JSON.stringify(label)}]`, { timeout });
      await el.click();
    },
    async step(name, fn) {
      try {
        await fn();
      } catch (e) {
        results.push(`FAIL ${name} — ${e.message.split('\n')[0]}`);
        try { await p.screenshot({ path: path.join(out, `FAIL-${name.replace(/\W+/g, '_')}.png`) }); } catch {}
      }
    },
    /** Clicks through the one-question-per-screen onboarding with sensible answers. */
    async onboard({ shots = false, until = 'kcal left' } = {}) {
      await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
      await t.has("What's your main goal?", 20000);
      const type = async (ph, v) => {
        const el = await p.waitForSelector(`input[placeholder="${ph}"]`);
        await el.click({ clickCount: 3 });
        await el.type(v);
      };
      const cont = async (name) => {
        if (shots) await t.shot(`onboarding-${name}`);
        await t.clickText('Continue');
      };
      await cont('1-goal');
      await t.has('A bit about you');
      await type('30', '17');
      await cont('2-about');
      await t.has('Your height and weight');
      await type('175', '178');
      await type('70', '72');
      await cont('3-body');
      await t.has('How active is your day?');
      await cont('4-activity');
      await t.has('What physique are you going for?');
      await cont('5-physique');
      await t.has('Which muscles do you want bigger?');
      await cont('6-focus');
      await t.has('How do you train?');
      await cont('7-training');
      await t.has('Any dietary restrictions?');
      await cont('8-diet');
      await t.has("What's in your kitchen?");
      await cont('9-kitchen');
      await t.has('What do you usually have at home?');
      if (shots) await t.shot('onboarding-10-pantry');
      await t.clickText('See my plan');
      await t.has('Your plan', 10000);
      // Meal ideas load from the USDA file just after the plan opens and push the button down. On a
      // fast machine (the Mac) a click that lands mid-shift is lost and onboarding never finishes,
      // so let the screen settle, then retry until the app leaves /onboarding.
      await sleep(1200);
      if (shots) await t.shot('onboarding-11-plan');
      for (let i = 0; i < 3 && (await p.evaluate(() => location.pathname)) === '/onboarding'; i++) {
        await t.clickText('Start tracking');
        await sleep(1500);
      }
      await t.has(until, 15000).catch(async (e) => {
        const diag = await p.evaluate(async () => ({ url: location.href, locks: await navigator.locks.query(), text: document.body.innerText.slice(0, 200) }));
        console.log('ONBOARD STALL', JSON.stringify(diag));
        throw e;
      });
    },
    async restore(snapshot, timeout = 15000) {
      const file = path.join(out, 'backup.json');
      fs.writeFileSync(file, JSON.stringify(snapshot));
      await p.goto(BASE + '/settings', { waitUntil: 'domcontentloaded' });
      const btn = await p.waitForSelector('::-p-xpath(//*[normalize-space(text())="Restore from a backup"])', { timeout: 10000 });
      const [chooser] = await Promise.all([p.waitForFileChooser({ timeout: 8000 }), btn.click()]);
      await chooser.accept([file]);
      await t.has('Restored', timeout);
    },
    async finish() {
      console.log(results.join('\n'));
      console.log(problems.length ? `\nPROBLEMS:\n${[...new Set(problems)].slice(0, 15).join('\n')}` : '\nno page errors');
      await browser.close();
      server?.kill();
      if (userDataDir) fs.rmSync(userDataDir, { recursive: true, force: true });
      process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0);
    },
  };
  return t;
}

/** A small, realistic history: 4 days of porridge, weigh-ins, blood pressure, a lab A1C. */
function sampleBackup() {
  const item = { name: 'Oatmeal, cooked', estimated_grams: 250, calories: 180, protein_g: 6, carbs_g: 32, fat_g: 3.5, sugar_g: 1, sodium_mg: 5, potassium_mg: 160, processing: 'whole', refined_carbs: false, micros: { fiber_g: 4, iron_mg: 2.1, calcium_mg: 20 }, microSource: { kind: 'usda', fdcId: 173904, name: 'Oatmeal' } };
  const meals = [0, 1, 2, 3].map((d) => ({ timestamp: Date.parse(`${daysAgo(d)}T08:00:00`), day: daysAgo(d), category: 'breakfast', photo_uri: null, title: d === 0 ? 'Porridge today' : `Porridge ${d}`, items: JSON.stringify([item]), calories: 180, protein_g: 6, carbs_g: 32, fat_g: 3.5, sugar_g: 1, sodium_mg: 5, potassium_mg: 160, source: 'manual', confidence: null }));
  return {
    format: 'macrosnap-backup', version: 1, exportedAt: new Date().toISOString(),
    profile: { sex: 'male', age: 17, height_cm: 178, weight_kg: 72, activity: 'light', goal: 'maintain', calorie_target: 2410, protein_target: 130, carb_target: 311, fat_target: 72, potassium_target: 3000, lean_rate_kg_week: null, created_at: Date.now() - 30 * 86400000 },
    goal: null, meals, water: [{ day: daysAgo(0), ml: 750 }],
    weights: [[10, 73.0], [5, 72.4], [1, 72.0]].map(([d, kg]) => ({ day: daysAgo(d), weight_kg: kg, timestamp: Date.parse(`${daysAgo(d)}T08:00:00`) })),
    savedMeals: [{ title: 'Morning coffee', items: JSON.stringify([{ name: 'Black coffee', estimated_grams: 350, calories: 5, protein_g: 0.4, carbs_g: 0, fat_g: 0, processing: 'whole', refined_carbs: false }]), created_at: Date.now(), default_category: 'breakfast' }],
    recipes: [], customExercises: [], workoutSets: [], cardio: [], routines: [],
    extra: {
      tracker_entries: [
        { tracker: 'blood_pressure', day: daysAgo(2), value: 118, value2: 76, text: null, timestamp: Date.now() - 2 * 86400000 },
        { tracker: 'a1c', day: daysAgo(20), value: 5.4, value2: null, text: null, timestamp: Date.now() - 20 * 86400000 },
        { tracker: 'waist', day: daysAgo(2), value: 80.5, value2: null, text: null, timestamp: Date.now() - 2 * 86400000 },
      ],
      fasts: [{ start_ts: Date.now() - 30 * 3600000, end_ts: Date.now() - 14 * 3600000, target_hours: 16, protocol: '16:8' }],
    },
    prefs: { 'macrosnap.hardcore': '1' },
  };
}

module.exports = { start, sampleBackup, sleep, dayKey, daysAgo, CHROME };
