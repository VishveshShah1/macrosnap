// Round-3 review check (fixreview-1 fix, undoNewestChip in voiceMode.ts): since the order fix, a spoken "undo" while a
// card waits reverses a write made after the card and says `Undone: ${chip.title}.` before the card's question (the
// same line was already said this way before the fix pass; the order fix makes the local "undo" reach it again). Chip
// titles carry raw names: the food and health executors pass the names they SAY through speakableName, but build the
// chip title from the raw words (`Symptom: ${text}`, `Deleted ${snap.title}`, `Logged ${title}`, a custom tracker's
// label...). So the app speaks a command word while a card waits:
//   "two eggs" (card) -> "I have no appetite" (symptom chip "Symptom: no appetite") -> "undo"
//   => spoken "Undone: Symptom: no appetite. Should I add this to breakfast?" (hasLocalIntentPhrase is true: "no").
// MSG's own rule: "Anything spoken while something waits has no yes/no/undo/stop word in it."
// Controls: the symptom is undone and the card still waits, asked last; a plain title ("Water +250 ml") is said as is.
// Run from macrosnap/: node e2e/unit.js e2e/review/round3-undo-title.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { V, W, L, ok, tick, waitFor, view, act, card, end, done } = require('../voicemode/harness');

async function say(heard) {
  const n = W.sessions.length;
  end(heard);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

async function openFresh() {
  W.plans.length = 0;
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
}

const QUESTION = 'Should I add this to breakfast?';
let chipSeq = 0;

async function undoAfterWrite(title, kind) {
  await openFresh();
  const undone = { n: 0 };
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-eggs'), say: 'Eggs: 150 calories.' });
  await say('two eggs');
  W.plans.push({ say: '', actions: [kind === 'health' ? act('log_side_effect', { name: 'no appetite' }) : act('add_water', { amount: 1, unit: 'glass' })], notes: [] });
  W.execImpl = () => ({
    ok: true,
    changed: true,
    say: kind === 'health' ? 'Noted appetite in your symptoms.' : 'Added 250 ml.',
    chip: { id: `chip-round3-title-${++chipSeq}`, kind, title, undo: async () => { undone.n++; } },
  });
  await say(kind === 'health' ? 'I have no appetite' : 'and a glass of water');
  await say('undo');
  const spoken = W.spoken.at(-1) || '';
  const result = { undone: undone.n, pending: view().pending?.id ?? null, spoken };
  V.closeVoice();
  return result;
}

(async () => {
  // The executor's chip title for a symptom said in the person's own words (GLP-1 mode off): `Symptom: ${text}`.
  const r = await undoAfterWrite('Symptom: no appetite', 'health');
  ok('setup: "undo" reversed the symptom logged after the card, and the card still waits', r.undone === 1 && r.pending === 'food-eggs', r);
  ok('control: the card question is asked last', r.spoken.trim().endsWith(QUESTION), r.spoken);
  ok('nothing spoken while the card waits has a yes/no/undo/stop phrase (the raw chip title)', !L.hasLocalIntentPhrase(r.spoken), r.spoken);

  const c = await undoAfterWrite('Water +250 ml', 'water');
  ok('control: a plain title is said as is, with no command word', c.undone === 1 && /Water/.test(c.spoken) && !L.hasLocalIntentPhrase(c.spoken), c);
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
