// Round 3: set types/RPE/supersets, suggestion, plates, live session, AI plan, muscle map,
// ranks & badges, trend weight, nutrient gaps, AI week plan, appearance switch.
const { start, sampleBackup, daysAgo, sleep } = require('./lib');

const PLAN = { name: 'Push', exercises: [{ exercise_id: 1, sets: 3, reps: 10, note: 'Control the lowering' }, { exercise_id: 7, sets: 3, reps: 8, note: 'Pause on the chest' }] };
const WEEK = (body) => {
  const days = (body.match(/\d+: [A-Z][a-z]{2}, [A-Z][a-z]{2} \d+|\d+: Today|\d+: Tomorrow/g) || []).length || 7;
  return { days: Array.from({ length: days }, (_, i) => ({ day_index: i, meals: [{ category: 'breakfast', option_id: 'lib-0', servings: 1 }, { category: 'dinner', option_id: 'lib-1', servings: 2 }] })) };
};

(async () => {
  const t = await start({
    port: 8815,
    name: 'round3',
    fakeAi: (body) => (body.includes('plan a week of meals') ? WEEK(body) : PLAN),
  });
  const { p, BASE } = t;
  const set = (name, d, i, kg, reps) => ({ exercise_name: name, day: daysAgo(d), timestamp: Date.parse(`${daysAgo(d)}T18:00:00`) + i * 60000, set_index: i, weight_kg: kg, reps });
  const byText = (label) => `::-p-xpath(//*[normalize-space(text())=${JSON.stringify(label)}])`;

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
  // On the fast Mac a tap can land while the screen is still laying out (data-driven cards push the
  // buttons down) and is lost. Let the target stop moving before tapping.
  const tapText = async (label, timeout = 15000) => {
    const el = await p.waitForSelector(byText(label), { timeout });
    await settled(el);
    await el.click();
  };
  // Taps until `ready` holds in the page; a tap that was still lost gets one more try. Only for taps
  // that are harmless to repeat. If the target is gone by then, the first tap went through late.
  const tapTextUntil = async (label, ready, what, wait = 8000) => {
    for (let i = 0; i < 2; i++) {
      const el = i === 0 ? await p.waitForSelector(byText(label), { timeout: 15000 }) : await p.$(byText(label));
      if (el) {
        await settled(el);
        await el.click().catch(() => undefined); // detached = the previous tap went through
      }
      if (await p.waitForFunction(ready, { timeout: wait, polling: 100 }).then(() => true, () => false)) return;
    }
    throw new Error(`${what}: tapping "${label}" did nothing`);
  };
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
  // Number boxes select their text from a setTimeout just after focus (react-native-web
  // selectTextOnFocus). On the fast Mac that timer fired mid-typing, after "102", so "." replaced the
  // selection and the box read ".5". Let the queued select run first, check what landed, retry.
  const typeInto = async (selector, value) => {
    for (let attempt = 0; attempt < 3; attempt++) {
      const el = await p.waitForSelector(selector, { timeout: 10000 });
      await el.click({ clickCount: 3 });
      await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))));
      await el.evaluate((e) => e.select());
      await el.type(value);
      if ((await el.evaluate((e) => e.value)) === value) return;
    }
    throw new Error(`could not type ${value} into ${selector}`);
  };
  // The exercise picker is a react-native-web Modal portalled after the app root, so a page-wide text
  // match can hit a hidden copy of the name on the screen underneath and the click lands on empty
  // picker space (seen on the Mac). Pick the row inside the dialog.
  const pickInDialog = async (name) => {
    const search = await p.waitForSelector('input[placeholder="Search machines and lifts"]', { timeout: 8000 });
    // The picker keeps its last search when reopened in-app; replace it rather than append.
    await search.evaluate((e) => {
      e.focus();
      e.select();
    });
    await search.type(name);
    await tapUntil(`::-p-xpath(//*[@aria-modal="true"]//*[normalize-space(text())=${JSON.stringify(name)}])`, '/log-exercise', `picking ${name}`);
  };

  await t.step('setup', async () => {
    await t.onboard();
    const b = sampleBackup();
    b.workoutSets = [set('Chest Press Machine', 3, 1, 60, 12), set('Chest Press Machine', 3, 2, 60, 10), set('Lat Pulldown', 2, 1, 50, 10)];
    b.weights = [[20, 73.4], [16, 73.0], [12, 72.9], [8, 72.4], [5, 72.6], [2, 72.0], [0, 71.9]].map(([d, kg]) => ({ day: daysAgo(d), weight_kg: kg, timestamp: Date.parse(`${daysAgo(d)}T08:00:00`) }));
    await t.restore(b);
    t.ok('setup', 'history with a 60×12 chest press 3 days ago, weigh-ins');
  });

  await t.step('suggestion + set types', async () => {
    await p.goto(BASE + '/log-exercise?id=1', { waitUntil: 'domcontentloaded' });
    await t.has('SUGGESTED TODAY', 15000);
    await t.has('62.5 kg × 8'); // hit 12 reps at 60 → +2.5 kg, back to 8
    await t.clickText('Use');
    await t.clickText('Warm-up');
    await t.clickText('Add set');
    await t.has('WARM-UP', 8000);
    await t.clickText('8.5');
    await t.clickText('Superset A');
    await t.clickText('Add set');
    await t.has('@8.5', 8000);
    await t.shot('01-log-sets');
    t.ok('suggestion + set types', 'suggested 62.5×8, warm-up tagged, RPE 8.5, superset A');
  });

  await t.step('plates', async () => {
    await p.goto(BASE + '/log-exercise?id=7', { waitUntil: 'domcontentloaded' });
    await t.has('REPS', 15000);
    await typeInto('[aria-label="Weight value"]', '102.5');
    await t.has('Per side (20 kg bar)', 8000);
    const txt = await t.text();
    // 102.5 = 20 bar + 2 × (25 + 15 + 1.25)
    if (!/Per side \(20 kg bar\):\s*25\s*15\s*1\.25/.test(txt)) throw new Error('plates wrong: ' + txt.slice(txt.indexOf('Per side'), txt.indexOf('Per side') + 60));
    t.ok('plates', '102.5 kg → 25 + 15 + 1.25 per side');
  });

  await t.step('live session', async () => {
    await p.goto(BASE + '/session', { waitUntil: 'domcontentloaded' });
    await tapText('Start empty workout');
    await t.has('IN PROGRESS', 8000);
    await sleep(2200);
    const clock = await p.evaluate(() => (document.body.innerText.match(/\n(\d+:\d\d)\n/) || [])[1]);
    if (!clock || clock === '0:00') throw new Error('clock not running: ' + clock);
    await tapTextUntil('Add exercise', () => !!document.querySelector('input[placeholder="Search machines and lifts"]'), 'opening the exercise picker');
    await pickInDialog('Lat Pulldown');
    await t.has('REPS', 10000);
    // Lat Pulldown has history, so the "Last time" card loads a moment later and pushes Add set down.
    await t.has('No sets yet.', 10000);
    await t.has('Last time', 5000).catch(() => undefined);
    // Leave only once the set is saved (Today's "No sets yet." goes), not after a fixed 500 ms.
    await tapTextUntil('Add set', () => !document.body.innerText.includes('No sets yet.'), 'saving the set');
    await p.goto(BASE + '/session', { waitUntil: 'domcontentloaded' });
    await t.has('Also logged', 10000);
    await t.has('Lat Pulldown');
    await t.shot('02-session');
    // Finishing replaces the route with /session?summary=<id>.
    await tapTextUntil('Finish workout', () => location.search.includes('summary='), 'finishing the workout');
    await t.has('done', 10000);
    await t.has('minutes');
    t.ok('live session', `clock ran (${clock}), exercise added, finished with summary`);
  });

  await t.step('ai plan', async () => {
    await p.goto(BASE + '/session', { waitUntil: 'domcontentloaded' });
    await tapText('Push');
    await tapTextUntil('Plan my workout', () => /Planning…|Plan again/.test(document.body.innerText), 'planning the workout');
    await t.has('Pause on the chest', 10000);
    await tapTextUntil('Start this workout', () => document.body.innerText.includes('PUSH · IN PROGRESS'), 'starting the planned workout');
    await t.has('0/3 sets · target 10 reps');
    // Discard asks with confirm() (lib.js accepts it), deletes the session, then goes back. Wait for
    // that instead of a fixed 1.5 s, so the reload below cannot cut the delete short.
    await tapText('Discard workout');
    await p.waitForFunction(() => !document.body.innerText.includes('IN PROGRESS') || location.pathname !== '/session', { timeout: 8000, polling: 100 }).catch(() => undefined);
    await p.goto(BASE + '/session', { waitUntil: 'domcontentloaded' });
    await t.has('Start empty workout', 15000); // the discarded session is gone
    t.ok('ai plan', 'planned Push with real exercises, started, discarded');
  });

  await t.step('gym tab: body + ranks', async () => {
    await p.goto(BASE + '/workouts', { waitUntil: 'domcontentloaded' });
    await t.has('OVERALL BODY RANK', 15000);
    await t.has('LEVEL ', 15000); // stats loaded
    await sleep(800);
    await t.shot('03-gym-rank');
    await t.clickText('Recovery');
    await t.has('Ready to train');
    await t.shot('03b-gym-recovery');
    await t.clickText('Volume');
    await t.has('Sets per muscle, last 7 days');
    await p.goto(BASE + '/ranks', { waitUntil: 'domcontentloaded' });
    await t.has('LEVEL', 15000);
    await t.has('First rep');
    await t.has('Chest');
    await t.shot('04-ranks');
    t.ok('gym tab: body + ranks', 'rank / recovery / volume body map, ranks, badges');
  });

  await t.step('trend weight', async () => {
    await p.goto(BASE + '/trends', { waitUntil: 'domcontentloaded' });
    await t.has('kg trend', 15000);
    await t.has('/week');
    t.ok('trend weight', 'trend + weekly rate shown');
  });

  await t.step('nutrient gaps', async () => {
    // When a wait fails, look at the page without hanging on it. The old one-shot diag awaited
    // navigator.locks.query() and once sat for 180 s ("Runtime.callFunctionOn timed out"), which could
    // not tell a stuck page from a lock query that never settled. Now: is the page alive; if so a sync
    // snapshot (route, text, DB reload counter, the page's date beside the test's), then the locks on
    // their own; if not, where its JavaScript is (Debugger.pause, which needs Debugger.enable first).
    const cdp = await p.createCDPSession();
    let pauseWanted = null;
    cdp.on('Debugger.paused', (e) => (pauseWanted ? pauseWanted(e) : cdp.send('Debugger.resume').catch(() => undefined)));
    await cdp.send('Debugger.enable');
    const seen = { dialogs: [], crash: null };
    const onDialog = (d) => seen.dialogs.push(d.type());
    const onCrash = (e) => (seen.crash = e.message);
    p.on('dialog', onDialog);
    p.on('error', onCrash);
    const within = (promise, ms, what) => Promise.race([promise, sleep(ms).then(() => Promise.reject(new Error(`${what}: no reply in ${ms} ms`)))]);
    const diag = async (label) => {
      const out = { testToday: daysAgo(0), ...seen };
      try {
        await within(p.evaluate(() => 1), 4000, 'liveness');
        out.page = await within(p.evaluate(() => ({ path: location.pathname, now: new Date().toString(), reloads: sessionStorage.getItem('macrosnap-db-reloads'), text: document.body.innerText.slice(0, 300) })), 4000, 'snapshot');
        out.locks = await within(p.evaluate(() => navigator.locks.query()), 4000, 'locks').catch((e) => e.message);
      } catch (e) {
        out.err = e.message;
        out.js = await within(
          new Promise((resolve) => {
            pauseWanted = async (ev) => {
              pauseWanted = null;
              const frames = ev.callFrames.slice(0, 6).map((f) => `${f.functionName || '(anonymous)'} ${f.url.split('/').pop()}:${f.location.lineNumber + 1}:${f.location.columnNumber + 1}`);
              const top = ev.callFrames[0];
              const src = top ? await cdp.send('Debugger.getScriptSource', { scriptId: top.location.scriptId }).then((r) => r.scriptSource.split('\n')[top.location.lineNumber].slice(Math.max(0, top.location.columnNumber - 80), top.location.columnNumber + 80), () => '') : '';
              await cdp.send('Debugger.resume').catch(() => undefined);
              resolve({ frames, src });
            };
            cdp.send('Debugger.pause').catch(() => undefined);
          }),
          4000,
          'Debugger.pause',
        ).catch((err) => `${err.message} (blocked outside JavaScript, or the renderer is gone)`);
      }
      console.log(label, JSON.stringify(out));
    };
    try {
      await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
      await t.has('kcal left', 15000).catch(async (e) => {
        await diag('TODAY STALL');
        throw e;
      });
      await p.goto(BASE + '/nutrients', { waitUntil: 'domcontentloaded' });
      await t.has('Fill your gaps', 15000).catch(async (e) => {
        await diag('GAPS STALL');
        throw e;
      });
      await t.has('% of goal');
    } finally {
      p.off('dialog', onDialog);
      p.off('error', onCrash);
      // Bounded too: on a hung page these would otherwise wait out the 180 s protocol timeout.
      await within(cdp.send('Debugger.disable'), 2000, 'Debugger.disable').catch(() => undefined);
      await within(cdp.detach(), 2000, 'detach').catch(() => undefined);
    }
    await sleep(1500);
    await t.shot('05-gaps');
    t.ok('nutrient gaps', 'low nutrients with food ideas');
  });

  await t.step('ai week plan', async () => {
    await p.goto(BASE + '/planner', { waitUntil: 'domcontentloaded' });
    await t.has('Plan this week with AI', 15000);
    // The button stays disabled until the profile has loaded after a fresh page load.
    await t.has('/ 2410 kcal', 15000);
    await sleep(500);
    await t.clickText('Plan empty days', 15000);
    await t.has('meals across', 30000).catch(async (e) => {
      console.log('PLANNER TEXT', (await t.text()).slice(0, 500));
      throw e;
    });
    t.ok('ai week plan', (await t.text()).match(/Planned \d+ meals across \d+ days?/)?.[0] ?? 'planned');
  });

  await t.step('appearance', async () => {
    await p.goto(BASE + '/settings', { waitUntil: 'domcontentloaded' });
    await t.clickText('Light', 15000);
    await sleep(500);
    const light = await p.evaluate(() => document.body.innerText.includes('Appearance') && getComputedStyle(document.querySelector('[aria-label]') || document.body).color);
    await t.shot('06-light');
    await t.clickText('Auto');
    void light;
    t.ok('appearance', 'switched to light and back');
  });

  await t.finish();
})();
