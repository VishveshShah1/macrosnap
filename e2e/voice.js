// Talk to MacroSnap: the voice assistant in the web build, driven by a fake microphone, fake speech and a fake AI.
// Run from macrosnap/: `npm run build:web`, then `node e2e/voice.js [baseUrl]`.
// One flow per kind of data, checked in the saved data (a backup export), and each undo checked the same way.
const path = require('path');
const fs = require('fs');
const { start, sampleBackup, sleep, dayKey } = require('./lib');

const TODAY = dayKey(new Date());
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9.]+/g, ' ').trim();

// What the model returns (assistantTypes WireAction): every key present; '' / -1 / 'none' mean "not said".
const act = (type, f = {}) => ({ type, target_id: '', screen: 'none', text: '', name: '', meal: 'none', day: '', from_day: '', amount: -1, amount2: -1, unit: 'none', time: '', on: 'none', option: '', ...f });

// Food with no usda_query, so the USDA database can't replace the test's numbers.
const egg = (g) => ({ name: 'Scrambled egg', estimated_grams: g, calories: Math.round(g * 1.49), protein_g: g / 10, carbs_g: g * 0.016, fat_g: g * 0.11, sugar_g: g * 0.014, sodium_mg: g * 1.45, potassium_mg: g * 1.32, processing: 'whole', refined_carbs: false });
const TOAST = { name: 'Toast', estimated_grams: 30, calories: 80, protein_g: 3, carbs_g: 15, fat_g: 1, sugar_g: 1.5, sodium_mg: 150, potassium_mg: 40, processing: 'processed', refined_carbs: true };
const DESCRIBED = { dish_name: 'Two eggs and toast', confidence: 0.8, notes: 'test', items: [egg(100), TOAST] }; // 149 + 80 = 229 kcal
const FIXED = { dish_name: 'Three eggs and toast', confidence: 0.85, notes: 'Changed 2 eggs to 3.', items: [egg(150), TOAST] }; // 224 + 80 = 304 kcal

/** An id from the CONTEXT the app sent, as the real model would copy it. */
function idIn(context, ...patterns) {
  for (const re of patterns) {
    const m = context.match(re);
    if (m) return m[1];
  }
  return '';
}

// The fake model's answer for each utterance (matched on the utterance alone). Leads say what is being done, never
// the result, as the prompt asks; the app reads results back itself.
const PLANS = [
  ['i had two eggs and toast for breakfast', () => ({ say: 'Looking that up.', actions: [act('log_food', { text: 'two eggs and toast', meal: 'breakfast' })] })],
  ['i had two eggs and toast for lunch', () => ({ say: 'Looking that up.', actions: [act('log_food', { text: 'two eggs and toast', meal: 'lunch' })] })],
  ['i had two eggs and toast for dinner', () => ({ say: 'Looking that up.', actions: [act('log_food', { text: 'two eggs and toast', meal: 'dinner' })] })],
  ['i had two eggs and toast for a snack', () => ({ say: 'Looking that up.', actions: [act('log_food', { text: 'two eggs and toast', meal: 'snack' })] })],
  // A yes and a correction in one breath: the model may put confirm first. The card must be fixed, never saved as it was.
  ['yeah make it three eggs', () => ({ say: 'Changing the card.', actions: [act('confirm'), act('fix_food', { text: 'make it three eggs' })] })],
  ['make it three eggs', () => ({ say: 'Changing the card.', actions: [act('fix_food', { text: 'make it three eggs' })] })],
  ['take a glass of water off', () => ({ say: 'Taking some water off.', actions: [act('add_water', { amount: 1, unit: 'glass', option: 'remove' })] })],
  ['open my saved meals', () => ({ say: 'Opening your saved meals.', actions: [act('open_screen', { screen: 'add_saved' })] })],
  // Batch 3: screens that take their setting from the link (no days said, so the export keeps its 30 days).
  ['show my report for the last 30 days', () => ({ say: 'Opening your report.', actions: [act('open_screen', { screen: 'report_30' })] })],
  ['export my food diary', () => ({ say: 'Opening the food diary export.', actions: [act('open_screen', { screen: 'export_diary' })] })],
  ['what minerals am i low on', () => ({ say: 'Opening your minerals.', actions: [act('open_screen', { screen: 'nutrients_minerals' })] })],
  ['move the bubble to the top left', () => ({ say: 'Moving the bubble.', actions: [act('set_appearance', { option: 'bubble_tl' })] })],
  ['move the bubble to the bottom right', () => ({ say: 'Moving the bubble.', actions: [act('set_appearance', { option: 'bubble_br' })] })],
  // "One shot" is a count, not a dose; the model puts mg on it anyway. It must never be stored as 1 mg.
  ['i took one shot of ozempic', () => ({ say: 'Recording your dose.', actions: [act('log_glp1_dose', { amount: 1, unit: 'mg' })] })],
  ['log 500 ml of water', () => ({ say: 'Adding your water.', actions: [act('add_water', { amount: 500, unit: 'ml' })] })],
  ['delete my porridge', (ctx) => ({ say: 'Finding it.', actions: [act('delete_meal', { target_id: idIn(ctx, /(meal-\d+) \| Porridge today/) })] })],
  ['i weigh 160 pounds', () => ({ say: 'Logging your weight.', actions: [act('log_weight', { amount: 160, unit: 'lb' })] })],
  ['i slept 8 hours last night', (ctx) => ({ say: 'Logging your sleep.', actions: [act('log_tracker', { target_id: idIn(ctx, /(tracker-[\w-]+) \| Sleep/i), amount: 8, unit: 'h' })] })],
  ['my blood sugar is 5.6', () => ({ say: 'Logging your blood sugar.', actions: [act('log_glucose', { amount: 5.6, unit: 'mmol', option: 'fasting' })] })],
  ['i took my 0.5 milligram ozempic shot', () => ({ say: 'Recording your dose.', actions: [act('log_glp1_dose', { amount: 0.5, unit: 'mg' })] })],
  // A dose the person never said: the model makes one up, and it must never be stored.
  ['log my ozempic shot', () => ({ say: 'Recording your dose.', actions: [act('log_glp1_dose', { amount: 1, unit: 'mg' })] })],
  ['start a fast', () => ({ say: 'Starting your fast.', actions: [act('start_fast', { amount: 16, unit: 'h' })] })],
  ['bench press 80 kilos for 8', (ctx) => ({ say: 'Logging your set.', actions: [act('log_set', { target_id: idIn(ctx, /(ex-\d+) \| Bench Press(?=[;.])/, /(ex-\d+) \| [^;|]*Bench Press/), text: '80 kilos for 8' })] })],
  ['add milk to my shopping list', () => ({ say: 'Adding it to your list.', actions: [act('add_shopping', { text: 'milk' })] })],
  ['use pounds', () => ({ say: 'Switching units.', actions: [act('set_units', { option: 'lb' })] })],
  // Outside the action catalogue: normalisePlan must drop them.
  ['reset everything', () => ({ say: 'Resetting.', actions: [act('reset_all')] })],
  ['set my calories to 1500', () => ({ say: 'Changing your target.', actions: [act('set_calorie_target', { amount: 1500 })] })],
  // Not a whole-utterance local yes, so it goes to the planner, which answers with confirm.
  ['sure go ahead', () => ({ say: 'Saving it.', actions: [act('confirm')] })],
];

