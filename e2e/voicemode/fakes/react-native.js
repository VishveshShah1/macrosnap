const W = require('./world');
class Value { constructor(v) { this.v = v; } setValue(v) { this.v = v; } interpolate() { return this; } }
module.exports = {
  Animated: { Value, timing: () => ({ start() {} }) },
  AppState: { currentState: 'active', addEventListener: (_e, cb) => { W.appStateCb = cb; return { remove() {} }; } },
  Platform: { get OS() { return W.os; }, select: (o) => o[W.os] ?? o.default },
};
