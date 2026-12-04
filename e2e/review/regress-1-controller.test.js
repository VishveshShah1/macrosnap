// Review check regress-1 (the controller's side): the Scan tab is a pause route. Hands-free pauses there (the mic is
// never live with the bar hidden), the bar steps aside, and listening resumes on leaving the tab.
// Run from macrosnap/: node e2e/unit.js e2e/review/regress-1-controller.test.js
process.env.FAKE_OS = 'android';
const { V, W, ok, waitFor, view, done } = require('../voicemode/harness');

(async () => {
  V.openVoice({ source: 'bubble' });
  ok('setup: listening', await waitFor(() => W.sessions.length === 1, 4000));
  V.setHandsFree(true);
  ok('setup: hands-free docked', view().handsFree && view().docked);
  ok('/scan is a pause route (the bar is not drawn there)', V.isVoicePauseRoute('/scan'));
  const live = W.sessions[W.sessions.length - 1];
  V.setVoiceRoute('/scan');
  ok('on the Scan tab hands-free pauses and the mic stops', view().phase === 'paused' && live.cancelled, { phase: view().phase });
  ok('still on (docked) for when the person comes back', view().open && view().handsFree && view().docked);
  const n = W.sessions.length;
  V.setVoiceRoute('/');
  ok('leaving the Scan tab resumes listening', await waitFor(() => W.sessions.length > n && view().phase === 'listening', 3000), { phase: view().phase });
  V.closeVoice();
  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
