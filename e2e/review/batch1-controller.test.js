// Batch 1 controller check (docs/voice/BATCH1.md section 5, 10.7): the controller's part of the nine new abilities.
//  1. one createdThisTurn Set per turn, shared by every action in it; the next turn gets a new, empty one;
//  2. a planner confirm passes the turn's Set to confirmPending; a local "yes" and a tap pass none;
//  3. criterion K: "delete that" / "delete the last one" go to the planner when nothing is left to reverse or the newest
//     change is itself a delete or discard; "undo" never does;
//  4. a delete question counts only once heard: a yes from a listen after the stamp runs it once (chip); a yes from a
//     listen that began before the question was heard to the end (a tap cut it off) runs nothing;
//  5. the gate holds a plain yes after a reply that also asked something else, then the next yes runs it;
//  6. a planner confirm never resolves a delete question (reask);
//  7. the opened-exercise redirect: delete_set follows open_screen only, log_cardio follows both, `via` never leaks;
//  8. "end my fast and delete it": one Set across both actions;
//  9. "add it and save it as my usual breakfast": confirmPending first, then save_meal sees pending === null;
// 10. "delete that blood sugar reading, it's actually 6.2": one Set across log_glucose and delete_reading;
// 11. "discard it" / "get rid of it" re-ask a delete question (never cancel, never undo a newer chip); a food card still
//     takes them as no;
// 12. hands-free one-word answers reach the planner only after a reply that asked (Android fake only: the web build
//     has no hands-free);
// 13. env.heard is the planner turn's utterance; a local yes and a tap build an env without it.
// Run from macrosnap/: FAKE_OS=web node e2e/unit.js e2e/review/batch1-controller.test.js      (FAKE_OS=android too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { V, W, L, ok, tick, waitFor, view, act, card, end, lastSession, done } = require('../voicemode/harness');
const A = require('../voicemode/fakes/assistantActions').actionsModule;

const realConfirm = A.confirmPending;
const realCancel = A.cancelPending;
const FOOD_Q = 'Should I add this to breakfast?';
const EITHER = 'That could answer either question.';

