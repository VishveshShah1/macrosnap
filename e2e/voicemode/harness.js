// Drives the real src/lib/voiceMode.ts with fakes for everything it calls. Run through e2e/unit.js's loader:
//   FAKE_OS=web|android node e2e/unit.js <this file>
const path = require('path');
const Module = require('module');
const F = path.join(__dirname, 'fakes');
const W = require('./fakes/world');
const SRC = path.resolve(process.cwd(), 'src');
const MISC = ['aiReady', 'dataVersion', 'guards', 'keepAwake', 'kv', 'restAlert', 'settings', 'workout'];
const prev = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (request === 'react-native') return path.join(F, 'react-native.js');
  if (request === 'expo-router') return path.join(F, 'expo-router.js');
  if (request === 'react') return path.join(F, 'react.js');
  const out = prev.call(this, request, parent, ...rest);
  const rel = path.relative(path.join(SRC, 'lib'), out).replace(/\.(ts|tsx)$/, '');
  if (rel === 'voice') return path.join(F, 'voice.js');
  if (rel === 'speech') return path.join(F, 'speech.js');
  if (rel === 'assistant') return path.join(F, 'assistant.js');
  if (rel === 'assistantActions') return path.join(F, 'assistantActions.js');
  if (MISC.includes(rel)) return path.join(F, 'misc.js');
  return out;
};

const V = require(path.join(SRC, 'lib', 'voiceMode.ts'));
const L = require(path.join(SRC, 'lib', 'assistantLogic.ts'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) pass++; else { fail++; console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra)); } };
const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));
async function waitFor(cond, ms = 15000) { const t0 = Date.now(); while (!cond()) { if (Date.now() - t0 > ms) return false; await tick(5); } return true; }
// The app's own local day key, as screens and actions use: a UTC date is already tomorrow from 18:00 in Alberta (UTC-6),
// which made a Log sets handle registered "today" look like a future day to gymActions (joins-3 failed every evening).
const today = require(path.join(SRC, 'lib', 'day.ts')).dayKey();
const act = (type, extra = {}) => ({ type, targetId: null, screen: null, text: null, name: null, meal: null, day: null, fromDay: null, amount: null, amount2: null, unit: null, time: null, on: null, option: null, ...extra });
const card = (id) => ({ kind: 'food', id, analysis: { dish_name: 'Eggs', items: [{ name: 'Egg', estimated_grams: 100, calories: 150, protein_g: 12, carbs_g: 1, fat_g: 10 }], confidence: 0.8, notes: null }, meal: 'breakfast', day: today, description: 'two eggs', guardWarnings: [], source: 'ai', notes: null, errorsAcknowledged: false, previous: [], askedTurn: 0, promptSpokenAt: 0 });
// The store's state, through its own hook (the fake React reads the snapshot directly).
const view = () => V.useVoiceModeView();
const lastSession = () => W.sessions[W.sessions.length - 1];
const end = (text, reason = text ? 'done' : 'silence') => { W.busy = null; lastSession().cb.onEnd(text, reason); };
const latestAssistant = (st) => [...st.turns].reverse().find((t) => t.role === 'assistant');

V.setVoiceBridge({ profile: { age: 17 }, targets: { calories: 2000, protein: 150, carbs: 250, fat: 70, notes: [], trainingDay: null, addedBack: 0 }, unit: 'kg', day: today, pathname: '/', refresh: async () => { W.refreshes++; }, setUnit: async () => {}, setDay: () => {} });

module.exports = { V, W, L, ok, tick, waitFor, view, act, card, end, lastSession, latestAssistant, today, done: () => { console.log(`${pass}/${pass + fail} passed`); process.exit(fail ? 1 : 0); } };
