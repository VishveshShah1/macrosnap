// Review check joins-4 (the controller's part): an undo that resolves false deliberately did nothing (things changed
// since). It is not reported as "Undone", its chip is not marked undone and loses its Undo, and the app says so with an
// echo-safe line. A spoken "undo" stops there (it does not reach for an older chip the person may not mean); the next
// "undo" reverses the chip before it. A tapped Undo shows the same line as a notice.
// Run from macrosnap/: node e2e/unit.js e2e/review/joins-4-controller.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { V, W, L, ok, tick, waitFor, view, act, end, latestAssistant, done } = require('../voicemode/harness');

const CHANGED = 'That changed since, so I left it.';

async function say(heard) {
  const n = W.sessions.length;
  end(heard);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}
const chip = (id) => view().turns.flatMap((t) => t.chips).find((c) => c.id === id);

(async () => {
  ok('the line passes the echo check', !L.hasLocalIntentPhrase(CHANGED));
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length === 1, 4000);
  await tick(5);

  let waterUndos = 0;
  let weightUndos = 0;
  W.plans.push({ say: '', actions: [act('add_water', { amount: 500, unit: 'ml' }), act('log_weight', { amount: 72.4, unit: 'kg' })], notes: [] });
  W.execImpl = (a) =>
    a.type === 'add_water'
      ? { ok: true, changed: true, say: 'Added 500 ml.', chip: { id: 'water', kind: 'water', title: 'Water +500 ml', undo: async () => { waterUndos++; } } }
      : // The weight was edited by hand since: its undo leaves it alone.
        { ok: true, changed: true, say: 'Logged 72.4 kilos.', chip: { id: 'weight', kind: 'body', title: 'Weight 72.4 kg', undo: async () => { weightUndos++; return false; } } };
  await say('500 ml of water and I weigh 72.4');

  const bumps = W.bumps;
  await say('undo');
  const reply = latestAssistant(view()).text;
  ok('a spoken undo that changed nothing says so', reply === CHANGED && W.spoken.at(-1) === CHANGED, { reply, spoken: W.spoken.at(-1) });
  ok('its chip is not undone and has no Undo left', !!chip('weight') && !chip('weight').undone && !chip('weight').undo, chip('weight') && { undone: chip('weight').undone, hasUndo: !!chip('weight').undo });
  ok('it stopped there: the older chip was not reversed', waterUndos === 0 && weightUndos === 1, { waterUndos, weightUndos });
  ok('nothing to refresh', W.bumps === bumps);
  await say('undo');
  ok('the next "undo" reverses the chip before it', waterUndos === 1 && /^Undone: Water/.test(W.spoken.at(-1)), { waterUndos, spoken: W.spoken.at(-1) });

  // A tapped Undo on a chip whose undo finds things changed.
  W.plans.push({ say: '', actions: [act('start_rest', { amount: 90, unit: 's' })], notes: [] });
  W.execImpl = () => ({ ok: true, say: 'Resting for 1:30.', chip: { id: 'rest', kind: 'gym', title: 'Rest 1:30', undo: async () => false } });
  await say('start a 90 second rest');
  V.undoChip('rest');
  await tick(20);
  ok('a tapped Undo that changed nothing shows the line', view().notice === CHANGED, view().notice);
  ok('and that chip is not marked undone', !!chip('rest') && !chip('rest').undone && !chip('rest').undo);

  V.closeVoice();
  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
