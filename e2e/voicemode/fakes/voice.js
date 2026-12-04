const W = require('./world');
exports.voiceSupported = () => true;
exports.voiceBusy = () => W.busy;
exports.onVoiceIdle = (cb) => { W.idle.add(cb); return () => W.idle.delete(cb); };
exports.ensureMicPermission = async () => W.micOk;
exports.startVoice = (cb, opts) => {
  const s = { cb, opts, cancelled: false, stopped: false, at: Date.now() };
  if (opts?.owner === 'assistant' && W.busy === 'screen') return Promise.resolve(null);
  W.sessions.push(s); W.busy = opts?.owner ?? 'screen';
  return Promise.resolve({ stop() { s.stopped = true; }, cancel() { s.cancelled = true; if (W.sessions[W.sessions.length - 1] === s) W.busy = null; } });
};
