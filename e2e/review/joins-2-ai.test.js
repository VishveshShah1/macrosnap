// Review check joins-2, the AI side: the AbortSignal the controller hands an action (ActionEnv.signal) must reach the
// provider and stop it. chat() / claudeChat / geminiChat honour a signal the way structured() does (no request once
// aborted, the fetch carries it, a cancelled call rejects with an error named 'AbortError', never the "could not reach"
// VisionApiError(0)); Gemini's fallback chain stops waiting and retrying once aborted; describeMeal and fixAnalysis pass
// their signal to structured() and never return a result after an abort. Callers that pass no signal (scans, the
// Describe panel, the review card's fix, the coach screen) behave exactly as before, Gemini chain included.
// fetch is stubbed; nothing reaches the network. Run from macrosnap/:  node e2e/unit.js e2e/review/joins-2-ai.test.js
const Module = require('module');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const LIB = path.join(ROOT, 'src/lib');

// Gemini's retry sleeps (1.2 s, 3 s) run 100x faster only where a check turns `fast` on.
const realSetTimeout = global.setTimeout;
let fast = false;
global.setTimeout = (fn, ms = 0, ...args) => realSetTimeout(fn, fast && ms >= 1000 ? Math.ceil(ms / 100) : ms, ...args);

// Faked for src/lib requests only: the key and model settings (no secure store) and, for aiFeatures, structured() and
// the USDA matcher (no model, no 2.3 MB food file).
const NAMES = ['./settings', './vision', './ai', './microMatch', './personal'];
const V = {};
for (const n of NAMES) {
  const f = `/virtual-joins2${n.slice(1)}.js`;
  V[n] = {};
  require.cache[f] = { id: f, filename: f, loaded: true, exports: V[n], children: [], paths: [] };
}
const resolve0 = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (V[request] && parent && parent.filename && parent.filename.startsWith(LIB + '/')) return `/virtual-joins2${request.slice(1)}.js`;
  return resolve0.call(this, request, parent, ...rest);
};

const C = require(path.join(LIB, 'claude.ts'));
const keyReads = { n: 0 };
const model = { id: 'claude-sonnet-5' };
const structuredReqs = [];
const hooks = { duringMatch: null };
const ESTIMATE = { dish_name: 'Eggs', confidence: 0.8, items: [{ name: 'Egg', estimated_grams: 100, calories: 143, protein_g: 12.6, carbs_g: 1, fat_g: 9.5 }], notes: '' };
Object.assign(V['./settings'], { getKeyForProvider: async () => { keyReads.n++; return 'test-key'; }, getVisionModelId: async () => model.id });
Object.assign(V['./vision'], { getModelSpec: (id) => ({ id, provider: id.startsWith('gemini') ? 'google' : 'anthropic' }) });
Object.assign(V['./ai'], { abortError: C.abortError, structured: async (req) => { structuredReqs.push(req); return ESTIMATE; } });
Object.assign(V['./microMatch'], { matchDescribedItems: async (items) => { if (hooks.duringMatch) await hooks.duringMatch(); return items; } });

const AI = require(path.join(LIB, 'ai.ts'));
const G = require(path.join(LIB, 'gemini.ts'));
const F = require(path.join(LIB, 'aiFeatures.ts'));

// fetch: each call is recorded; `respond` decides the answer (a status + body, or a promise that never settles unless
// the request's signal aborts it, the way fetch rejects on abort).
const fetches = [];
let respond = () => ({ status: 200, body: {} });
global.fetch = (url, init = {}) => {
  fetches.push({ url, init });
  const r = respond(init);
  if (r === 'hang') {
    return new Promise((_, reject) => {
      if (init.signal) init.signal.addEventListener('abort', () => reject(Object.assign(new Error('The operation was aborted.'), { name: 'AbortError' })));
    });
  }
  if (r === 'offline') return Promise.reject(new TypeError('Network request failed'));
  return Promise.resolve({ ok: r.status >= 200 && r.status < 300, status: r.status, json: async () => r.body });
};
const CLAUDE_OK = { status: 200, body: { content: [{ type: 'text', text: 'Protein is on track.' }] } };
const GEMINI_OK = { status: 200, body: { output_text: 'Protein is on track.' } };
const GEMINI_503 = { status: 503, body: { error: { message: 'The model is overloaded.' } } };
const CHAT = { system: 'You are the coach.', messages: [{ role: 'user', text: 'How is my protein?' }] };

