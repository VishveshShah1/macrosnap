// Voice batch 2b (docs/voice/BATCH2.md, coverage-12): "Rest's over." said when a rest runs out while the sheet or the
// hands-free bar shows, between turns, through the REAL controller (the voicemode harness). Never for a rest stopped
// early or replaced by the next set's, never with the sheet closed, never over the person mid-sentence or a reply that
// is playing; a listen that was running starts again after it, and its echo can't answer a waiting question.
// Run from macrosnap/: FAKE_OS=web node e2e/unit.js e2e/review/batch2-rest.test.js      (FAKE_OS=android too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { V, W, L, ok, tick, waitFor, view, act, end, lastSession, done } = require('../voicemode/harness');

const LINE = V.REST_OVER_LINE;
const fire = () => (W.restListeners || []).forEach((fn) => fn());
const restFor = async (ms) => {
  W.restNow = { endsAt: Date.now() + ms, label: null };
  fire(); // started
  await tick(ms + 15);
  W.restNow = null;
  fire(); // ran out
  await tick(30);
};
const saidCount = () => W.spoken.filter((x) => x === LINE).length;

async function fresh() {
  V.closeVoice();
  await tick(5);
  W.plans.length = 0;
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
}

(async () => {
  ok('the line is echo-safe', !L.hasLocalIntentPhrase(LINE) && !L.hasLocalIntentPhrase(L.forSpeech(LINE)), LINE);
  ok('the controller listens for rest changes', (W.restListeners || []).length >= 1);

  // 1. Listening between turns: said, and the listen starts again after it.
  await fresh();
  ok('setup: listening', view().phase === 'listening');
  let before = saidCount();
  const sessions = W.sessions.length;
  const listen = lastSession();
  await restFor(20);
  ok('1: a rest that ran out is said', saidCount() === before + 1, W.spoken.slice(-2));
  ok('1: the listen that was running was cancelled first', listen.cancelled === true);
  await waitFor(() => W.sessions.length > sessions, 3000);
  ok('1: and listening starts again after it', W.sessions.length > sessions && view().phase === 'listening');

  // 2. Stopped early: nothing said.
  before = saidCount();
  W.restNow = { endsAt: Date.now() + 60_000, label: null };
  fire();
  W.restNow = null;
  fire();
  await tick(30);
  ok('2: a rest stopped early is not said', saidCount() === before);

  // 3. Replaced by the next set's rest: nothing said.
  W.restNow = { endsAt: Date.now() + 20, label: null };
  fire();
  await tick(35);
  W.restNow = { endsAt: Date.now() + 90_000, label: null };
  fire();
  await tick(20);
  ok('3: a rest replaced by the next one is not said', saidCount() === before);
  W.restNow = null;
  fire();

  // 4. The person mid-sentence: not said over them.
  await fresh();
  lastSession().cb.onText('eighty kilos for');
  await tick(5);
  before = saidCount();
  await restFor(20);
  ok('4: never said over the person mid-sentence', saidCount() === before && view().phase === 'listening');
  end('');
  await tick(20);

  // 5. A reply playing: not said over it.
  await fresh();
  W.autoFinishSpeech = false;
  W.plans.push({ say: 'Here is a long answer about your protein today.', actions: [], notes: [] });
  end('how much protein do I have left');
  await waitFor(() => view().phase === 'speaking', 3000);
  before = saidCount();
  await restFor(20);
  ok('5: never said over a reply that is playing', saidCount() === before);
  W.autoFinishSpeech = true;
  if (W.speaking) {
    const r = W.speaking;
    W.speaking = null;
    r();
  }
  await tick(30);

  // 6. The sheet closed: nothing said.
  V.closeVoice();
  await tick(10);
  before = saidCount();
  await restFor(20);
  ok('6: nothing said with the sheet closed', saidCount() === before);

  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
