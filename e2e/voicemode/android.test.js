process.env.FAKE_OS = 'android';
const { V, W, L, ok, tick, waitFor, view, act, card, end, lastSession, latestAssistant, done } = require('./harness');

(async () => {
  // Native first open: permission first, then the listen.
  V.openVoice({ source: 'bubble' });
  ok('no listen before the permission answer', W.sessions.length === 0);
  ok('listens after permission', await waitFor(() => W.sessions.length === 1));
  ok('assistant owner', lastSession().opts.owner === 'assistant' && lastSession().opts.single === true);

  // Hands-free on: keep-awake, docked (nothing waiting), replies forced on.
  V.setHandsFree(true);
  let st = view();
  ok('hands-free docked', st.handsFree && st.docked, { hf: st.handsFree, docked: st.docked });
  ok('keep-awake on', W.keepAwake.at(-1) === true);

  // A water log: refresh + bump once, then listening again (hands-free always).
  W.plans.push({ say: 'Adding your water.', actions: [act('add_water', { amount: 500, unit: 'ml' })], notes: [] });
  W.execImpl = () => ({ ok: true, say: 'Water today: 1.5 litres.', changed: true, chip: { id: 'w1', kind: 'water', title: 'Water +500 ml', undo: async () => { W.undos++; } } });
  const n1 = W.sessions.length;
  end('add 500 ml of water');
  ok('listens again', await waitFor(() => W.sessions.length === n1 + 1));
  ok('refresh + bump once', W.refreshes === 1 && W.bumps === 1, { r: W.refreshes, b: W.bumps });
  ok('still docked', view().docked);

  // A card in hands-free opens the sheet; once answered it folds back into the bar.
  W.plans.push({ say: '', actions: [act('log_food', { text: 'oats' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-h'), say: 'Oats: 300 calories.' });
  const n2 = W.sessions.length;
  end('a bowl of oats');
  ok('listening for the answer', await waitFor(() => W.sessions.length === n2 + 1));
  ok('sheet undocked for the card', !view().docked && view().pending?.id === 'food-h');
  end('yes');
  ok('confirmed', await waitFor(() => W.confirms === 1));
  ok('docked again after the answer', await waitFor(() => view().docked && view().pending === null), { docked: view().docked });

  // One stray word in hands-free: no planner call, listens again.
  await waitFor(() => view().phase === 'listening');
  const plans = W.planCalls.length;
  const n3 = W.sessions.length;
  end('hmm');
  ok('stray word ignored', await waitFor(() => W.sessions.length === n3 + 1) && W.planCalls.length === plans);

  // Silence keeps listening (within the 2 minute limit).
  const n4 = W.sessions.length;
  end('');
  ok('silence -> listens again', await waitFor(() => W.sessions.length === n4 + 1));

  // App to the background: the mic is cancelled and the turn paused; back to the front: listening again.
  const live = lastSession();
  W.appStateCb('background');
  ok('background pauses + cancels the mic', view().phase === 'paused' && live.cancelled);
  const n5 = W.sessions.length;
  W.appStateCb('active');
  ok('foreground listens again', await waitFor(() => W.sessions.length === n5 + 1));

  // A screen mic takes over (Say your set): paused, then resumes when the mic is free.
  const mine = lastSession();
  W.busy = 'screen';
  mine.cb.onEnd('', 'preempted');
  ok('paused for the screen mic', view().phase === 'paused' && view().notice === 'Paused while you use the mic');
  const n6 = W.sessions.length;
  W.busy = null;
  for (const cb of [...W.idle]) cb();
  ok('resumes after the screen mic', await waitFor(() => W.sessions.length === n6 + 1, 15000));

  // Spoken "undo" reverses the water chip.
  W.plans.length = 0;
  const u0 = W.undos;
  end('undo that');
  ok('undo ran', await waitFor(() => W.undos === u0 + 1), { undos: W.undos, spoken: W.spoken.at(-1) });

  // The bar's "Open voice assistant" expands the same session (turns kept).
  const turns = view().turns.length;
  V.openVoice({ source: 'bar' });
  ok('bar expands the sheet, same session', view().open && !view().docked && view().turns.length === turns && view().handsFree);
  ok('scrim/back docks again', V.dockVoice() && view().docked);

  // Hands-free off from the bar ends the docked session; keep-awake off.
  await waitFor(() => view().phase === 'listening');
  V.setHandsFree(false);
  ok('bar switch off closes', !view().open && W.keepAwake.at(-1) === false);

  // Permission refused: typed mode with the mic-off line.
  // (micGranted is remembered after the first grant, so a later refusal comes from the recogniser itself.)
  V.openVoice({ source: 'bubble' });
  await tick(10);
  lastSession().cb.onError('Allow microphone access for MacroSnap to use voice typing.', 'permission');
  end('', 'error');
  await tick(5);
  ok('mic off -> typing', view().micOff && view().typing && view().notice?.startsWith('The microphone is off'));
  W.micOk = true;
  V.closeVoice();

  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
