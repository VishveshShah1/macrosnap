const W = require('./world');
exports.planTurn = async (input, signal) => {
  W.planCalls.push({ input, signal });
  const next = W.plans.shift();
  if (!next) throw new Error('no plan queued');
  if (next instanceof Error) throw next;
  return typeof next === 'function' ? next(input, signal) : next;
};
exports.spokenError = (e) => ({ say: e && e.name === 'AbortError' ? 'That took too long.' : "That didn't work. Please try again.", openKeys: false, fatal: false });
