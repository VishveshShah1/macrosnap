const W = require('./world');
const real = {
  executeAction: async (action, env, pending) => { W.exec.push({ action, pending }); return W.execImpl ? W.execImpl(action, env, pending) : { ok: true }; },
  confirmPending: async (p) => { W.confirms++; if (p.kind === 'confirm') return p.run(); return { ok: true, clearPending: true, changed: true, say: 'Added 236 calories to breakfast.', chip: { id: 'chip-' + W.confirms, kind: 'food', title: 'Logged Eggs', undo: async () => { W.undos++; } } }; },
  cancelPending: () => { W.cancels++; return { ok: true, clearPending: true, say: 'I left it.' }; },
  fixPendingFood: async (p, c) => ({ ok: true, pending: { ...p, id: p.id + '-fix', previous: [...p.previous, p.analysis] }, say: 'Fixed: ' + c }),
  openFullCard: () => ({ ok: true, navigate: '/review', clearPending: true, handOff: true, say: 'Opening the full card.' }),
  summarisePending: (p) => ({ kind: p.kind, text: 'card' }),
  pendingQuestion: (p) => (p.kind === 'confirm' ? p.question : 'Should I add this to breakfast?'),
  prepareActions: async () => {},
};
exports.actionsModule = real;
