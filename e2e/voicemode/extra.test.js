process.env.FAKE_OS = 'web';
const { V, W, ok, tick, waitFor, view, act, end, done } = require('./harness');

(async () => {
  // A failed open (ambiguous name) holds back the unnamed set: nothing lands on the old screen.
  V.openVoice({ source: 'bubble' });
  await tick(5);
  W.exec.length = 0;
  W.plans.push({ say: '', actions: [act('open_screen', { screen: 'exercise', name: 'bench' }), act('log_set', { text: '80 for 8' })], notes: [] });
  W.execImpl = (a) => (a.type === 'open_screen' ? { ok: false, say: 'Which one did you mean: Bench Press or Dumbbell Bench Press?' } : { ok: true, say: 'Logged.', changed: true });
  V.submitText('open bench and log 80 for 8');
  ok('turn done', await waitFor(() => view().phase === 'idle' && W.spoken.at(-1)?.includes('Which one')));
  ok('unnamed set not run after a failed open', !W.exec.some((e) => e.action.type === 'log_set'), W.exec.map((e) => e.action.type));
  // A successful open by name carries the name.
  W.exec.length = 0;
  W.plans.push({ say: '', actions: [act('open_screen', { screen: 'exercise', name: 'bench press' }), act('log_set', { text: '80 for 8' })], notes: [] });
  W.execImpl = (a) => (a.type === 'open_screen' ? { ok: true, navigate: '/log-exercise?id=5', chip: { id: 'o2', kind: 'open', title: 'Opened Bench Press', openHref: '/log-exercise?id=5' } } : { ok: true, say: 'Logged.', changed: true });
  V.submitText('open bench press and log 80 for 8');
  ok('named open carried', await waitFor(() => W.exec.find((e) => e.action.type === 'log_set')?.action.name === 'bench press'), W.exec.map((e) => e.action));
  await waitFor(() => !view().open);

  // No AI key: the listen started in the tap is cancelled, the key card shows, nothing is spoken.
  W.keyReady = false;
  const spokenBefore = W.spoken.length;
  V.openVoice({ source: 'bubble' });
  const s = W.sessions[W.sessions.length - 1];
  await tick(10);
  ok('no key: key card, mic cancelled, silent', view().needsKey && s.cancelled && W.spoken.length === spokenBefore && view().phase === 'idle');
  V.tapOrb();
  ok('orb does nothing on the key card', W.sessions[W.sessions.length - 1] === s);
  V.closeVoice();
  W.keyReady = true;

  // Web shortcut (/coach?voice=1): a page load is not a gesture, so it opens idle on "Tap to talk".
  const n = W.sessions.length;
  V.openVoice({ source: 'shortcut' });
  await tick(10);
  ok('web shortcut opens idle with no listen', view().open && view().phase === 'idle' && W.sessions.length === n);
  V.tapOrb();
  ok('tap then listens', W.sessions.length === n + 1);
  V.closeVoice();
  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
