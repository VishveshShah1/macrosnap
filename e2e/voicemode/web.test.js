process.env.FAKE_OS = 'web';
const { V, W, L, ok, tick, waitFor, view, act, card, end, lastSession, latestAssistant, today, done } = require('./harness');

(async () => {
  // 1. Bubble tap: the mic opens synchronously inside the tap, as the assistant, for one phrase.
  V.openVoice({ source: 'bubble' });
  ok('startVoice called synchronously in the tap', W.sessions.length === 1);
  ok('single + assistant owner', W.sessions[0]?.opts?.single === true && W.sessions[0]?.opts?.owner === 'assistant', W.sessions[0]?.opts);
  ok('open and listening', view().open && view().phase === 'listening');
  await tick(5);
  ok('key check passed, no key card', !view().needsKey);

  // 2. A food description: planner -> log_food card -> reply with the question last -> one more listen after 700 ms.
  W.plans.push({ say: 'Estimating that.', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = (a) => (a.type === 'log_food' ? { ok: true, pending: card('food-1'), say: 'Eggs: 236 calories.' } : { ok: true });
  end('two eggs');
  ok('re-listened after the reply', await waitFor(() => W.sessions.length === 2, 15000), W.sessions.length);
  const spokeAt = Date.now();
  ok('planner got a signal and no pending', !!W.planCalls[0]?.signal && W.planCalls[0].input.pending === null);
  ok('history excludes the utterance', W.planCalls[0].input.history.length === 0, W.planCalls[0].input.history);
  ok('spoken: lead + read-back + question last', W.spoken.at(-1) === 'Estimating that. Eggs: 236 calories. Should I add this to breakfast?', W.spoken.at(-1));
  let st = view();
  ok('card waits with askedTurn = latest assistant turn', st.pending?.id === 'food-1' && st.pending.askedTurn === latestAssistant(st).id, { asked: st.pending?.askedTurn, latest: latestAssistant(st)?.id });
  ok('promptSpokenAt stamped', st.pending?.promptSpokenAt > 0);
  ok('listen started at/after the question finished', lastSession().at >= st.pending.promptSpokenAt + 600, { at: lastSession().at, p: st.pending.promptSpokenAt });
  ok('shown text has the question', latestAssistant(st).text.endsWith('Should I add this to breakfast?'));

  // 3. A local spoken yes: confirmPending, refresh + data version once, chip with Undo.
  end('yes');
  ok('re-listened after the yes', await waitFor(() => W.sessions.length === 3));
  st = view();
  ok('confirmed once', W.confirms === 1);
  ok('no planner call for the yes', W.planCalls.length === 1);
  ok('refresh once, bump once', W.refreshes === 1 && W.bumps === 1, { r: W.refreshes, b: W.bumps });
  ok('card cleared', st.pending === null);
  ok('chip with undo on the reply', latestAssistant(st).chips[0]?.title === 'Logged Eggs' && typeof latestAssistant(st).chips[0].undo === 'function');
  ok('said the save', W.spoken.at(-1) === 'Added 236 calories to breakfast.', W.spoken.at(-1));

  // 4. "undo": the newest chip's undo runs once, refresh + bump again.
  end('undo');
  ok('re-listened after undo', await waitFor(() => W.sessions.length === 4));
  st = view();
  ok('undo ran once', W.undos === 1);
  ok('chip marked undone and its undo removed', st.turns.flatMap((t) => t.chips).some((c) => c.title === 'Logged Eggs' && c.undone && !c.undo));
  ok('refresh + bump after undo', W.refreshes === 2 && W.bumps === 2, { r: W.refreshes, b: W.bumps });
  ok('said undone', W.spoken.at(-1) === 'Undone: Logged Eggs.', W.spoken.at(-1));

  // 5. Barge-in on the web: a tap during the question starts the listen in the same tap; a yes then counts.
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = (a) => (a.type === 'log_food' ? { ok: true, pending: card('food-2'), say: 'Eggs: 236 calories.' } : { ok: true });
  W.autoFinishSpeech = false;
  end('two eggs');
  ok('speaking the question', await waitFor(() => view().phase === 'speaking'));
  const before = W.sessions.length;
  const realNow = Date.now;
  const frozen = realNow();
  Date.now = () => frozen; // same millisecond for the whole tap
  V.tapOrb();
  Date.now = realNow;
  ok('barge-in listen started inside the tap', W.sessions.length === before + 1);
  W.autoFinishSpeech = true;
  await tick(5);
  end('yes');
  ok('barge-in yes confirmed (not re-asked)', await waitFor(() => W.confirms === 2), { confirms: W.confirms, spoken: W.spoken.at(-1), plans: W.planCalls.length });
  await waitFor(() => view().phase !== 'thinking' && view().phase !== 'speaking');

  // 6. Typed turn: answered and spoken, no listen afterwards.
  await waitFor(() => view().phase === 'listening');
  W.plans.push({ say: 'You have 70 grams of protein left.', actions: [], notes: [] });
  const n6 = W.sessions.length;
  V.submitText('how much protein is left');
  ok('typed reply spoken', await waitFor(() => W.spoken.at(-1) === 'You have 70 grams of protein left.'));
  await tick(900);
  ok('no listen after a typed turn', W.sessions.length === n6 && view().phase === 'idle', { n: W.sessions.length, n6, phase: view().phase });

  // 7. A second card in one turn (two menu items) is dropped whole: only the first is read back.
  W.plans.push({ say: '', actions: [act('log_saved', { targetId: 'lib-1' }), act('log_saved', { targetId: 'lib-2' })], notes: [] });
  W.execImpl = (a) => (a.type === 'log_saved' ? { ok: true, pending: card(a.targetId), say: `Item ${a.targetId}: 500 calories.` } : { ok: true });
  V.submitText('a big mac and fries');
  ok('turn finished', await waitFor(() => view().phase === 'idle' && W.spoken.at(-1)?.includes('Should I add')));
  st = view();
  ok('first card waits', st.pending?.id === 'lib-1');
  ok('second read-back not said', !W.spoken.at(-1).includes('lib-2') && W.spoken.at(-1).includes('lib-1'), W.spoken.at(-1));
  ok('one-card note said', W.spoken.at(-1).includes(L.PLAN_NOTES.oneCard), W.spoken.at(-1));
  V.cancelTap();
  ok('tap cancel', await waitFor(() => view().pending === null && W.cancels >= 1));
  await waitFor(() => view().phase === 'idle');

  // 8. open_screen + unnamed log_set: the set goes to the exercise just opened.
  W.plans.push({ say: 'Opening bench.', actions: [act('open_screen', { screen: 'exercise', targetId: 'ex-5' }), act('log_set', { text: '80 for 8' })], notes: [] });
  W.exec.length = 0;
  W.execImpl = (a) => (a.type === 'open_screen' ? { ok: true, navigate: '/log-exercise?id=5', chip: { id: 'c-open', kind: 'open', title: 'Opened Bench', openHref: '/log-exercise?id=5' } } : { ok: true, say: 'Logged 80 kilos for 8.', changed: true });
  V.submitText('open bench and log 80 for 8');
  ok('navigated after the reply', await waitFor(() => W.pushes.includes('/log-exercise?id=5')), W.pushes);
  const logSet = W.exec.find((e) => e.action.type === 'log_set');
  ok('log_set got the opened exercise', logSet?.action.targetId === 'ex-5', logSet?.action);
  ok('conversation mode closed the sheet before navigating', !view().open);

  // 9. An automatic web listen that fails as "not-allowed" goes quietly idle, not to typing.
  V.openVoice({ source: 'bubble' });
  await tick(5);
  W.plans.push({ say: 'Hi there.', actions: [], notes: [] });
  const n9 = W.sessions.length;
  end('hello');
  ok('auto listen after reply', await waitFor(() => W.sessions.length === n9 + 1));
  lastSession().cb.onError('Microphone access is blocked.', 'permission');
  end('', 'error');
  await tick(5);
  st = view();
  ok('quiet idle, mic not marked off', st.phase === 'idle' && !st.micOff && !st.typing, { phase: st.phase, micOff: st.micOff, typing: st.typing });
  // ...but a TAPPED listen refused by the browser does switch to typing.
  V.tapOrb();
  lastSession().cb.onError('Microphone access is blocked.', 'permission');
  end('', 'error');
  await tick(5);
  ok('tapped refusal -> mic off + typing', view().micOff && view().typing);
  V.closeVoice();

  // 10. Long reply: fixed safety copy is spoken whole; the planner's lead gives way.
  const SEVERE = 'Severe stomach pain that persists (with or without vomiting) can be pancreatitis, and repeated vomiting or diarrhea can dehydrate you. Contact your doctor, or get urgent care if it is bad.';
  V.openVoice({ source: 'bubble' });
  await tick(5);
  W.plans.push({ say: 'I am sorry you are dealing with that today, it sounds really rough. I am recording it now so you and your doctor can see the pattern over time.', actions: [act('log_side_effect')], notes: [] });
  W.execImpl = () => ({ ok: true, say: `Logged severe stomach pain for today. ${SEVERE}`, changed: true });
  V.submitText('severe stomach pain');
  ok('long turn spoken', await waitFor(() => W.spoken.at(-1)?.includes('stomach pain') && view().phase === 'idle'));
  ok('safety copy spoken in full', W.spoken.at(-1).includes('Contact your doctor, or get urgent care if it is bad.'), W.spoken.at(-1));
  ok('lead dropped from speech, kept on screen', !W.spoken.at(-1).includes('sorry') && latestAssistant(view()).text.includes('sorry'));
  // Short replies keep the lead.
  W.plans.push({ say: 'Adding your water.', actions: [act('add_water', { amount: 500, unit: 'ml' })], notes: [] });
  W.execImpl = () => ({ ok: true, say: 'Water today: 1.5 litres.', changed: true });
  V.submitText('500 ml water');
  ok('short reply keeps the lead', await waitFor(() => W.spoken.at(-1) === 'Adding your water. Water today: 1.5 litres.'), W.spoken.at(-1));

  // 11. Close with a card waiting: cancelled, notice shown.
  W.plans.push({ say: '', actions: [act('log_food', { text: 'toast' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-9'), say: 'Toast: 80 calories.' });
  V.submitText('toast');
  ok('card waiting', await waitFor(() => view().pending?.id === 'food-9' && view().phase === 'idle'));
  const c0 = W.cancels;
  V.closeVoice();
  ok('closed, card cancelled, notice', !view().open && W.cancels === c0 + 1 && view().notice === 'Left the card unsaved.');

  // 12. "stop" closes.
  V.openVoice({ source: 'bubble' });
  await tick(5);
  end('stop');
  await tick(5);
  ok('stop closes', !view().open);

  // 13. A planner timeout says so and the mic opens again (spoken turn).
  V.openVoice({ source: 'bubble' });
  await tick(5);
  const e = new Error('cancelled'); e.name = 'AbortError';
  W.plans.push(e);
  const n13 = W.sessions.length;
  end('what is my streak');
  ok('timeout said', await waitFor(() => W.spoken.at(-1) === 'That took too long.'));
  ok('listens again after an error turn', await waitFor(() => W.sessions.length === n13 + 1));
  V.closeVoice();

  // 14. Closing while thinking discards the plan: nothing runs.
  V.openVoice({ source: 'bubble' });
  await tick(5);
  let release;
  W.plans.push(() => new Promise((r) => { release = () => r({ say: 'Adding.', actions: [act('add_water', { amount: 1, unit: 'glass' })], notes: [] }); }));
  W.exec.length = 0;
  end('a glass of water');
  await waitFor(() => view().phase === 'thinking');
  V.closeVoice();
  release();
  await tick(20);
  ok('plan discarded after close', W.exec.length === 0);

  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