const calls = [];
const count = (kind) => calls.filter((c) => c.kind === kind).length;

/** The fake AI: tells the planner, describeMeal and fixAnalysis apart from the Gemini request body. */
function route(body) {
  let req;
  try {
    req = JSON.parse(body);
  } catch {
    calls.push({ kind: 'unparsed' });
    return {};
  }
  const texts = (req.input || []).filter((x) => x.type === 'text').map((x) => x.text || '');
  const last = texts[texts.length - 1] || '';
  const props = Object.keys(req.response_format?.schema?.properties || {});
  if (props.includes('say') && props.includes('actions')) {
    const context = texts.find((x) => x.startsWith('CONTEXT')) || '';
    const hit = PLANS.find(([k]) => norm(last) === norm(k)) || PLANS.find(([k]) => norm(last).includes(norm(k)));
    calls.push({ kind: 'planner', heard: last, key: hit ? hit[0] : null });
    return hit ? hit[1](context) : { say: 'I am not sure about that one.', actions: [] };
  }
  if (last.includes("The person's correction:")) {
    calls.push({ kind: 'fix', text: last });
    return FIXED;
  }
  if (last.startsWith('What I ate: ')) {
    calls.push({ kind: 'describe', text: last });
    return DESCRIBED;
  }
  calls.push({ kind: 'other', head: (texts[0] || '').slice(0, 80) });
  return {};
}