async function say(heard) {
  const n = W.sessions.length;
  end(heard);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

async function fresh() {
  V.closeVoice();
  await tick(5);
  W.plans.length = 0;
  A.confirmPending = realConfirm;
  A.cancelPending = realCancel;
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
}

/** Taps the orb while the current reply is being read (the listen starts in the same tap). */
async function tapWhileSpeaking() {
  await waitFor(() => view().phase === 'speaking' && !!W.speaking, 3000);
  const n = W.sessions.length;
  V.tapOrb();
  W.autoFinishSpeech = true;
  await waitFor(() => W.sessions.length > n, 3000);
}

let qSeq = 0;
/** A delete question as gymActions' delete_set builds one; `c.runs` counts run(), `c.undos` its chip's Undo. */
function delQuestion(c, title = 'Deleted 75 kg × 8', question = 'Delete set 2 of Bench, 75 kilos for 8?') {
  const id = `del-${++qSeq}`;
  return {
    kind: 'confirm',
    id,
    question,
    askedTurn: 0,
    promptSpokenAt: 0,
    run: async () => {
      c.runs++;
      return { ok: true, clearPending: true, changed: true, say: `${title.replace(/ ×.*/, '')}.`, chip: { id: `chip-${id}-${c.runs}`, kind: 'workout', title, undo: async () => { c.undos++; } } };
    },
  };
}

/** Puts up a delete question with a planner turn and lets it be read out (heard). */
async function questionUp(q, lead = '') {
  W.plans.push({ say: lead, actions: [act('delete_set', { name: 'bench' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: q });
  await say('delete my last bench set');
}

let chipSeq = 0;
const water = (c) => ({ ok: true, changed: true, say: 'Added 250 ml.', chip: { id: `chip-water-${++chipSeq}`, kind: 'water', title: 'Water +250 ml', undo: async () => { c.n++; } } });

async function foodCard(id) {
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card(id), say: 'Eggs: 150 calories.' });
  await say('two eggs');
}

const chipTitled = (title) => view().turns.flatMap((t) => t.chips).find((x) => x.title === title);

(async () => {
  // ---- 1. One Set per turn.
  await fresh();
  let envs = [];
  W.plans.push({ say: '', actions: [act('add_water', { amount: 250, unit: 'ml' }), act('log_glucose', { amount: 6.2, unit: 'mmol' })], notes: [] });
  W.execImpl = (a, env) => {
    envs.push({ type: a.type, set: env.createdThisTurn, had: env.createdThisTurn ? [...env.createdThisTurn] : null });
    if (a.type === 'add_water') env.createdThisTurn?.add('tracker:1');
    return { ok: true, changed: true, say: 'Done.' };
  };
  await say('a glass of water and my blood sugar is 6.2');
  ok('1: both actions ran', envs.length === 2, envs.map((e) => e.type));
  ok('1: the first action gets a Set', envs[0]?.set instanceof Set);
  ok('1: both actions get the SAME Set object', !!envs[0]?.set && envs[0].set === envs[1]?.set);
  ok('1: the second action sees the row the first added', JSON.stringify(envs[1]?.had) === '["tracker:1"]', envs[1]?.had);
  const firstSet = envs[0]?.set;
  envs = [];
  W.plans.push({ say: '', actions: [act('add_water', { amount: 250, unit: 'ml' })], notes: [] });
  await say('another glass of water');
  ok('1: the next turn gets a different Set', envs[0]?.set instanceof Set && envs[0].set !== firstSet);
  ok('1: and it starts empty', envs[0]?.had?.length === 0, envs[0]?.had);

  // ---- 2 + 13. What confirmPending's env carries: the planner confirm passes the turn's Set; a local yes and a tap
  // pass neither the Set nor the heard words. A planner turn's actions get heard = the utterance.
  await fresh();
  const confirmEnvs = [];
  A.confirmPending = async (p, env) => {
    confirmEnvs.push(env);
    env?.createdThisTurn?.add('meal:77');
    return realConfirm(p, env);
  };
  await foodCard('food-2a');
  envs = [];
  W.plans.push({ say: '', actions: [act('confirm'), act('add_water', { amount: 250, unit: 'ml' })], notes: [] });
  W.execImpl = (a, env) => {
    envs.push({ type: a.type, set: env.createdThisTurn, had: env.createdThisTurn ? [...env.createdThisTurn] : null, heard: env.heard, hasHeard: 'heard' in env });
    return { ok: true, changed: true, say: 'Added 250 ml.' };
  };
  await say('yes and a glass of water too');
  ok('2: the planner confirm saved the card', confirmEnvs.length === 1 && view().pending === null, { confirms: confirmEnvs.length, pending: view().pending?.id });
  ok("2: the planner confirm's env carries a createdThisTurn Set", confirmEnvs[0]?.createdThisTurn instanceof Set);
  ok("2: it is the turn's Set (the next action in the plan gets the same object)", !!envs[0]?.set && confirmEnvs[0]?.createdThisTurn === envs[0].set);
  ok('2: the saved card is keyed before the next action runs', JSON.stringify(envs[0]?.had) === '["meal:77"]', envs[0]?.had);
  ok('13: a planner action gets heard = the utterance', envs[0]?.heard === 'yes and a glass of water too', envs[0]?.heard);
  // A local "yes" (localAnswerTurn).
  await foodCard('food-2b');
  const plansBefore = W.planCalls.length;
  await say('yes');
  ok('2: setup: the local yes saved the card without a planner call', confirmEnvs.length === 2 && W.planCalls.length === plansBefore);
  ok("2: a local yes's env has no createdThisTurn", !!confirmEnvs[1] && !('createdThisTurn' in confirmEnvs[1]), confirmEnvs[1] && Object.keys(confirmEnvs[1]));
  ok("13: a local yes's env has no heard", !!confirmEnvs[1] && !('heard' in confirmEnvs[1]));
  // A tap (answerByTap).
  await foodCard('food-2c');
  V.confirmTap();
  await waitFor(() => confirmEnvs.length === 3 && view().phase !== 'thinking', 3000);
  await tick(20);
  ok('2: setup: the tap saved the card', confirmEnvs.length === 3 && view().pending === null);
  ok("2: a tap's env has no createdThisTurn", !!confirmEnvs[2] && !('createdThisTurn' in confirmEnvs[2]), confirmEnvs[2] && Object.keys(confirmEnvs[2]));
  ok("13: a tap's env has no heard", !!confirmEnvs[2] && !('heard' in confirmEnvs[2]));
  A.confirmPending = realConfirm;
  // 13 again: every action of a planner turn gets the same heard words.
  await fresh();
  envs = [];
  W.plans.push({ say: '', actions: [act('add_water', { amount: 250, unit: 'ml' }), act('log_set', { text: '80 for 8' })], notes: [] });
  W.execImpl = (a, env) => {
    envs.push({ type: a.type, heard: env.heard });
    return { ok: true, changed: true, say: 'Done.' };
  };
  await say('a glass of water and 80 for 8');
  ok('13: every planner action gets heard = the utterance', envs.length === 2 && envs.every((e) => e.heard === 'a glass of water and 80 for 8'), envs);

  // ---- 3. Criterion K.
  // a. "delete that" with nothing undoable and nothing waiting: a planner call with those words.
  await fresh();
  let plans = W.planCalls.length;
  W.plans.push({ say: 'Which record should I delete?', actions: [], notes: [] });
  await say('delete that');
  ok('3a: "delete that" with nothing to reverse goes to the planner', W.planCalls.length === plans + 1 && W.planCalls.at(-1).input.utterance === 'delete that', { calls: W.planCalls.length - plans, utterance: W.planCalls.at(-1)?.input.utterance });
  // b. "undo" with nothing: the local line, no planner call.
  plans = W.planCalls.length;
  await say('undo');
  ok('3b: "undo" with nothing says there is nothing to undo', W.spoken.at(-1) === "There's nothing to undo." && W.planCalls.length === plans, { spoken: W.spoken.at(-1), calls: W.planCalls.length - plans });
  // c. "delete that" with an undoable chip (not a delete): the chip is undone, no planner call.
  const w3 = { n: 0 };
  W.plans.push({ say: '', actions: [act('add_water', { amount: 250, unit: 'ml' })], notes: [] });
  W.execImpl = () => water(w3);
  await say('a glass of water');
  plans = W.planCalls.length;
  await say('delete that');
  ok('3c: "delete that" with a water chip newest undoes it locally', w3.n === 1 && W.planCalls.length === plans, { undos: w3.n, calls: W.planCalls.length - plans });
  // d. "delete that" with a delete question waiting: asked again (writes-2-controller B).
  const c3d = { runs: 0, undos: 0 };
  const q3d = delQuestion(c3d);
  await questionUp(q3d);
  plans = W.planCalls.length;
  await say('delete that');
  ok('3d: "delete that" with a delete question waiting re-asks it', W.spoken.at(-1) === `${L.PLAN_NOTES.reask} ${q3d.question}` && c3d.runs === 0 && view().pending?.id === q3d.id, { spoken: W.spoken.at(-1), runs: c3d.runs });
  ok('3d: no planner call', W.planCalls.length === plans);
  await say('yes');
  ok('setup 3e: the yes deleted the set and its chip is newest', c3d.runs === 1 && view().pending === null && typeof chipTitled('Deleted 75 kg × 8')?.undo === 'function');
  // e. A delete chip newest, nothing waiting: "delete the last one" goes to the planner, the delete is NOT reversed.
  plans = W.planCalls.length;
  W.plans.push({ say: 'Which set should I delete?', actions: [], notes: [] });
  await say('delete the last one');
  ok('3e: "delete the last one" after a voice delete goes to the planner', W.planCalls.length === plans + 1 && W.planCalls.at(-1).input.utterance === 'delete the last one', { calls: W.planCalls.length - plans });
  ok("3e: and the delete chip's undo did not run", c3d.undos === 0 && !chipTitled('Deleted 75 kg × 8')?.undone, { undos: c3d.undos });
  // "undo" still reverses the delete.
  plans = W.planCalls.length;
  await say('undo');
  ok('3e: "undo" reverses the delete chip', c3d.undos === 1 && chipTitled('Deleted 75 kg × 8')?.undone === true && W.planCalls.length === plans, { undos: c3d.undos });
  // The same for a discard chip ("Discarded …") and "remove that".
  const c3f = { runs: 0, undos: 0 };
  await questionUp(delQuestion(c3f, 'Discarded Push day', 'Discard this workout, Push day, started 40 minutes ago?'));
  await say('yes');
  plans = W.planCalls.length;
  W.plans.push({ say: 'Which record should I delete?', actions: [], notes: [] });
  await say('remove that');
  ok('3f: "remove that" after a discard goes to the planner and leaves the discard', W.planCalls.length === plans + 1 && c3f.undos === 0, { calls: W.planCalls.length - plans, undos: c3f.undos });
  plans = W.planCalls.length;
  await say('scratch that');
  ok('3f: "scratch that" reverses the discard', c3f.undos === 1 && W.planCalls.length === plans, { undos: c3f.undos });
  // The same for a cleared coach chat (batch 3: "Cleared the coach chat"): "delete that" never brings the chat back.
  const c3g = { runs: 0, undos: 0 };
  await questionUp(delQuestion(c3g, 'Cleared the coach chat', 'Clear the coach chat? 12 messages go.'));
  await say('yes');
  plans = W.planCalls.length;
  W.plans.push({ say: 'Which record should I delete?', actions: [], notes: [] });
  await say('delete that');
  ok('3g: "delete that" after clearing the coach chat goes to the planner and leaves it cleared', W.planCalls.length === plans + 1 && c3g.runs === 1 && c3g.undos === 0, { calls: W.planCalls.length - plans, runs: c3g.runs, undos: c3g.undos });
  plans = W.planCalls.length;
  await say('undo');
  ok('3g: "undo" still brings the chat back', c3g.undos === 1 && W.planCalls.length === plans, { undos: c3g.undos });

  // ---- 4. A delete question counts only once heard.
  await fresh();
  const c4 = { runs: 0, undos: 0 };
  const q4 = delQuestion(c4);
  await questionUp(q4);
  ok('setup 4: the question was read out and stamped', view().pending?.id === q4.id && view().pending.promptSpokenAt > 0);
  ok('setup 4: the next listen began after the stamp', lastSession().at >= view().pending.promptSpokenAt);
  plans = W.planCalls.length;
  await say('yes');
  ok('4: a yes heard after the question runs it once', c4.runs === 1 && view().pending === null && W.planCalls.length === plans, { runs: c4.runs });
  ok('4: its chip shows with Undo', typeof chipTitled('Deleted 75 kg × 8')?.undo === 'function');
  // A listen that began before the question was heard to the end: a tap cut the reply off.
  const c4b = { runs: 0, undos: 0 };
  const q4b = delQuestion(c4b);
  W.plans.push({ say: '', actions: [act('delete_set', { name: 'bench' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: q4b });
  W.autoFinishSpeech = false;
  end('delete my last bench set');
  await tapWhileSpeaking();
  ok('setup 4b: the cut-off question is not stamped', view().pending?.id === q4b.id && view().pending.promptSpokenAt === 0, { promptSpokenAt: view().pending?.promptSpokenAt });
  W.plans.push({ say: '', actions: [act('confirm')], notes: [] });
  await say('yes');
  ok('4b: a yes from a listen that began before the stamp runs nothing', c4b.runs === 0 && view().pending?.id === q4b.id, { runs: c4b.runs, spoken: W.spoken.at(-1) });

  // ---- 5. The gate with a delete question.
  await fresh();
  const c5 = { runs: 0, undos: 0 };
  const q5 = delQuestion(c5);
  await questionUp(q5, 'Want a snack idea?');
  ok('setup 5: the reply asked something else beside the question', W.spoken.at(-1).includes('Want a snack idea?') && W.spoken.at(-1).endsWith(q5.question), W.spoken.at(-1));
  await say('yes');
  ok('5: a plain yes after it runs nothing', c5.runs === 0 && view().pending?.id === q5.id, { runs: c5.runs });
  ok('5: "That could answer either question." and the question again', W.spoken.at(-1) === `${EITHER} ${q5.question}`, W.spoken.at(-1));
  await say('yes');
  ok('5: the next yes runs it once', c5.runs === 1 && view().pending === null, { runs: c5.runs });

  // ---- 6. A planner confirm while a delete question waits.
  await fresh();
  const c6 = { runs: 0, undos: 0 };
  const q6 = delQuestion(c6);
  await questionUp(q6);
  plans = W.planCalls.length;
  W.plans.push({ say: '', actions: [act('confirm')], notes: [] });
  await say('yeah go on then');
  ok('6: setup: the words went to the planner', W.planCalls.length === plans + 1);
  ok('6: a planner confirm never runs a delete question', c6.runs === 0 && view().pending?.id === q6.id, { runs: c6.runs });
  ok('6: it is asked again', W.spoken.at(-1) === `${L.PLAN_NOTES.reask} ${q6.question}`, W.spoken.at(-1));

  // ---- 7. The opened-exercise redirect.
  /** Runs one plan on a fresh sheet; returns the actions execImpl received, by type. */
  async function gymPlan(actions, impl) {
    await fresh();
    W.exec.length = 0;
    W.plans.push({ say: '', actions, notes: [] });
    W.execImpl = impl;
    await say('the gym words');
    const got = {};
    for (const e of W.exec) got[e.action.type] = e.action;
    return got;
  }
  const opens = (a) => (a.type === 'open_screen' ? { ok: true, navigate: `/log-exercise?id=${a.targetId.slice(3)}` } : null);
  const moves = (a) => (a.type === 'next_exercise' ? { ok: true, navigate: '/log-exercise?id=2', say: 'Next up: Squat.' } : null);
  const stuck = (a) => (a.type === 'next_exercise' ? { ok: false, say: 'That was the last exercise in this workout.' } : null);
  const lost = (a) => (a.type === 'open_screen' ? { ok: false, say: 'Which exercise: Bench or Incline bench?' } : null);
  const rest = () => ({ ok: true, say: 'Done with that.' });
  const noVia = (a) => !!a && !('via' in a);
  let got = await gymPlan([act('open_screen', { screen: 'exercise', targetId: 'ex-1' }), act('delete_set')], (a) => opens(a) ?? rest());
  ok('7a: [open_screen ex-1, delete_set] -> delete_set gets ex-1', got.delete_set?.targetId === 'ex-1' && got.delete_set.name === null, got.delete_set);
  ok('7a: no via on the action', noVia(got.delete_set), got.delete_set);
  got = await gymPlan([act('next_exercise'), act('delete_set')], (a) => moves(a) ?? rest());
  ok('7b: [next_exercise -> ex-2, delete_set] -> delete_set reaches execImpl', !!got.delete_set);
  ok('7b: without ex-2', got.delete_set?.targetId !== 'ex-2' && got.delete_set?.targetId === null, got.delete_set);
  ok('7b: no via on the action', noVia(got.delete_set), got.delete_set);
  got = await gymPlan([act('next_exercise'), act('log_set', { text: '60 for 10' })], (a) => moves(a) ?? rest());
  ok('7c: [next_exercise -> ex-2, log_set] -> log_set still gets ex-2', got.log_set?.targetId === 'ex-2', got.log_set);
  ok('7c: no via on the action', noVia(got.log_set), got.log_set);
  got = await gymPlan([act('next_exercise'), act('delete_set')], (a) => stuck(a) ?? rest());
  ok('7d: a next_exercise that fails, then delete_set -> delete_set still runs', !!got.delete_set && got.delete_set.targetId === null, got.delete_set);
  got = await gymPlan([act('next_exercise'), act('log_set', { text: '60 for 10' })], (a) => stuck(a) ?? rest());
  ok('7d (control): a failed next_exercise still makes an unnamed log_set wait', !got.log_set, got.log_set);
  got = await gymPlan([act('open_screen', { screen: 'exercise', targetId: 'ex-9' }), act('delete_set')], (a) => lost(a) ?? rest());
  ok('7e: a failed open_screen, then delete_set -> delete_set skipped', !got.delete_set, got.delete_set);
  got = await gymPlan([act('open_screen', { screen: 'exercise', targetId: 'ex-9' }), act('log_set', { text: '80 for 8' })], (a) => lost(a) ?? rest());
  ok('7e (control): a failed open_screen makes log_set wait as before', !got.log_set, got.log_set);
  got = await gymPlan([act('open_screen', { screen: 'exercise', targetId: 'ex-3' }), act('log_cardio', { text: '30 minutes' })], (a) => opens(a) ?? rest());
  ok('7f: [open_screen ex-3, log_cardio] -> log_cardio gets ex-3', got.log_cardio?.targetId === 'ex-3' && noVia(got.log_cardio), got.log_cardio);
  got = await gymPlan([act('next_exercise'), act('log_cardio', { text: '30 minutes' })], (a) => moves(a) ?? rest());
  ok('7f: [next_exercise -> ex-2, log_cardio] -> log_cardio gets ex-2', got.log_cardio?.targetId === 'ex-2' && noVia(got.log_cardio), got.log_cardio);
  got = await gymPlan([act('open_screen', { screen: 'exercise', targetId: null, name: 'bench' }), act('delete_set')], (a) => (a.type === 'open_screen' ? { ok: true, navigate: '/log-exercise?id=1' } : rest()));
  ok('7g: an open_screen by name passes the name to delete_set', got.delete_set?.name === 'bench' && got.delete_set.targetId === null && noVia(got.delete_set), got.delete_set);
  got = await gymPlan([act('open_screen', { screen: 'exercise', targetId: 'ex-1' }), act('delete_set', { targetId: 'ex-4' })], (a) => opens(a) ?? rest());
  ok('7h: a delete_set that names its exercise keeps it', got.delete_set?.targetId === 'ex-4', got.delete_set);

  // ---- 8. "end my fast and delete it": one Set across both.
  await fresh();
  envs = [];
  const c8 = { runs: 0, undos: 0 };
  W.plans.push({ say: '', actions: [act('end_fast'), act('delete_fast')], notes: [] });
  W.execImpl = (a, env) => {
    envs.push({ type: a.type, set: env.createdThisTurn });
    return a.type === 'end_fast' ? { ok: true, changed: true, say: 'Ended your fast at 14 hours.' } : { ok: true, pending: delQuestion(c8, 'Deleted fast', "Delete today's 14 hour fast?") };
  };
  await say('end my fast and delete it');
  ok('8: [end_fast, delete_fast] both ran', envs.map((e) => e.type).join() === 'end_fast,delete_fast', envs.map((e) => e.type));
  ok('8: one Set across both', envs[0]?.set instanceof Set && envs[0].set === envs[1]?.set);

  // ---- 9. "add it and save it as my usual breakfast".
  await fresh();
  const order = [];
  let confirmSet = null;
  A.confirmPending = async (p, env) => {
    order.push('confirm');
    confirmSet = env?.createdThisTurn ?? null;
    env?.createdThisTurn?.add('meal:42');
    return realConfirm(p, env);
  };
  await foodCard('food-9');
  envs = [];
  W.plans.push({ say: '', actions: [act('confirm'), act('save_meal', { name: 'usual breakfast' })], notes: [] });
  W.execImpl = (a, env, pending) => {
    order.push(a.type);
    envs.push({ type: a.type, pending, set: env.createdThisTurn, had: env.createdThisTurn ? [...env.createdThisTurn] : null });
    return { ok: true, changed: true, say: 'Saved it as usual breakfast.' };
  };
  await say('add it and save it as my usual breakfast');
  ok('9: confirmPending runs first, then save_meal', order.join() === 'confirm,save_meal', order);
  ok("9: save_meal's execImpl receives pending === null", envs.length === 1 && envs[0].pending === null, { pending: envs[0]?.pending?.id });
  ok('9: the card saved by the confirm is keyed in the Set save_meal sees', !!confirmSet && envs[0]?.set === confirmSet && JSON.stringify(envs[0]?.had) === '["meal:42"]', envs[0]?.had);
  A.confirmPending = realConfirm;

  // ---- 10. "delete that blood sugar reading, it's actually 6.2": one Set across log_glucose and delete_reading.
  await fresh();
  envs = [];
  const c10 = { runs: 0, undos: 0 };
  W.plans.push({ say: '', actions: [act('log_glucose', { amount: 6.2, unit: 'mmol' }), act('delete_reading', { targetId: 'tracker-glucose' })], notes: [] });
  W.execImpl = (a, env) => {
    envs.push({ type: a.type, set: env.createdThisTurn, had: env.createdThisTurn ? [...env.createdThisTurn] : null });
    if (a.type === 'log_glucose') {
      env.createdThisTurn?.add('tracker:12');
      return { ok: true, changed: true, say: 'Logged blood sugar 6.2.' };
    }
    return { ok: true, pending: delQuestion(c10, 'Deleted blood sugar 9.8', 'Delete the blood sugar reading of 9.8 from 8:10 AM?') };
  };
  await say("delete that blood sugar reading, it's actually 6.2");
  ok('10: one Set across log_glucose and delete_reading', envs.length === 2 && envs[0].set instanceof Set && envs[0].set === envs[1].set);
  ok('10: delete_reading sees the reading just logged', JSON.stringify(envs[1]?.had) === '["tracker:12"]', envs[1]?.had);

  // ---- 11. Discard words.
  // a. A delete question waiting and heard: "discard it" re-asks; then "yes" runs it once.
  await fresh();
  let cancels = 0;
  A.cancelPending = (p) => {
    cancels++;
    return realCancel(p);
  };
  const c11 = { runs: 0, undos: 0 };
  const q11 = delQuestion(c11, 'Discarded Push day', 'Discard this workout, Push day, started 40 minutes ago?');
  await questionUp(q11);
  plans = W.planCalls.length;
  await say('discard it');
  ok('11a: "discard it" re-asks the delete question', W.spoken.at(-1) === `${L.PLAN_NOTES.reask} ${q11.question}`, W.spoken.at(-1));
  ok('11a: run() not called, cancelPending not called, no planner call', c11.runs === 0 && cancels === 0 && view().pending?.id === q11.id && W.planCalls.length === plans, { runs: c11.runs, cancels, calls: W.planCalls.length - plans });
  await say('yes');
  ok('11a: then "yes" runs it once', c11.runs === 1 && view().pending === null, { runs: c11.runs });
  // b. A water chip made after the question (a later turn): "get rid of it" re-asks and leaves the water.
  await fresh();
  A.cancelPending = (p) => {
    cancels++;
    return realCancel(p);
  };
  cancels = 0;
  const c11b = { runs: 0, undos: 0 };
  const q11b = delQuestion(c11b);
  await questionUp(q11b);
  const w11 = { n: 0 };
  W.plans.push({ say: '', actions: [act('add_water', { amount: 250, unit: 'ml' })], notes: [] });
  W.execImpl = () => water(w11);
  await say('and log a glass of water');
  ok('setup 11b: the water chip is newer than the waiting question', view().pending?.id === q11b.id && !!chipTitled('Water +250 ml'));
  await say('get rid of it');
  ok('11b: "get rid of it" re-asks the question', W.spoken.at(-1) === `${L.PLAN_NOTES.reask} ${q11b.question}`, W.spoken.at(-1));
  ok('11b: the newer water chip is NOT undone', w11.n === 0 && !chipTitled('Water +250 ml')?.undone, { waterUndos: w11.n });
  ok('11b: nothing run or cancelled', c11b.runs === 0 && cancels === 0 && view().pending?.id === q11b.id, { runs: c11b.runs, cancels });
  // c. A food card waiting: "discard it" still turns it down.
  await fresh();
  A.cancelPending = (p) => {
    cancels++;
    return realCancel(p);
  };
  cancels = 0;
  await foodCard('food-11');
  await say('discard it');
  ok('11c: with a food card waiting, "discard it" leaves it unsaved (cancelPending once)', cancels === 1 && view().pending === null, { cancels, pending: view().pending?.id });
  A.cancelPending = realCancel;

  // ---- 12. Hands-free one-word answers (5.5). Hands-free exists only on Android.
  await fresh();
  V.setHandsFree(true);
  if (W.os !== 'android') {
    ok('12 (web): hands-free is refused, so the one-word filter never applies here', !view().handsFree && view().notice === "Hands-free isn't available here yet.", { handsFree: view().handsFree, notice: view().notice });
    console.log('note: case 12 runs on the Android fake only (the web build has no hands-free)');
  } else {
    ok('setup 12: hands-free on', view().handsFree === true);
    /**
     * One word, said after the echo window (a single word within 2 s of a reply that ends with it is taken for the
     * reply's echo once, by isEcho, before this filter is reached), so any drop here is the stray-word filter's.
     */
    const oneWord = async (word) => {
      await waitFor(() => view().phase === 'listening', 4000);
      const s = lastSession();
      while (Date.now() - s.at < 1400) await tick(20);
      await say(word);
    };
    // a. A reply that asked ("?"): "lunch" reaches the planner.
    W.plans.push({ say: '', actions: [act('edit_meal', { text: '300 grams' })], notes: [] });
    W.execImpl = () => ({ ok: false, say: 'Which meal: lunch or dinner?' });
    await say('change my rice to 300 grams');
    plans = W.planCalls.length;
    W.plans.push({ say: '', actions: [act('edit_meal', { meal: 'lunch' })], notes: [] });
    W.execImpl = () => ({ ok: true, changed: true, say: 'Changed the rice in lunch to 300 grams.' });
    await oneWord('lunch');
    ok('12a: "lunch" after "Which meal: lunch or dinner?" -> one planner call', W.planCalls.length === plans + 1 && W.planCalls.at(-1).input.utterance === 'lunch', { calls: W.planCalls.length - plans });
    // b. A "Say " statement: "thirty" reaches the planner.
    W.plans.push({ say: '', actions: [act('log_cardio', { name: 'treadmill' })], notes: [] });
    W.execImpl = () => ({ ok: false, say: L.PLAN_NOTES.cardio });
    await say('log my treadmill session');
    ok('setup 12b: the reply is the "Say …" statement', W.spoken.at(-1) === L.PLAN_NOTES.cardio, W.spoken.at(-1));
    plans = W.planCalls.length;
    W.plans.push({ say: '', actions: [act('log_cardio', { name: 'treadmill', text: '30 minutes' })], notes: [] });
    W.execImpl = () => ({ ok: true, changed: true, say: 'Logged 30 minutes on the treadmill.' });
    await oneWord('thirty');
    ok('12b: "thirty" after a "Say …" statement -> one planner call', W.planCalls.length === plans + 1 && W.planCalls.at(-1).input.utterance === 'thirty', { calls: W.planCalls.length - plans });
    // c, d. After a reply that asked nothing: "hmm" and "one" cost no planner call.
    W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
    W.execImpl = () => ({ ok: true, pending: card('food-12'), say: 'Eggs: 150 calories.' });
    await say('two eggs');
    await say('yes');
    ok('setup 12c: the reply was "Added 236 calories to breakfast."', W.spoken.at(-1) === 'Added 236 calories to breakfast.' && view().pending === null, W.spoken.at(-1));
    for (const [label, word] of [['12c', 'hmm'], ['12d', 'one']]) {
      plans = W.planCalls.length;
      const n = W.sessions.length;
      await oneWord(word);
      ok(`${label}: "${word}" after a reply that asked nothing -> no planner call, listens again`, W.planCalls.length === plans && W.sessions.length > n, { calls: W.planCalls.length - plans });
    }
    // e. While a food card waits its question never lets one word through.
    W.plans.push({ say: '', actions: [act('log_food', { text: 'oats' })], notes: [] });
    W.execImpl = () => ({ ok: true, pending: card('food-12e'), say: 'Oats: 300 calories.' });
    await say('a bowl of oats');
    ok('setup 12e: a food card waits', view().pending?.id === 'food-12e' && W.spoken.at(-1).endsWith(FOOD_Q));
    plans = W.planCalls.length;
    await oneWord('treadmill');
    ok('12e: "treadmill" while a food card waits -> no planner call', W.planCalls.length === plans && view().pending?.id === 'food-12e', { calls: W.planCalls.length - plans });
  }
  V.closeVoice();

  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