let pass = 0;
let fail = 0;
const ok = (n, c, d = '') => { if (c) pass++; else { fail++; console.log(`FAIL ${n}${d ? ' — ' + (typeof d === 'string' ? d : JSON.stringify(d)) : ''}`); } };
/** The call's outcome, or { timeout } after 3 s (a request that ignores its signal never settles on its own). */
const settle = async (p, ms = 3000) => {
  let timer;
  const timeout = new Promise((resolve) => { timer = realSetTimeout(() => resolve({ timeout: true }), ms); });
  try {
    return await Promise.race([p.then((value) => ({ value }), (error) => ({ error })), timeout]);
  } finally {
    clearTimeout(timer);
  }
};
const isAbort = (r) => !!r.error && r.error.name === 'AbortError';
const aborted = () => { const c = new AbortController(); c.abort(); return c.signal; };

(async () => {
  // --- claudeChat
  fetches.length = 0;
  let r = await settle(C.claudeChat('test-key', 'claude-sonnet-5', { ...CHAT, signal: aborted() }));
  ok('claudeChat: already aborted rejects AbortError and sends nothing', isAbort(r) && fetches.length === 0, { error: r.error && r.error.name, fetches: fetches.length });

  let ac = new AbortController();
  respond = () => 'hang';
  fetches.length = 0;
  realSetTimeout(() => ac.abort(), 20);
  r = await settle(C.claudeChat('test-key', 'claude-sonnet-5', { ...CHAT, signal: ac.signal }));
  ok('claudeChat: the fetch carries the signal', fetches.length === 1 && fetches[0].init.signal === ac.signal);
  ok('claudeChat: aborted mid-request rejects AbortError, not "could not reach"', isAbort(r) && !(r.error instanceof Error && 'status' in r.error), { name: r.error && r.error.name, status: r.error && r.error.status });

  respond = () => 'offline';
  r = await settle(C.claudeChat('test-key', 'claude-sonnet-5', CHAT));
  ok('claudeChat without a signal: offline is still VisionApiError(0)', r.error && r.error.name === 'VisionApiError' && r.error.status === 0, { name: r.error && r.error.name, status: r.error && r.error.status });

  respond = () => CLAUDE_OK;
  fetches.length = 0;
  r = await settle(C.claudeChat('test-key', 'claude-sonnet-5', CHAT));
  const body = fetches[0] && JSON.parse(fetches[0].init.body);
  ok('claudeChat without a signal: unchanged request and answer', r.value === 'Protein is on track.' && fetches[0].init.signal === undefined && body && !('signal' in body) && body.output_config.effort === 'low' && body.max_tokens === 1500, { r, body });

  // --- geminiChat
  respond = () => GEMINI_OK;
  ac = new AbortController();
  fetches.length = 0;
  r = await settle(G.geminiChat('test-key', 'gemini-3.8-flash', { ...CHAT, signal: ac.signal }));
  ok('geminiChat: the fetch carries the signal', r.value === 'Protein is on track.' && fetches.length === 1 && fetches[0].init.signal === ac.signal, { r, n: fetches.length });

  fetches.length = 0;
  r = await settle(G.geminiChat('test-key', 'gemini-3.8-flash', { ...CHAT, signal: aborted() }));
  ok('geminiChat: already aborted rejects AbortError and sends nothing', isAbort(r) && fetches.length === 0, { name: r.error && r.error.name, n: fetches.length });

  // A 503 starts the 1.2 s retry wait; an abort during it must end the chain at once, with no more requests.
  respond = () => GEMINI_503;
  ac = new AbortController();
  fetches.length = 0;
  const t0 = Date.now();
  realSetTimeout(() => ac.abort(), 50);
  r = await settle(G.geminiChat('test-key', 'gemini-3.8-flash', { ...CHAT, signal: ac.signal }));
  const waited = Date.now() - t0;
  ok('geminiChat: an abort during the retry wait rejects AbortError at once', isAbort(r) && waited < 900, { name: r.error && r.error.name, waited });
  ok('geminiChat: and sends no request after the abort', fetches.length === 1, { n: fetches.length });

  ac = new AbortController();
  fetches.length = 0;
  const t1 = Date.now();
  realSetTimeout(() => ac.abort(), 50);
  r = await settle(G.geminiStructured('test-key', 'gemini-3.8-flash', { system: 's', parts: [{ type: 'text', text: 'x' }], schema: { type: 'object' }, toolName: 't', toolDescription: 'd', signal: ac.signal }));
  ok('geminiStructured (not quick): an abort during the retry wait rejects AbortError at once', isAbort(r) && Date.now() - t1 < 900 && fetches.length === 1, { name: r.error && r.error.name, n: fetches.length, waited: Date.now() - t1 });

  // Without a signal the whole chain runs as before: 3 models x 3 attempts, then the last 503.
  fast = true;
  fetches.length = 0;
  r = await settle(G.geminiChat('test-key', 'gemini-3.8-flash', CHAT));
  ok('geminiChat without a signal: the full fallback chain is unchanged (9 requests, 3 models)', r.error && r.error.status === 503 && fetches.length === 9 && new Set(fetches.map((f) => JSON.parse(f.init.body).model)).size === 3 && fetches.every((f) => f.init.signal === undefined), { n: fetches.length, status: r.error && r.error.status });
  fetches.length = 0;
  r = await settle(G.geminiStructured('test-key', 'gemini-3.8-flash', { system: 's', parts: [{ type: 'text', text: 'x' }], schema: { type: 'object' }, toolName: 't', toolDescription: 'd' }));
  ok('geminiStructured without a signal or quick: the full chain is unchanged', r.error && r.error.status === 503 && fetches.length === 9, { n: fetches.length });
  fetches.length = 0;
  r = await settle(G.geminiStructured('test-key', 'gemini-3.8-flash', { system: 's', parts: [{ type: 'text', text: 'x' }], schema: { type: 'object' }, toolName: 't', toolDescription: 'd', quick: true }));
  ok('geminiStructured quick: still one attempt', r.error && r.error.status === 503 && fetches.length === 1, { n: fetches.length });
  fast = false;

  // --- ai.chat (the coach's entry point)
  keyReads.n = 0;
  fetches.length = 0;
  r = await settle(AI.chat({ ...CHAT, signal: aborted() }));
  ok('chat(): already aborted rejects AbortError before reading the key or sending', isAbort(r) && keyReads.n === 0 && fetches.length === 0, { name: r.error && r.error.name, keyReads: keyReads.n, n: fetches.length });
  respond = () => CLAUDE_OK;
  ac = new AbortController();
  fetches.length = 0;
  r = await settle(AI.chat({ ...CHAT, signal: ac.signal }));
  ok('chat(): the signal reaches the Claude request', r.value === 'Protein is on track.' && fetches[0] && fetches[0].init.signal === ac.signal);
  model.id = 'gemini-3.8-flash';
  respond = () => GEMINI_OK;
  fetches.length = 0;
  r = await settle(AI.chat({ ...CHAT, signal: ac.signal }));
  ok('chat(): the signal reaches the Gemini request', r.value === 'Protein is on track.' && fetches[0] && fetches[0].init.signal === ac.signal);
  model.id = 'claude-sonnet-5';

  // --- describeMeal / fixAnalysis
  ac = new AbortController();
  structuredReqs.length = 0;
  r = await settle(F.describeMeal('two eggs', { signal: ac.signal }));
  ok('describeMeal passes its signal to structured()', !!r.value && structuredReqs[0] && structuredReqs[0].signal === ac.signal);
  structuredReqs.length = 0;
  r = await settle(F.describeMeal('two eggs'));
  ok('describeMeal without one: no signal, same result', !!r.value && r.value.result.items.length === 1 && structuredReqs[0] && structuredReqs[0].signal === undefined && structuredReqs[0].quick === undefined && structuredReqs[0].effort === undefined);
  ac = new AbortController();
  hooks.duringMatch = async () => ac.abort();
  r = await settle(F.describeMeal('two eggs', { signal: ac.signal }));
  ok('describeMeal aborted while matching rejects AbortError (no late card)', isAbort(r), { value: !!r.value, name: r.error && r.error.name });
  hooks.duringMatch = null;

  const items = [{ name: 'Egg', estimated_grams: 100, calories: 143, protein_g: 12.6, carbs_g: 1, fat_g: 9.5, macrosFromUsda: true }];
  ac = new AbortController();
  structuredReqs.length = 0;
  r = await settle(F.fixAnalysis({ title: 'Eggs', items, correction: 'make it three eggs', signal: ac.signal }));
  const fixText = structuredReqs[0] && structuredReqs[0].parts.map((p) => p.text || '').join(' ');
  ok('fixAnalysis passes its signal to structured() and keeps it out of the prompt', !!r.value && structuredReqs[0].signal === ac.signal && !/signal/i.test(fixText), fixText);
  structuredReqs.length = 0;
  r = await settle(F.fixAnalysis({ title: 'Eggs', items, correction: 'make it three eggs' }));
  ok('fixAnalysis without one (the review card): no signal', !!r.value && structuredReqs[0].signal === undefined);
  ac = new AbortController();
  hooks.duringMatch = async () => ac.abort();
  r = await settle(F.fixAnalysis({ title: 'Eggs', items, correction: 'make it three eggs', signal: ac.signal }));
  ok('fixAnalysis aborted while matching rejects AbortError', isAbort(r), { value: !!r.value });
  hooks.duringMatch = null;
  ac = new AbortController();
  V['./ai'].structured = async (req) => { structuredReqs.push(req); ac.abort(); return ESTIMATE; };
  r = await settle(F.fixAnalysis({ title: 'Eggs', items: [{ ...items[0], macrosFromUsda: false }], correction: 'no butter', signal: ac.signal }));
  ok('fixAnalysis (no USDA re-match) aborted as the answer arrives rejects AbortError', isAbort(r), { value: !!r.value });

  console.log(`${pass}/${pass + fail} passed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