(async () => {
  const t = await start({ port: 8820, name: 'voice', fakeAi: route });
  const { p, BASE } = t;
  const dialogs = [];
  p.on('dialog', (d) => dialogs.push(d.message()));

  // A push-driven recogniser: nothing is heard until the test calls __hear(text). It counts starts, recognisers
  // started while another was open (overlaps) and starts while the fake TTS was talking (whileSpeaking).
  await p.evaluateOnNewDocument(() => {
    const fire = (target, type, props = {}) => {
      const ev = new Event(type);
      for (const [k, v] of Object.entries(props)) Object.defineProperty(ev, k, { value: v });
      target['on' + type]?.call(target, ev);
      target.dispatchEvent(ev);
    };
    const R = (window.__rec = { starts: 0, active: null, heard: [], overlaps: 0, whileSpeaking: 0, log: [] });
    const alt = (transcript, isFinal) => Object.assign([{ transcript, confidence: 0.9 }], { isFinal });
    class FakeRecognition extends EventTarget {
      constructor() {
        super();
        Object.assign(this, { continuous: false, interimResults: false, lang: 'en-US', maxAlternatives: 1, onstart: null, onresult: null, onerror: null, onend: null, _on: false, _results: [] });
      }
      start() {
        if (this._on) throw new DOMException('recognition has already started', 'InvalidStateError');
        if (R.active) R.overlaps++;
        if (window.__tts && window.__tts.speaking) R.whileSpeaking++;
        this._on = true;
        this._results = [];
        R.active = this;
        R.starts++;
        R.log.push('start');
        setTimeout(() => this._on && fire(this, 'start'), 0);
      }
      _end(error) {
        if (!this._on) return;
        this._on = false;
        if (R.active === this) R.active = null;
        R.log.push(error ? 'end:' + error : 'end');
        if (error) fire(this, 'error', { error, message: '' });
        fire(this, 'end');
      }
      stop() {
        setTimeout(() => this._end(), 0);
      }
      abort() {
        setTimeout(() => this._end('aborted'), 0);
      }
    }
    window.__hear = (text) => {
      const r = R.active;
      if (!r) return false;
      R.heard.push(text);
      const base = r._results.slice();
      const words = text.split(' ');
      if (words.length > 2) setTimeout(() => r._on && fire(r, 'result', { resultIndex: base.length, results: [...base, alt(words.slice(0, 2).join(' '), false)] }), 40);
      setTimeout(() => {
        if (!r._on) return;
        r._results = [...base, alt(text, true)];
        fire(r, 'result', { resultIndex: base.length, results: r._results });
        if (!r.continuous) r._end();
      }, 160);
      return true;
    };
    window.__silence = () => {
      const r = R.active;
      if (!r) return false;
      r._end('no-speech');
      return true;
    };
    window.SpeechRecognition = FakeRecognition;
    window.webkitSpeechRecognition = FakeRecognition;
  });

  // speechSynthesis is a read-only window attribute, so it is defined, not assigned. Each utterance "plays" for 150 ms.
  await p.evaluateOnNewDocument(() => {
    const fire = (target, type, props = {}) => {
      const ev = new Event(type);
      for (const [k, v] of Object.entries(props)) Object.defineProperty(ev, k, { value: v });
      target['on' + type]?.call(target, ev);
      target.dispatchEvent(ev);
    };
    const T = (window.__tts = { spoken: [], speaking: false, queue: [], current: null, ms: 150, log: [] });
    class FakeUtterance extends EventTarget {
      constructor(text = '') {
        super();
        Object.assign(this, { text: String(text), lang: '', voice: null, rate: 1, pitch: 1, volume: 1, onstart: null, onend: null, onerror: null, onboundary: null, onpause: null, onresume: null, onmark: null });
      }
    }
    const info = (u, extra = {}) => ({ utterance: u, charIndex: 0, charLength: 0, elapsedTime: 0, name: '', ...extra });
    const next = () => {
      if (T.current || !T.queue.length) {
        T.speaking = !!T.current;
        return;
      }
      const u = (T.current = T.queue.shift());
      T.speaking = true;
      if (u.text.trim()) T.spoken.push(u.text);
      T.log.push('speak');
      setTimeout(() => fire(u, 'start', info(u)), 0);
      u.__finish = () => {
        if (T.current !== u) return;
        T.current = null;
        T.speaking = T.queue.length > 0;
        T.log.push('end');
        fire(u, 'end', info(u, { elapsedTime: T.ms }));
        next();
      };
      u.__timer = setTimeout(u.__finish, T.ms);
    };
    const synth = new EventTarget();
    Object.assign(synth, {
      __fake: true,
      paused: false,
      onvoiceschanged: null,
      speak(u) {
        T.queue.push(u);
        next();
      },
      cancel() {
        const cur = T.current;
        const q = T.queue.splice(0);
        T.current = null;
        T.speaking = false;
        T.log.push('cancel');
        if (cur) {
          clearTimeout(cur.__timer);
          fire(cur, 'error', info(cur, { error: 'interrupted' }));
        }
        q.forEach((u) => fire(u, 'error', info(u, { error: 'canceled' })));
      },
      pause() {
        this.paused = true;
      },
      resume() {
        this.paused = false;
      },
      getVoices() {
        return [{ name: 'Test English', lang: 'en-US', default: true, localService: true, voiceURI: 'test-en' }];
      },
    });
    Object.defineProperty(synth, 'speaking', { get: () => T.speaking });
    Object.defineProperty(synth, 'pending', { get: () => T.queue.length > 0 });
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true, writable: true });
    window.SpeechSynthesisUtterance = FakeUtterance;
    window.__wake = { held: 0, requests: 0 };
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: {
        request: async () => {
          window.__wake.requests++;
          window.__wake.held++;
          const s = new EventTarget();
          Object.assign(s, {
            type: 'screen',
            released: false,
            onrelease: null,
            release: async () => {
              if (s.released) return;
              s.released = true;
              window.__wake.held--;
              s.onrelease?.(new Event('release'));
            },
          });
          return s;
        },
      },
    });
  });

  // Exact rows come from a backup export (Settings → Export a backup → Save backup file), downloaded here.
  const DL = path.join(t.out, 'downloads');
  fs.mkdirSync(DL, { recursive: true });
  const cdp = await p.createCDPSession();
  await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DL, browserContextId: t.ctx.id });
  async function snapshot() {
    for (const f of fs.readdirSync(DL)) fs.rmSync(path.join(DL, f), { force: true });
    await p.goto(BASE + '/settings', { waitUntil: 'domcontentloaded' });
    await t.clickText('Export a backup', 15000);
    await t.clickText('Save backup file', 15000);
    const end = Date.now() + 15000;
    while (Date.now() < end) {
      const f = fs.readdirSync(DL).find((x) => /^macrosnap-backup-.*\.json$/.test(x));
      if (f) return JSON.parse(fs.readFileSync(path.join(DL, f), 'utf8'));
      await sleep(250);
    }
    throw new Error('backup download never arrived');
  }

  const sheetOpen = () => p.evaluate(() => !!document.querySelector('[aria-label="Voice assistant"]'));
  async function openVoice() {
    const el = await p.waitForSelector('[aria-label="Open AI assistant"]', { timeout: 10000 });
    await sleep(800); // the bubble's spring settles; a tap must move under 6 px
    const b = await el.boundingBox();
    await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    await p.waitForSelector('[aria-label="Voice assistant"]', { timeout: 8000 });
    await p.waitForFunction(() => !!window.__rec.active, { timeout: 8000 });
  }
  async function closeVoice() {
    await t.clickLabel('Close voice assistant');
    await p.waitForFunction(() => !document.querySelector('[aria-label="Voice assistant"]'), { timeout: 8000 });
  }
  /** Says one phrase into the open mic and waits for the whole spoken reply. */
  async function turn(text, { expect, timeout = 15000 } = {}) {
    await p.waitForFunction(() => !!window.__rec.active && !window.__tts.speaking, { timeout });
    const n = await p.evaluate(() => window.__tts.spoken.length);
    const before = count('planner');
    if (!(await p.evaluate((s) => window.__hear(s), text))) throw new Error(`nobody listening for "${text}"`);
    await p.waitForFunction((k) => window.__tts.spoken.length > k, { timeout }, n);
    // The reply is over once the app listens again (or the sheet has closed) with nothing left to say.
    await p
      .waitForFunction(() => (!!window.__rec.active || !document.querySelector('[aria-label="Voice assistant"]')) && !window.__tts.speaking, { timeout: 4000 })
      .catch(() => undefined);
    const said = await p.evaluate((k) => window.__tts.spoken.slice(k).join(' | '), n);
    if (expect && !said.includes(expect)) throw new Error(`"${text}" got the reply "${said}", wanted "${expect}"`);
    return { said, plannerCalls: count('planner') - before };
  }
  async function invariants(step) {
    const [ws, ov] = await p.evaluate(() => [window.__rec.whileSpeaking, window.__rec.overlaps]);
    if (ws || ov) throw new Error(`${step}: listened while speaking ${ws} time(s), overlapping recognisers ${ov}`);
  }
  /** True when the screen under the sheet shows this exact text (the conversation repeats names, so it doesn't count). */
  const screenHas = (s) =>
    p.evaluate((x) => {
      const sheet = document.querySelector('[aria-label="Voice assistant"]');
      return [...document.querySelectorAll('div, span')].some((el) => el.childElementCount === 0 && el.textContent.trim() === x && !(sheet && sheet.contains(el)));
    }, s);
  const lastUndo = async () => {
    const all = await p.$$('[aria-label^="Undo "]');
    if (!all.length) throw new Error('no Undo button on the sheet');
    return all[all.length - 1];
  };

  await t.step('setup', async () => {
    await t.onboard();
    const b = sampleBackup();
    // GLP-1 mode on, with a prescribed dose in settings that the voice must never fill in by itself.
    b.prefs = { ...b.prefs, 'macrosnap.glp1': JSON.stringify({ enabled: true, medication: 'semaglutide', doseMg: 0.25, doseDay: 1, doseMinutes: 540, startDay: null }) };
    await t.restore(b);
    await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await t.has('kcal left', 15000);
    await t.has('0.75 / ');
    if (!(await p.evaluate(() => window.speechSynthesis.__fake === true && !!window.__rec))) throw new Error('speech fakes not installed');
    t.ok('setup', 'onboarded, sample history, GLP-1 mode on, speech fakes in place');
  });

  await t.step('bubble opens voice and listens', async () => {
    await openVoice();
    await t.shot('01-listening');
    const phase = await p.$eval('[aria-label="Voice assistant"]', (el) => el.getAttribute('aria-valuetext'));
    if (phase !== 'listening') throw new Error(`phase is ${phase}`);
    t.ok('bubble opens voice and listens', 'tap → sheet → mic on');
  });

  await t.step('food by voice: card, then a spoken yes', async () => {
    await turn('I had two eggs and toast for breakfast');
    await t.has('229 kcal', 15000);
    await p.waitForSelector('[aria-label="Food card"]', { timeout: 5000 });
    await t.shot('02-food-card');
    const d = calls.filter((c) => c.kind === 'describe');
    if (d.length !== 1 || d[0].text !== 'What I ate: two eggs and toast') throw new Error(`describe calls: ${JSON.stringify(d)}`);
    const y = await turn('yes');
    if (y.plannerCalls !== 0) throw new Error('a plain yes went to the AI');
    await p.waitForFunction(() => !document.querySelector('[aria-label="Food card"]'), { timeout: 8000 });
    await invariants('food');
    t.ok('food by voice: card, then a spoken yes', `planner → describeMeal → card (229 kcal) → yes, no AI call for the yes; replied "${y.said.slice(0, 80)}"`);
  });

  await t.step('fix the card by voice', async () => {
    await turn('I had two eggs and toast for lunch');
    await t.has('229 kcal', 15000);
    await turn('make it three eggs');
    await t.has('304 kcal', 15000);
    const f = calls.filter((c) => c.kind === 'fix');
    if (f.length !== 1 || !f[0].text.includes('make it three eggs')) throw new Error(`fix calls: ${JSON.stringify(f.map((x) => x.text.slice(-120)))}`);
    await turn('yes');
    await p.waitForFunction(() => !document.querySelector('[aria-label="Food card"]'), { timeout: 8000 });
    t.ok('fix the card by voice', 'fix_food → fixAnalysis → card 304 kcal → yes');
  });

  await t.step('exact numbers save at once', async () => {
    await turn('log 500 ml of water');
    await t.has('1.25 / ', 8000);
    await turn('I weigh 160 pounds', { expect: '160' });
    await turn('my blood sugar is 5.6', { expect: '5.6' });
    await turn('I took my 0.5 milligram ozempic shot', { expect: '0.5' });
    await turn('bench press 80 kilos for 8', { expect: '80' });
    await turn('add milk to my shopping list');
    await invariants('exact numbers');
    t.ok('exact numbers save at once', 'water, weight in lb, blood sugar, GLP-1 dose as said, a bench set, shopping');
  });

  await t.step('a dose that was never said is not stored', async () => {
    const r = await turn('log my ozempic shot');
    if (!/what dose/i.test(r.said)) throw new Error(`no dose question: "${r.said}"`);
    const c = await turn('I took one shot of ozempic');
    if (!/what dose/i.test(c.said)) throw new Error(`"one shot" was not asked about: "${c.said}"`);
    t.ok('a dose that was never said is not stored', `asked twice (no number; "one shot"): "${r.said.slice(0, 70)}"`);
  });

  await t.step('a yes with a correction fixes the card; "scratch that" stays on the card', async () => {
    await turn('I had two eggs and toast for a snack');
    await t.has('229 kcal', 15000);
    await turn('yeah make it three eggs');
    await t.has('304 kcal', 15000);
    if (!(await p.$('[aria-label="Food card"]'))) throw new Error('the card was saved instead of fixed');
    const s1 = await turn('scratch that');
    if (s1.plannerCalls !== 0) throw new Error('"scratch that" went to the AI');
    await t.has('229 kcal', 8000); // stepped back to the first estimate
    const s2 = await turn('scratch that');
    if (s2.plannerCalls !== 0) throw new Error('the second "scratch that" went to the AI');
    if (!(await t.text()).includes('1.25 / ')) throw new Error('"scratch that" on a fresh card reversed the water');
    // The card had no earlier version left, so any "Undone: …" means an unrelated earlier change was reversed.
    if (/Undone/.test(s2.said)) throw new Error(`"scratch that" reversed an earlier change: "${s2.said}"`);
    if (await p.$('[aria-label="Food card"]')) await turn('no');
    await p.waitForFunction(() => !document.querySelector('[aria-label="Food card"]'), { timeout: 8000 });
    t.ok('a yes with a correction fixes the card; "scratch that" stays on the card', `fixed to 304, stepped back to 229, then "${s2.said.slice(0, 60)}"`);
  });

  await t.step('refused: reset and calorie target', async () => {
    const kcal = await p.evaluate(() => (document.body.innerText.match(/(\d[\d,]*) kcal left/) || [])[1]);
    await turn('reset everything');
    await turn('set my calories to 1500');
    if ((await p.evaluate(() => localStorage.getItem('macrosnap.geminiApiKey'))) !== 'test-key-not-real') throw new Error('the AI key changed');
    if (!(await screenHas('Porridge today'))) throw new Error('a meal disappeared from Today');
    const after = await p.evaluate(() => (document.body.innerText.match(/(\d[\d,]*) kcal left/) || [])[1]);
    if (kcal !== after) throw new Error(`kcal left changed: ${kcal} → ${after}`);
    t.ok('refused: reset and calorie target', 'out-of-catalogue actions dropped; key, meals and target unchanged');
  });

  await t.step('delete needs a spoken yes', async () => {
    const d0 = dialogs.length;
    if (!(await screenHas('Porridge today'))) throw new Error('Today does not show Porridge today to begin with');
    const q = await turn('delete my porridge');
    if (!/porridge today/i.test(q.said)) throw new Error(`no delete question: "${q.said}"`);
    await sleep(800);
    if (!(await screenHas('Porridge today'))) throw new Error('deleted without a yes');
    const n = await turn('no');
    if (n.plannerCalls !== 0) throw new Error('a plain no went to the AI');
    await sleep(500);
    if (!(await screenHas('Porridge today'))) throw new Error('deleted after a no');
    await turn('delete my porridge');
    const y = await turn('yes');
    if (y.plannerCalls !== 0) throw new Error('a plain yes went to the AI');
    const end = Date.now() + 8000;
    while ((await screenHas('Porridge today')) && Date.now() < end) await sleep(250);
    if (await screenHas('Porridge today')) throw new Error('Today still shows Porridge today after the yes');
    if (dialogs.length !== d0) throw new Error(`a browser dialog opened: ${dialogs.slice(d0).join(' / ')}`);
    t.ok('delete needs a spoken yes', 'asked; no kept it; yes deleted it; no browser dialog');
  });

  await t.step('stop closes voice', async () => {
    await p.waitForFunction(() => !!window.__rec.active && !window.__tts.speaking, { timeout: 15000 });
    const before = count('planner');
    await p.evaluate(() => window.__hear('stop'));
    await p.waitForFunction(() => !document.querySelector('[aria-label="Voice assistant"]'), { timeout: 8000 });
    await sleep(500);
    const [active, held] = await p.evaluate(() => [!!window.__rec.active, window.__wake.held]);
    if (active) throw new Error('the mic stayed on');
    if (held) throw new Error('the screen wake lock is still held');
    if (count('planner') !== before) throw new Error('stop went to the AI');
    await invariants('stop');
    t.ok('stop closes voice', 'sheet closed, mic off, no AI call');
  });

  let snap1 = null;
  await t.step('saved data matches what was said', async () => {
    snap1 = await snapshot();
    const todayMeals = snap1.meals.filter((m) => m.day === TODAY);
    const two = todayMeals.find((m) => m.title === 'Two eggs and toast');
    const three = todayMeals.find((m) => m.title === 'Three eggs and toast');
    if (!two || Math.round(two.calories) !== 229 || two.category !== 'breakfast') throw new Error(`breakfast: ${JSON.stringify(two)}`);
    if (!three || Math.round(three.calories) !== 304 || three.category !== 'lunch') throw new Error(`lunch: ${JSON.stringify(three)}`);
    if (snap1.meals.some((m) => m.title === 'Porridge today')) throw new Error('Porridge today still saved');
    if (todayMeals.some((m) => m.category === 'snack')) throw new Error(`a snack was saved: ${JSON.stringify(todayMeals.filter((m) => m.category === 'snack'))}`);
    if (snap1.meals.filter((m) => /^Porridge \d$/.test(m.title)).length !== 3) throw new Error('older porridge meals were touched');
    const water = (snap1.water.find((w) => w.day === TODAY) || {}).ml;
    if (water !== 1250) throw new Error(`water today ${water} ml`);
    const w = snap1.weights.find((x) => x.day === TODAY);
    if (!w || Math.abs(w.weight_kg - 72.5748) > 0.01) throw new Error(`weight today ${JSON.stringify(w)}`);
    const entries = snap1.extra.tracker_entries || [];
    const g = entries.find((e) => e.tracker === 'glucose' && e.day === TODAY);
    if (!g || Math.abs(g.value - 5.6) > 0.001) throw new Error(`glucose ${JSON.stringify(g)}`);
    const doses = snap1.extra.med_doses || [];
    if (doses.length !== 1 || doses[0].dose_mg !== 0.5) throw new Error(`doses ${JSON.stringify(doses)}`);
    const sets = snap1.workoutSets || [];
    if (sets.length !== 1 || !/bench press/i.test(sets[0].exercise_name) || sets[0].weight_kg !== 80 || sets[0].reps !== 8) throw new Error(`sets ${JSON.stringify(sets)}`);
    const shop = snap1.extra.shopping_items || [];
    if (!shop.some((s) => /milk/i.test(s.name))) throw new Error(`shopping ${JSON.stringify(shop)}`);
    if (snap1.profile.calorie_target !== 2410) throw new Error(`calorie target ${snap1.profile.calorie_target}`);
    t.ok('saved data matches what was said', 'meals 229/304 kcal, porridge deleted, water 1250 ml, 72.57 kg, glucose 5.6, one 0.5 mg dose, 80 kg × 8, milk, target unchanged');
  });

  await t.step('undo by voice and by tap', async () => {
    await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await t.has('kcal left', 15000);
    await t.has('1.25 / ');
    await openVoice();
    // Spoken undo of water.
    await turn('log 500 ml of water');
    await t.has('1.75 / ', 8000);
    const u = await turn('undo');
    if (u.plannerCalls !== 0) throw new Error('undo went to the AI');
    await t.has('1.25 / ', 8000);
    // Water taken off (one 250 ml glass), then that undone.
    await turn('take a glass of water off');
    await t.has('1.00 / ', 8000);
    await turn('undo');
    await t.has('1.25 / ', 8000);
    // Tapped Undo of a sleep entry.
    await turn('I slept 8 hours last night');
    await (await lastUndo()).click();
    await t.has('Undone', 8000);
    // Spoken undo of a fast, a set and the units.
    await turn('start a fast');
    await turn('undo');
    await turn('bench press 80 kilos for 8', { expect: '80' });
    await turn('undo');
    await turn('use pounds');
    await p.waitForFunction(() => localStorage.getItem('macrosnap.weightUnit') === 'lb', { timeout: 5000 });
    await turn('undo');
    await p.waitForFunction(() => localStorage.getItem('macrosnap.weightUnit') !== 'lb', { timeout: 5000 });
    // A yes the planner reads ("sure go ahead"), then a spoken undo of the meal it saved.
    await turn('I had two eggs and toast for dinner');
    await t.has('229 kcal', 15000);
    const describes = count('describe');
    const s = await turn('sure go ahead');
    if (s.plannerCalls !== 1 || count('describe') !== describes) throw new Error(`sure go ahead: ${s.plannerCalls} planner, ${count('describe') - describes} describe`);
    await p.waitForFunction(() => !document.querySelector('[aria-label="Food card"]'), { timeout: 8000 });
    await turn('undo');
    await invariants('undo');
    await closeVoice();
    t.ok('undo by voice and by tap', 'water added and taken off, sleep (tap), fast, set, units, a meal saved by the planner’s yes');
  });

  await t.step('a screen opens by voice', async () => {
    await openVoice();
    await turn('open my saved meals');
    await p.waitForFunction(() => location.pathname === '/search' && !document.querySelector('[aria-label="Voice assistant"]'), { timeout: 8000 });
    await t.has('Morning coffee', 10000); // the saved meal from the sample history, on the Saved panel
    const savedPanel = '[aria-label="Auto-log every day"]'; // only the Saved panel has it
    await p.waitForSelector(savedPanel, { timeout: 5000 });
    // The Add tab stays mounted: after a panel is tapped by hand, the same request (the same link) must switch back.
    await t.clickText('Recent');
    await p.waitForFunction((s) => !document.querySelector(s), { timeout: 5000 }, savedPanel);
    await openVoice();
    await turn('open my saved meals');
    await p.waitForFunction(() => !document.querySelector('[aria-label="Voice assistant"]'), { timeout: 8000 });
    await p.waitForSelector(savedPanel, { timeout: 8000 });
    t.ok('a screen opens by voice', 'open_screen add_saved → /search?mode=saved, sheet closed, saved meals listed; asked again after tapping Recent, Saved shows again');
  });

  // Batch 3: the report applies ?range= on arrival, then takes it off the route.
  await t.step('report_30 opens on 30 days', async () => {
    await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await t.has('kcal left', 15000);
    await openVoice();
    await turn('show my report for the last 30 days');
    await p.waitForFunction(() => location.pathname === '/report' && !document.querySelector('[aria-label="Voice assistant"]'), { timeout: 8000 });
    await t.has('of 30 days logged', 10000); // the range chips always read "30 days"; this line counts the period shown
    await p.waitForFunction(() => !location.search.includes('range='), { timeout: 5000 });
    t.ok('report_30 opens on 30 days', 'open_screen report_30 → /report on 30 days, ?range= taken off the route');
  });

  // The export screen makes the file asked for once on arrival; the web shares only from a tap, so it waits behind
  // Save or share.
  await t.step('export_diary starts the diary', async () => {
    await openVoice();
    await turn('export my food diary');
    await p.waitForFunction(() => location.pathname === '/export' && !document.querySelector('[aria-label="Voice assistant"]'), { timeout: 8000 });
    const first = new Date();
    first.setDate(first.getDate() - 29); // the screen's default 30 days, counted by calendar day as day.ts addDays does
    await t.has(`macrosnap-food-diary-${dayKey(first)}-to-${TODAY}.csv`, 15000);
    await t.has('Save or share', 5000);
    await p.waitForFunction(() => !location.search.includes('kind='), { timeout: 5000 });
    t.ok('export_diary starts the diary', 'open_screen export_diary → /export, the 30-day food diary made at once with Save or share, ?kind= taken off the route');
  });

  // Batch 3: the nutrient report opens the group asked for (?group=), then takes it off the route.
  await t.step('nutrients_minerals opens minerals', async () => {
    await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await t.has('kcal left', 15000);
    await openVoice();
    await turn('what minerals am I low on');
    await p.waitForFunction(() => location.pathname === '/nutrients' && !document.querySelector('[aria-label="Voice assistant"]'), { timeout: 8000 });
    await t.has('Elements your body needs in small amounts', 10000); // the Minerals score's text, shown only while it is open
    await p.waitForFunction(() => !location.search.includes('group='), { timeout: 5000 });
    t.ok('nutrients_minerals opens minerals', 'open_screen nutrients_minerals → /nutrients with Minerals open, ?group= taken off the route');
  });

  // Batch 3: the corner is saved while the bubble is hidden under the sheet; the bubble moves there once the sheet closes.
  await t.step('bubble moves by voice', async () => {
    await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await t.has('kcal left', 15000);
    const corner = async () => {
      const el = await p.waitForSelector('[aria-label="Open AI assistant"]', { timeout: 8000 });
      await sleep(1200); // the spring settles
      const b = await el.boundingBox();
      const [w, h] = await p.evaluate(() => [window.innerWidth, window.innerHeight]);
      return `${b.y + b.height / 2 < h / 2 ? 't' : 'b'}${b.x + b.width / 2 < w / 2 ? 'l' : 'r'}`;
    };
    const first = await corner();
    if (first !== 'br') throw new Error(`the bubble started at ${first}, not bottom right`);
    await openVoice();
    await turn('move the bubble to the top left');
    await closeVoice();
    const moved = await corner();
    if (moved !== 'tl') throw new Error(`after "move the bubble to the top left" it sits at ${moved}`);
    await openVoice();
    await turn('move the bubble to the bottom right');
    await closeVoice();
    const back = await corner();
    if (back !== 'br') throw new Error(`after "move the bubble to the bottom right" it sits at ${back}`);
    t.ok('bubble moves by voice', 'set_appearance bubble_tl → top left once the sheet closes; bubble_br → bottom right again');
  });

  await t.step('typed message', async () => {
    await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await t.has('kcal left', 15000);
    await openVoice();
    await t.clickLabel('Type instead');
    const input = await p.waitForSelector('[aria-label="Voice message"]', { timeout: 5000 });
    await input.type('log 500 ml of water');
    await t.clickLabel('Send');
    await t.has('1.75 / ', 10000);
    await (await lastUndo()).click();
    await t.has('1.25 / ', 8000);
    await closeVoice();
    t.ok('typed message', 'typed water logged, Undo tap reverted it');
  });

  // The "Ask AI" home-screen shortcut is macrosnap://coach?voice=1. On the web a deep link is always a fresh load, so
  // the coach screen replaces itself with Today under the open sheet.
  await t.step('the Ask AI shortcut opens voice, not the coach', async () => {
    await p.goto(BASE + '/coach?voice=1', { waitUntil: 'domcontentloaded' });
    await p.waitForSelector('[aria-label="Voice assistant"]', { timeout: 15000 });
    await p.waitForFunction(() => location.pathname !== '/coach', { timeout: 8000 });
    await closeVoice();
    await t.has('kcal left', 10000);
    t.ok('the Ask AI shortcut opens voice, not the coach', 'sheet open over Today; the coach screen left');
  });

  // A "Try saying" example that would log something only fills the text box: the weigh-in leaves the number to the
  // person, with the caret after "I weigh ". No AI call, nothing saved.
  await t.step('a Try saying example fills the text box', async () => {
    await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await t.has('kcal left', 15000);
    await openVoice();
    const before = count('planner');
    const chip = (await p.evaluate(() => document.body.innerText.includes('I weigh 160'))) ? 'I weigh 160' : 'I weigh 72.4';
    await t.clickText(chip);
    const input = await p.waitForSelector('[aria-label="Voice message"]', { timeout: 5000 });
    await p.waitForFunction(() => document.activeElement && document.activeElement.getAttribute('aria-label') === 'Voice message', { timeout: 5000 });
    const st = await input.evaluate((el) => ({ value: el.value, start: el.selectionStart, end: el.selectionEnd }));
    if (st.value !== 'I weigh ') throw new Error(`the text box has "${st.value}"`);
    if (st.start !== st.value.length || st.end !== st.value.length) throw new Error(`caret at ${st.start}-${st.end}, not after "I weigh "`);
    await sleep(600);
    if (count('planner') !== before) throw new Error('the example went to the planner');
    await closeVoice();
    t.ok('a Try saying example fills the text box', `"${chip}" → text box "I weigh " focused, caret at the end, no planner call`);
  });

  await t.step('undos are saved', async () => {
    const snap2 = await snapshot();
    const water = (snap2.water.find((w) => w.day === TODAY) || {}).ml;
    if (water !== 1250) throw new Error(`water today ${water} ml`);
    const sleepToday = (snap2.extra.tracker_entries || []).filter((e) => e.tracker === 'sleep' && e.day === TODAY);
    if (sleepToday.length) throw new Error(`sleep not undone: ${JSON.stringify(sleepToday)}`);
    const open = (snap2.extra.fasts || []).filter((f) => f.end_ts === null || f.end_ts === undefined);
    if (open.length) throw new Error(`fast not undone: ${JSON.stringify(open)}`);
    if ((snap2.extra.fasts || []).length !== (snap1.extra.fasts || []).length) throw new Error('fast rows changed');
    if ((snap2.workoutSets || []).length !== 1) throw new Error(`sets ${JSON.stringify(snap2.workoutSets)}`);
    if (snap2.meals.some((m) => m.day === TODAY && m.category === 'dinner')) throw new Error('dinner not undone');
    if (snap2.meals.length !== snap1.meals.length) throw new Error(`meal count ${snap1.meals.length} → ${snap2.meals.length}`);
    t.ok('undos are saved', 'water back to 1250 ml, no sleep today, no new fast, one set, no dinner');
  });

  await t.finish();
})();
