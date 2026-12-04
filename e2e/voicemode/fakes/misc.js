const W = require('./world');
module.exports = {
  aiKeyReady: async () => W.keyReady,
  bumpDataVersion: () => { W.bumps++; }, useDataVersion: () => 0, getDataVersion: () => W.bumps,
  guardAnalysis: () => ({ warnings: [] }),
  setKeepScreenOn: async (on) => { W.keepAwake.push(on); },
  kv: { get: async () => null, set: async () => {}, remove: async () => {} },
  // restAlert: a rest the check sets (W.restNow) and the listeners voiceMode registers (W.fireRest() calls them).
  activeRest: () => W.restNow ?? null,
  onRestChange: (fn) => { (W.restListeners ||= []).push(fn); return () => {}; },
  getRestSeconds: async () => 120,
  getActiveSession: async () => null,
};
