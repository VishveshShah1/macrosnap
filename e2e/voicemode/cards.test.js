process.env.FAKE_OS = 'web';
const { V, W, L, ok, tick, waitFor, view, act, card, end, lastSession, latestAssistant, done } = require('./harness');
const A = require('./fakes/assistantActions').actionsModule;

(async () => {
  V.openVoice({ source: 'bubble' });
  await tick(5);

  // Error-level warning: the first yes re-reads the warning (same card), the next yes in a LATER session saves.
  const flagged = { ...card('food-w'), guardWarnings: [{ level: 'error', message: 'Calories look too low.' }] };
  let saves = 0;
  A.confirmPending = async (p) => {
    W.confirms++;
    if (p.kind === 'food' && p.guardWarnings.some((w) => w.level === 'error') && !p.errorsAcknowledged) return { ok: true, pending: { ...p, errorsAcknowledged: true, askedTurn: 0, promptSpokenAt: 0 }, say: 'Calories look too low.' };
    saves++;
    return { ok: true, clearPending: true, changed: true, say: 'Added.', chip: { id: 'chip-w', kind: 'food', title: 'Logged Eggs', undo: async () => {} } };
  };
  A.pendingQuestion = (p) => { if (p.kind === 'confirm') return p.question; const flaggedCard = p.guardWarnings.some((w) => w.level === 'error'); return !flaggedCard ? 'Should I add this to breakfast?' : p.errorsAcknowledged ? 'Should I still add this to breakfast?' : 'Calories look too low. Should I add this to breakfast?'; };
  W.plans.push({ say: '', actions: [act('log_food', { text: 'eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: flagged, say: 'Eggs: 50 calories.' });
  let n = W.sessions.length;
  end('two eggs');
  await waitFor(() => W.sessions.length === n + 1);
  n = W.sessions.length;
  end('yes');
  await waitFor(() => W.sessions.length === n + 1);
  let st = view();
  ok('first yes: warning re-read, same card kept, not saved', saves === 0 && st.pending?.id === 'food-w' && st.pending.errorsAcknowledged, { saves, p: st.pending?.id });
  ok('asks to save anyway, last', W.spoken.at(-1) === 'Calories look too low. Should I still add this to breakfast?', W.spoken.at(-1));
  ok('re-asked in this turn', st.pending.askedTurn === latestAssistant(st).id && st.pending.promptSpokenAt > 0);
  n = W.sessions.length;
  end('yes');
  await waitFor(() => W.sessions.length === n + 1);
  ok('second yes in a later session saves', saves === 1 && view().pending === null);

  // A planner confirm ("yes please, log it") passes the same gates as a local yes.
  W.plans.push({ say: '', actions: [act('log_food', { text: 'toast' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-c'), say: 'Toast: 80 calories.' });
  n = W.sessions.length;
  end('toast');
  await waitFor(() => W.sessions.length === n + 1);
  W.plans.push({ say: '', actions: [act('confirm')], notes: [] });
  n = W.sessions.length;
  end('sounds good, log that one please');
  await waitFor(() => W.sessions.length === n + 1);
  ok('planner confirm saved the card', saves === 2 && view().pending === null, { saves, spoken: W.spoken.at(-1) });

  // fix_food replaces the card (previous + 1); a spoken undo steps it back without the planner.
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-f'), say: 'Eggs: 150 calories.' });
  n = W.sessions.length;
  end('two eggs');
  await waitFor(() => W.sessions.length === n + 1);
  W.plans.push({ say: '', actions: [act('fix_food', { text: 'make it three eggs' })], notes: [] });
  n = W.sessions.length;
  end('make it three eggs');
  await waitFor(() => W.sessions.length === n + 1);
  st = view();
  ok('fixed card replaces the old one', st.pending?.id === 'food-f-fix' && st.pending.previous.length === 1, st.pending?.id);
  ok('no "replaced card" note on a fix', !W.spoken.at(-1).includes('earlier card'), W.spoken.at(-1));
  const plans = W.planCalls.length;
  n = W.sessions.length;
  end('undo');
  await waitFor(() => W.sessions.length === n + 1);
  st = view();
  ok('undo steps the card back', st.pending?.previous.length === 0 && W.planCalls.length === plans);
  ok('said back to the earlier card + question', W.spoken.at(-1) === 'Back to the earlier card. Should I add this to breakfast?', W.spoken.at(-1));
  n = W.sessions.length;
  end('no');
  await waitFor(() => W.sessions.length === n + 1);
  ok('spoken no cancels', view().pending === null);

  // Delete question: a planner confirm never resolves it; a local yes does.
  let deleted = 0;
  const question = { kind: 'confirm', id: 'del-1', question: 'Delete Porridge, 300 calories, from today?', askedTurn: 0, promptSpokenAt: 0, run: async () => { deleted++; return { ok: true, clearPending: true, changed: true, say: 'Deleted Porridge.', chip: { id: 'chip-d', kind: 'food', title: 'Deleted Porridge', undo: async () => {} } }; } };
  A.confirmPending = async (p) => (p.kind === 'confirm' ? p.run() : { ok: false });
  W.plans.push({ say: '', actions: [act('delete_meal', { name: 'porridge' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: question });
  n = W.sessions.length;
  end('delete the porridge');
  await waitFor(() => W.sessions.length === n + 1);
  ok('delete question asked last', W.spoken.at(-1).endsWith('Delete Porridge, 300 calories, from today?'), W.spoken.at(-1));
  W.plans.push({ say: '', actions: [act('confirm')], notes: [] });
  n = W.sessions.length;
  end('go ahead and get rid of it');
  await waitFor(() => W.sessions.length === n + 1);
  ok('planner confirm does not delete', deleted === 0 && view().pending?.id === 'del-1', { deleted });
  ok('re-asks', W.spoken.at(-1).includes(L.PLAN_NOTES.reask) && W.spoken.at(-1).endsWith('from today?'), W.spoken.at(-1));
  n = W.sessions.length;
  end('yes');
  await waitFor(() => W.sessions.length === n + 1);
  ok('local yes deletes', deleted === 1 && view().pending === null);

  // An echo of the app's own question is ignored once (no planner call), then the mic listens again.
  W.plans.push({ say: '', actions: [act('log_food', { text: 'tea' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-e'), say: 'Tea: 30 calories.' });
  A.pendingQuestion = () => 'Should I add this to breakfast?';
  n = W.sessions.length;
  end('a cup of tea');
  await waitFor(() => W.sessions.length === n + 1);
  const p2 = W.planCalls.length;
  n = W.sessions.length;
  end('should I add this to breakfast');
  await waitFor(() => W.sessions.length === n + 1);
  ok('echo ignored without a planner call', W.planCalls.length === p2);

  V.closeVoice();
  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
