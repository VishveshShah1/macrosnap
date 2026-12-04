// Shared state for the fakes, reachable from the harness.
const W = (globalThis.__W ||= {
  os: process.env.FAKE_OS || 'web',
  sessions: [], busy: null, idle: new Set(), micOk: true,
  spoken: [], speaking: null, autoFinishSpeech: true, stops: 0, primes: 0,
  pushes: [], refreshes: 0, bumps: 0, keepAwake: [], appStateCb: null,
  plans: [], planCalls: [], exec: [], execImpl: null, confirms: 0, cancels: 0, undos: 0,
  keyReady: true,
});
module.exports = W;
