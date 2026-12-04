const W = require('./world');
exports.speak = (text) => { W.spoken.push(text); return new Promise((res) => { W.speaking = res; if (W.autoFinishSpeech) setTimeout(() => { if (W.speaking === res) { W.speaking = null; res(); } }, 5); }); };
exports.stopSpeaking = () => { W.stops++; if (W.speaking) { const r = W.speaking; W.speaking = null; r(); } };
exports.isSpeaking = () => !!W.speaking;
exports.primeSpeech = () => { W.primes++; };
exports.speechOutAvailable = () => true;
