// Review check joins-4: an Undo that deliberately does nothing (its guard sees the state changed since) must not be
// reported as done. DoneChip.undo resolves void either way, so runChipUndo marks the chip undone and the reply says
// "Undone: …" although nothing was reversed. Here with the real gymActions start_rest chip, whose undo skips once
// the rest has run out (logWeight, endFast, side effects and stop_rest skip the same way).
// Run from macrosnap/:  node e2e/unit.js e2e/review/joins-4.test.js
process.env.FAKE_OS = 'android';
const { H, store } = require('./joins-gym.js');
const { V, W, ok, tick, waitFor, view, act, end, done, latestAssistant } = H;

const restChip = () => {
  for (const t of view().turns) for (const c of t.chips) if (c.title === 'Rest 1:30') return c;
  return null;
};

async function startRest() {
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n);
  W.plans.push({ say: 'Starting your rest.', actions: [act('start_rest', { amount: 90, unit: 's' })], notes: [] });
  const m = W.sessions.length;
  end('start a 90 second rest');
  await waitFor(() => W.sessions.length > m); // read back, listening again
}

(async () => {
  // Control: while the rest runs, "undo" really stops it and says so.
  await startRest();
  ok('control: the rest is running with an Undo chip', !!store.rest && !!restChip() && !!restChip().undo);
  let m = W.sessions.length;
  end('undo');
  await waitFor(() => W.sessions.length > m);
  ok('control: undo while it runs stops the rest and says "Undone: Rest 1:30."', store.rest === null && /Undone: Rest 1:30\./.test(latestAssistant(view()).text), { reply: latestAssistant(view()).text });
  V.closeVoice();
  await tick(20);

  // The rest has run out, then "undo": the guard skips, so nothing may be reported as undone.
  await startRest();
  store.rest.endsAt = Date.now() - 1000;
  m = W.sessions.length;
  end('undo');
  await waitFor(() => W.sessions.length > m);
  const reply = latestAssistant(view()).text;
  const chip = restChip();
  ok('an undo that skipped is not reported as "Undone: Rest 1:30."', !/Undone: Rest/.test(reply), { reply });
  ok('and its chip is not marked undone', !!chip && !chip.undone, { chip: chip && { undone: chip.undone, hasUndo: !!chip.undo } });
  V.closeVoice();
  await tick(20);
  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
