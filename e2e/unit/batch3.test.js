// Voice batch 3 (docs/voice/BATCH3.md section 2): what normalisePlan keeps or drops for the batch 3 actions, each rule
// both ways (kept when said, dropped with its note when not), the "said this turn" helpers behind them, and the echo
// safety of every note the app may add.
const L = require('../../src/lib/assistantLogic.ts');
const T = require('../../src/lib/assistantTypes.ts');

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) pass++;
  else {
    fail++;
    console.log(`FAIL ${name}${detail ? ' — ' + detail : ''}`);
  }
};
const eq = (name, got, want) => ok(name, JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);

const N = L.PLAN_NOTES;
const W = (o) => ({ type: 'add_water', target_id: '', screen: 'none', text: '', name: '', meal: 'none', day: '', from_day: '', amount: -1, amount2: -1, unit: 'none', time: '', on: 'none', option: '', days: '', ...o });
const RID = L.recentFoodId('Overnight oats', 250);
const ids = new Set(['meal-88', 'meal-91', 'saved-12', 'recipe-3', 'lib-41', RID, 'routine-4', 'lb-full-2', 'lb-upper-lower-4', 'reminder-water', 'ex-1']);
const labels = new Map([[RID, 'Overnight oats']]);
const plan = (actions, utterance, pendingKind = null) => L.normalisePlan({ say: '', actions: actions.map(W) }, { ids, labels, utterance, pendingKind });
const one = (action, utterance, pendingKind = null) => plan([action], utterance, pendingKind);
const types = (p) => p.actions.map((a) => a.type);
const dropped = (p) => [p.actions.length, p.notes];
let p;

// --- the contract pieces these rules lean on
ok('plates: an action type, a gym type, documented', T.ACTION_TYPES.includes('plates') && T.GYM_ACTION_TYPES.includes('plates') && !!T.ACTION_DOCS.plates);
eq('edit_meal options', T.ACTION_OPTIONS.edit_meal, ['servings', 'remove_item', 'move_item']);
eq('ask_coach options', T.ACTION_OPTIONS.ask_coach, ['clear']);
ok('set_reminder test, edit_routine program, the bubble corners are options', T.ACTION_OPTIONS.set_reminder.includes('test') && T.ACTION_OPTIONS.edit_routine.includes('program') && ['bubble_tl', 'bubble_tr', 'bubble_bl', 'bubble_br'].every((o) => T.ACTION_OPTIONS.set_appearance.includes(o)));
ok('asks first: edit_meal remove_item, ask_coach clear', T.isCardAction({ type: 'edit_meal', option: 'remove_item' }) && T.isCardAction({ type: 'ask_coach', option: 'clear' }));
ok('runs at once: servings, move_item, plain edit_meal, a coach question', ['servings', 'move_item', null].every((o) => !T.isCardAction({ type: 'edit_meal', option: o })) && !T.isCardAction({ type: 'ask_coach', option: null }));
ok('runs at once: test notification, program, bubble, plates', !T.isCardAction({ type: 'set_reminder', option: 'test' }) && !T.isCardAction({ type: 'edit_routine', option: 'program' }) && !T.isCardAction({ type: 'set_appearance', option: 'bubble_tl' }) && !T.isCardAction({ type: 'plates', option: null }));
ok('card words name the new ask-first options', T.CARD_ACTION_WORDS.includes('edit_meal remove_item') && T.CARD_ACTION_WORDS.includes('ask_coach clear'));
ok('target prefixes: copy_meals meal-, edit_routine lb-, plates none', T.ACTION_TARGET_PREFIXES.copy_meals.includes('meal-') && T.ACTION_TARGET_PREFIXES.edit_routine.includes('lb-') && T.ACTION_TARGET_PREFIXES.plates.length === 0);
eq('export ranges', [...T.EXPORT_DAYS], [7, 30, 90, 365]);

// --- the new notes: exactly the spec's sentences, and none answerable by its own echo
const NEW_NOTES = {
  plates: 'Say the total weight on the bar, like 100 kilos.',
  savedAmount: 'Say how much, like 200 grams or 2 servings.',
  servings: 'Say how many servings, like 2 servings.',
  removeWhich: 'Say which food to take out, and from which meal.',
  moveWhere: 'Say the food and where it goes, like the coffee to snacks.',
  exportDays: "Exports cover 7, 30 or 90 days, or a year, so it's the last 30 days.",
  coachClear: 'I left the coach chat as it is.',
  bubbleCorner: 'Say which corner, like top left.',
  programWhich: 'Say which lean bulk program, by its name.',
  copyWhich: 'Which logged meal should I copy?',
  platesUnit: 'Say the weights in one unit, like 100 kilos on a 20 kilo bar.',
};
for (const [k, v] of Object.entries(NEW_NOTES)) eq(`note ${k} as specified`, N[k], v);
for (const [k, v] of Object.entries(N)) ok(`note echo-safe: ${k}`, !L.hasLocalIntentPhrase(v) && !L.hasLocalIntentPhrase(L.forSpeech(v)), v);

// --- servings said: the number next to a servings word ("within two words"), never a change or another count
for (const [n, said] of [
  [2, '2 servings of the chili'],
  [2, 'I had two servings of the chili'],
  [2, '2 big servings'],
  [0.5, 'half a serving'],
  [0.5, 'half a portion of the lasagne'],
  [0.5, 'a half serving'],
  [1.5, 'one and a half servings'],
  [1.5, '1.5 helpings'],
  [1.5, 'a serving and a half'],
  [1, 'just a serving'],
  [1, 'one portion'],
  [0.25, 'a quarter of a serving'],
  [0.5, '1/2 serving'],
  [1.5, '1 1/2 servings'],
  [1.5, '1½ servings'],
])
  ok(`servings said: ${n} in "${said}"`, L.servingsSaid(n, said));
for (const [n, said] of [
  [1, 'half a serving'],
  [1, 'a quarter of a serving'],
  [1, 'a serving and a half'],
  [2, '1/2 serving'],
  [2, 'I had 2 more servings'],
  [1, 'a second helping of the chili'],
  [2, 'a couple of servings'],
  [1, 'a double portion'],
  [0.5, 'a third of a serving'],
  [1, 'a third of a serving'],
  [2, 'two bowls of chili'],
  [3, 'I had 3 eggs and the chili'],
  [2, 'make the chili 2'],
])
  ok(`servings not said: ${n} in "${said}"`, !L.servingsSaid(n, said));

// --- lifting talk (voiceSet.ts's own reading) and the plates numbers
eq('numbersIn adds lifting talk up (why plates needs more)', L.numbersIn('two twenty five'), [27]);
eq('lifting: two twenty five', L.liftingNumbersIn('what plates for two twenty five'), [225]);
eq('lifting: one thirty five on a forty five pound bar', L.liftingNumbersIn('one thirty five on a forty five pound bar'), [135, 45]);
eq('lifting: three fifteen', L.liftingNumbersIn('plates for three fifteen'), [315]);
eq('lifting: a weight heard as a clock', L.liftingNumbersIn('plates for 2:25'), [225]);
eq('lifting: a hundred and forty', L.liftingNumbersIn('a hundred and forty pounds'), [140]);
eq('lifting: digits are left to numbersIn', L.liftingNumbersIn('plates for 100 kilos'), []);
ok('weight said: lifting talk', L.weightNumberSaid(225, 'what plates for two twenty five'));
ok('weight said: digits', L.weightNumberSaid(100, 'what plates for 100 kilos?'));
ok('weight said: a hundred and forty', L.weightNumberSaid(140, 'plates for a hundred and forty'));
ok('weight not said: a number worked out', !L.weightNumberSaid(225, 'plates for 100'));

// --- export ranges as said: the number, or its span word (singular; not after "half" or another number)
for (const [days, said] of [
  [30, 'export my food diary for the last month'],
  [7, 'export my workouts for the last week'],
  [7, 'the last 7 days'],
  [30, 'the last 30 days'],
  [90, 'the last three months'],
  [90, 'the last 3 months'],
  [90, 'last quarter'],
  [365, 'the past year'],
  [365, 'the last 12 months'],
  [365, 'twelve months of workouts'],
  [365, '365 days'],
])
  ok(`export days said: ${days} in "${said}"`, L.exportDaysSaid(days, said));
for (const [days, said] of [
  [7, 'the last two weeks'],
  [30, 'the last 6 months'],
  [365, 'half a year'],
  [7, 'a 2 week export'],
  [90, 'last month'],
  [30, 'export my food diary'],
  [14, 'the last 14 days'],
])
  ok(`export days not said: ${days} in "${said}"`, !L.exportDaysSaid(days, said));

// --- the bubble's corner: its two words together, so a stray "right" never picks one
for (const [option, said] of [
  ['bubble_tl', 'move the bubble to the top left'],
  ['bubble_tl', 'top-left please'],
  ['bubble_tr', 'put the AI bubble in the upper right hand corner'],
  ['bubble_tr', 'put it on the right at the top'],
  ['bubble_bl', 'the bottom of the screen on the left'],
  ['bubble_bl', 'left bottom corner'],
  ['bubble_br', 'lower right'],
])
  ok(`corner said: ${option} in "${said}"`, L.bubbleCornerSaid(option, said));
for (const [option, said] of [
  ['bubble_tl', 'move the bubble to the left'],
  ['bubble_tl', 'move the bubble to the top'],
  ['bubble_tr', 'right, move the bubble to the top left'],
  ['bubble_br', 'move it to the bottom left, right?'],
  ['bubble_bl', 'top left'],
  ['bubble_xx', 'top left'],
])
  ok(`corner not said: ${option} in "${said}"`, !L.bubbleCornerSaid(option, said));

// --- clearing the coach chat: a clear word and a chat word, both said
for (const said of ['clear the coach chat', 'wipe my chat history', 'delete all my messages', 'reset the conversation with the coach'])
  ok(`coach clear said: "${said}"`, L.coachClearSaid(said));
for (const said of ['clear it', 'clear my water', 'open the coach chat', 'delete my breakfast', 'delete my weight history', 'reset my workout history', 'clear my history'])
  ok(`coach clear not said: "${said}"`, !L.coachClearSaid(said));

// --- normalisePlan: plates
p = one({ type: 'plates', amount: 100, unit: 'kg' }, 'what plates for 100 kilos?');
eq('plates: total said, kg', p.actions.map((a) => [a.type, a.amount, a.unit, a.amount2]), [['plates', 100, 'kg', null]]);
p = one({ type: 'plates', amount: 225, amount2: 15 }, 'plates for 225 on a 15 kilo bar');
eq('plates: the bar said is kept, and the one unit said is the unit of both', p.actions.map((a) => [a.amount, a.amount2, a.unit]), [[225, 15, 'kg']]);
p = one({ type: 'plates', amount: 225, unit: 'lb' }, 'what plates for two twenty five');
eq("plates: lifting talk; no unit word, so their own unit (never the model's)", p.actions.map((a) => [a.amount, a.unit]), [[225, null]]);
p = one({ type: 'plates', amount: 225, unit: 'lb', amount2: 20 }, 'plates for 225 pounds on a 20 kilo bar');
eq('plates: kilos and pounds both said -> dropped, asks for one unit', dropped(p), [0, [N.platesUnit]]);
p = one({ type: 'plates', amount: 100, unit: 'lb', amount2: 20 }, 'plates for 100 on a 20 kilo bar');
eq("plates: the unit said wins over the model's", p.actions.map((a) => [a.amount, a.amount2, a.unit]), [[100, 20, 'kg']]);
p = one({ type: 'plates', amount: 100, unit: 'kg' }, 'what plates for 100');
eq('plates: no unit word -> their own unit', p.actions.map((a) => a.unit), [null]);
p = one({ type: 'plates', amount: 100, unit: 'kg' }, 'plates for 100kg');
eq('plates: "100kg" written together', p.actions.map((a) => a.unit), ['kg']);
p = one({ type: 'plates', amount: 135 }, 'plates for 135 lbs');
eq('plates: lbs', p.actions.map((a) => a.unit), ['lb']);
p = one({ type: 'plates', amount: 140, unit: 'lb' }, 'plates for a hundred and forty pounds');
eq('plates: a hundred and forty', p.actions.map((a) => a.amount), [140]);
p = one({ type: 'plates', amount: 225 }, 'plates for 2:25');
eq('plates: a weight heard as a clock', p.actions.map((a) => a.amount), [225]);
p = one({ type: 'plates', amount: 100, unit: 'kg', amount2: 20 }, 'plates for 100 kilos');
eq('plates: a bar nobody said -> none (the app uses its own)', p.actions.map((a) => a.amount2), [null]);
p = one({ type: 'plates', amount: 100, unit: 'g' }, 'plates for 100');
eq('plates: a unit other than kg or lb -> none', p.actions.map((a) => [a.amount, a.unit]), [[100, null]]);
p = one({ type: 'plates', unit: 'kg' }, 'what plates should I put on');
eq('plates: no total -> dropped, asks for it', dropped(p), [0, [N.plates]]);
p = one({ type: 'plates', amount: 102.5, unit: 'kg' }, 'plates for a hundred kilos');
eq("plates: a total nobody said (the model's arithmetic) -> dropped", dropped(p), [0, [N.plates]]);
p = one({ type: 'plates', amount: 100, unit: 'kg', target_id: 'ex-1', text: 'bench', name: 'bench', option: 'kg', day: 'today', time: '08:00' }, 'plates for 100 kilos on bench');
eq('plates: nothing else is kept', p.actions.map((a) => [a.targetId, a.text, a.name, a.option, a.day, a.time]), [[null, null, null, null, null, null]]);

// --- normalisePlan: log_saved by weight
p = one({ type: 'log_saved', target_id: 'saved-12', amount: 200, unit: 'g' }, '200 grams of my overnight oats');
eq('saved by weight: grams said -> kept', p.actions.map((a) => [a.targetId, a.amount, a.unit]), [['saved-12', 200, 'g']]);
p = one({ type: 'log_saved', target_id: 'saved-12', amount: 200 }, 'log 200 grams of my overnight oats');
eq('saved by weight: the unit left out is taken from their words (never 200 servings)', p.actions.map((a) => [a.amount, a.unit]), [[200, 'g']]);
p = one({ type: 'log_saved', target_id: 'recipe-3', amount: 8, unit: 'oz' }, 'eight ounces of my chili');
eq('saved by weight: ounces in words', p.actions.map((a) => [a.amount, a.unit]), [[8, 'oz']]);
p = one({ type: 'log_saved', target_id: 'saved-12', amount: 200, unit: 'g' }, 'log 200 of my overnight oats');
eq('saved by weight: a number without its mass word -> dropped', dropped(p), [0, [N.savedAmount]]);
p = one({ type: 'log_saved', target_id: 'saved-12', amount: 200, unit: 'kg' }, '200 grams of my overnight oats');
eq('saved by weight: a unit changed (grams said, kg sent) -> dropped', dropped(p), [0, [N.savedAmount]]);
p = one({ type: 'log_saved', target_id: 'saved-12', unit: 'g' }, 'log my oats in grams');
eq('saved by weight: a unit with no number -> dropped', dropped(p), [0, [N.savedAmount]]);
p = one({ type: 'log_saved', target_id: 'saved-12', amount: 2 }, 'log 2 servings of my overnight oats');
eq('saved by servings: untouched', p.actions.map((a) => [a.amount, a.unit]), [[2, null]]);
p = one({ type: 'log_saved', target_id: 'saved-12', amount: 2 }, 'log 2 servings of my oats and 2 grams of creatine');
eq('saved by servings: the same number said in grams for another food never makes it grams', p.actions.map((a) => [a.amount, a.unit]), [[2, null]]);
p = one({ type: 'log_saved', target_id: RID, amount: 200, unit: 'g' }, 'log 200 grams of my usual overnight oats');
eq('saved by weight: a recent food had before', p.actions.map((a) => [a.targetId, a.amount, a.unit, a.option]), [[RID, 200, 'g', 'usual']]);
p = one({ type: 'log_saved', target_id: 'lib-41', amount: 300, unit: 'g' }, '300 grams of a big mac');
eq('saved by weight: a menu item reaches the executor (it says menu items go by servings)', p.actions.map((a) => [a.targetId, a.unit]), [['lib-41', 'g']]);
p = one({ type: 'log_supplement', name: 'creatine', amount: 5, unit: 'g' }, 'log my creatine');
eq('log_supplement keeps its own rules', p.actions.map((a) => [a.type, a.amount, a.unit]), [['log_supplement', 5, 'g']]);

// --- normalisePlan: edit_meal option servings
p = one({ type: 'edit_meal', option: 'servings', target_id: 'meal-88', amount: 2, unit: 'serving' }, 'I had 2 servings of the chili');
eq('servings: said -> kept, unit ignored', p.actions.map((a) => [a.option, a.targetId, a.amount, a.unit]), [['servings', 'meal-88', 2, null]]);
p = one({ type: 'edit_meal', option: 'servings', name: 'chili', amount: 0.5 }, 'I only had half a serving of the chili');
eq('servings: half a serving', p.actions.map((a) => [a.name, a.amount]), [['chili', 0.5]]);
p = one({ type: 'edit_meal', option: 'servings', target_id: 'meal-88', amount: 1.5 }, 'make the chili one and a half servings');
eq('servings: one and a half', p.actions.map((a) => a.amount), [1.5]);
p = one({ type: 'edit_meal', option: 'servings', target_id: 'meal-88', amount: 0.25 }, 'a quarter of a serving');
eq('servings: 0.25, the smallest', p.actions.map((a) => a.amount), [0.25]);
p = one({ type: 'edit_meal', option: 'servings', target_id: 'meal-88', amount: 10 }, '10 servings of rice');
eq('servings: 10, the largest', p.actions.map((a) => a.amount), [10]);
p = one({ type: 'edit_meal', option: 'servings', target_id: 'meal-88', amount: 2 }, 'I had more of the chili');
eq('servings: a number nobody said -> dropped', dropped(p), [0, [N.servings]]);
p = one({ type: 'edit_meal', option: 'servings', target_id: 'meal-88', amount: 2 }, 'I had 2 more servings of the chili');
eq('servings: "2 more" is not a total -> dropped', dropped(p), [0, [N.servings]]);
p = one({ type: 'edit_meal', option: 'servings', target_id: 'meal-88', amount: 2 }, 'make the chili 2 bowls');
eq('servings: no servings word -> dropped', dropped(p), [0, [N.servings]]);
p = one({ type: 'edit_meal', option: 'servings', target_id: 'meal-88', amount: 12 }, '12 servings');
eq('servings: over 10 -> dropped', dropped(p), [0, [N.servings]]);
p = one({ type: 'edit_meal', option: 'servings', target_id: 'meal-88', amount: 0.2 }, '0.2 servings');
eq('servings: under 0.25 -> dropped', dropped(p), [0, [N.servings]]);
p = one({ type: 'edit_meal', option: 'servings', target_id: 'meal-88' }, 'change the servings of my chili');
eq('servings: no number -> dropped', dropped(p), [0, [N.servings]]);
p = one({ type: 'edit_meal', option: 'servings', target_id: 'meal-88', amount: 300, unit: 'g' }, 'make it 300 grams');
eq('servings: grams are not servings -> dropped', dropped(p), [0, [N.servings]]);
p = one({ type: 'edit_meal', option: 'servings', amount: 2 }, 'make it 2 servings');
eq('servings: no meal named -> which meal', dropped(p), [0, [N.editWhich]]);
p = one({ type: 'edit_meal', option: 'servings', name: 'chili', amount: 2 }, '2 servings of the chili', 'food');
eq('servings: while a food card waits, a name is the card\'s', dropped(p), [0, [N.editCard]]);

// --- normalisePlan: edit_meal option remove_item (asks first)
p = one({ type: 'edit_meal', option: 'remove_item', target_id: 'meal-88', text: 'toast', amount: 2, unit: 'g' }, 'take the toast out of my breakfast');
eq('remove item: the food said -> kept, no amount or unit', p.actions.map((a) => [a.option, a.targetId, a.text, a.amount, a.unit]), [['remove_item', 'meal-88', 'toast', null, null]]);
ok('remove item asks first', T.isCardAction(p.actions[0]));
p = one({ type: 'edit_meal', option: 'remove_item', target_id: 'meal-88' }, 'take something out of my breakfast');
eq('remove item: no food -> dropped', dropped(p), [0, [N.removeWhich]]);
p = one({ type: 'edit_meal', option: 'remove_item' }, 'take it out');
eq('remove item: nothing named -> the food and the meal', dropped(p), [0, [N.removeWhich]]);
p = plan([{ type: 'edit_meal', option: 'remove_item', target_id: 'meal-88', text: 'toast' }, { type: 'add_water', amount: 1, unit: 'glass' }], 'take the toast out of my breakfast and add a glass of water');
eq('remove item: moved last', types(p), ['add_water', 'edit_meal']);
p = plan([{ type: 'edit_meal', option: 'remove_item', target_id: 'meal-88', text: 'toast' }, { type: 'delete_meal', target_id: 'meal-91' }], 'take the toast out and delete my lunch');
eq('remove item: one ask-first action per turn', [p.actions.length, p.notes], [1, [N.oneCard]]);
p = one({ type: 'edit_meal', option: 'remove_item', text: 'toast' }, 'take the toast out', 'food');
eq('remove item: while a food card waits, needs a listed meal id', dropped(p), [0, [N.editCard]]);
p = one({ type: 'edit_meal', option: 'remove_item', target_id: 'meal-88', text: 'toast' }, 'take the toast out of my breakfast', 'food');
eq('remove item: a listed meal id while a card waits -> kept', types(p), ['edit_meal']);

// --- normalisePlan: edit_meal option move_item
p = one({ type: 'edit_meal', option: 'move_item', target_id: 'meal-88', text: 'coffee', meal: 'snack', amount: 300, unit: 'g' }, 'move the coffee to snacks');
eq('move item: food and slot -> kept, no amount or unit', p.actions.map((a) => [a.option, a.text, a.meal, a.amount, a.unit]), [['move_item', 'coffee', 'snack', null, null]]);
ok('move item runs at once', !T.isCardAction(p.actions[0]));
p = one({ type: 'edit_meal', option: 'move_item', text: 'coffee', day: 'yesterday' }, 'the coffee was yesterday');
eq('move item: the food alone finds the meal; a day is where it goes', p.actions.map((a) => [a.text, a.day]), [['coffee', 'yesterday']]);
p = one({ type: 'edit_meal', option: 'move_item', target_id: 'meal-88', text: 'coffee', time: '15:00' }, 'move the coffee to 3 pm');
eq('move item: a time', p.actions.map((a) => a.time), ['15:00']);
p = one({ type: 'edit_meal', option: 'move_item', target_id: 'meal-88', text: 'coffee' }, 'move the coffee');
eq('move item: nowhere to go -> dropped', dropped(p), [0, [N.moveWhere]]);
p = one({ type: 'edit_meal', option: 'move_item', target_id: 'meal-88', meal: 'snack' }, 'move it to snacks');
eq('move item: no food -> dropped', dropped(p), [0, [N.moveWhere]]);
p = one({ type: 'edit_meal', option: 'move_item', target_id: 'meal-88', text: 'coffee', time: 'later' }, 'move the coffee to later');
eq('move item: a time that does not read -> asks the time', dropped(p), [0, [N.time]]);

// --- normalisePlan: a plain edit_meal keeps batch 1's rules
p = one({ type: 'edit_meal', target_id: 'meal-88', text: 'rice', amount: 300 }, 'change my lunch rice to 300 grams');
eq('plain edit: grams said -> kept with g, no option', p.actions.map((a) => [a.option, a.amount, a.unit]), [[null, 300, 'g']]);
p = one({ type: 'edit_meal', target_id: 'meal-88', text: 'eggs', amount: 3, unit: 'g' }, 'change the eggs to 3');
eq('plain edit: a count is not grams', dropped(p), [0, [N.grams]]);
p = one({ type: 'edit_meal', target_id: 'meal-88' }, 'change my lunch');
eq('plain edit: nothing to change', dropped(p), [0, [N.editWhat]]);
p = one({ type: 'edit_meal', option: 'rename', target_id: 'meal-88', meal: 'dinner' }, 'move my lunch to dinner');
eq('plain edit: an unknown option is no option', p.actions.map((a) => [a.option, a.meal]), [[null, 'dinner']]);

// --- normalisePlan: copy_meals, one logged entry again
p = one({ type: 'copy_meals', target_id: 'meal-91' }, 'log the chicken bowl again');
eq('copy one: a listed meal id, no from_day -> kept', p.actions.map((a) => [a.targetId, a.fromDay]), [['meal-91', null]]);
p = one({ type: 'copy_meals', name: 'chicken bowl', meal: 'dinner' }, 'have the chicken bowl again for dinner');
eq('copy one: its title -> kept', p.actions.map((a) => [a.name, a.meal]), [['chicken bowl', 'dinner']]);
p = one({ type: 'copy_meals', name: 'chicken bowl', from_day: 'yesterday' }, "log yesterday's chicken bowl again");
eq('copy one: title and day', p.actions.map((a) => [a.name, a.fromDay]), [['chicken bowl', 'yesterday']]);
p = one({ type: 'copy_meals', from_day: 'yesterday' }, "copy yesterday's meals");
eq('copy a day: from_day alone, as before', p.actions.map((a) => a.fromDay), ['yesterday']);
p = one({ type: 'copy_meals', meal: 'dinner' }, 'copy dinner');
eq('copy: nothing to copy from -> dropped', p.actions.length, 0);
p = one({ type: 'copy_meals', target_id: 'meal-999' }, 'log that meal again');
eq('copy: an unlisted meal id is no target -> dropped', p.actions.length, 0);
p = one({ type: 'copy_meals', target_id: 'saved-12' }, 'log my oats again');
eq('copy: a saved meal id is never a logged entry -> dropped', p.actions.length, 0);
// The raw planner output the review found: a dropped id with a from_day must not become "copy that whole day".
p = one({ type: 'copy_meals', target_id: 'saved-12', from_day: 'monday' }, "have Monday's chicken bowl again");
eq('copy: a dropped id with a from_day -> dropped with a question, never the whole day', dropped(p), [0, [N.copyWhich]]);
p = one({ type: 'copy_meals', target_id: 'meal-999', from_day: 'yesterday' }, "log yesterday's chicken bowl again");
eq('copy: an unlisted meal id with a from_day -> dropped with a question', dropped(p), [0, [N.copyWhich]]);
p = one({ type: 'copy_meals', target_id: RID, from_day: 'yesterday' }, "log yesterday's oats again");
eq('copy: a recent- id with a from_day -> dropped with a question', dropped(p), [0, [N.copyWhich]]);
p = one({ type: 'copy_meals', target_id: 'saved-12', name: 'chicken bowl', from_day: 'monday' }, "have Monday's chicken bowl again");
eq('copy: a dropped id with a title -> the title (one entry)', p.actions.map((a) => [a.targetId, a.name, a.fromDay]), [[null, 'chicken bowl', 'monday']]);
// A meal word as the name is the slot.
p = one({ type: 'copy_meals', name: 'breakfast', from_day: 'yesterday' }, "copy yesterday's breakfast");
eq('copy: name "breakfast" is the slot: the slot copy', p.actions.map((a) => [a.name, a.meal, a.fromDay]), [[null, 'breakfast', 'yesterday']]);
p = one({ type: 'copy_meals', name: "yesterday's dinner", from_day: 'yesterday', meal: 'lunch' }, "copy yesterday's dinner for lunch");
eq('copy: a slot name with no entry: that slot is what is copied', p.actions.map((a) => [a.name, a.meal]), [[null, 'dinner']]);
p = one({ type: 'copy_meals', name: 'lunch', target_id: 'meal-91', meal: 'breakfast' }, "have yesterday's lunch again for breakfast");
eq('copy: one listed entry keeps the slot it goes in', p.actions.map((a) => [a.targetId, a.name, a.meal]), [['meal-91', null, 'breakfast']]);
p = one({ type: 'copy_meals', name: 'supper' }, 'copy supper');
eq('copy: a slot name and no day -> nothing to copy from', p.actions.length, 0);
for (const [name, want] of [['breakfast', 'breakfast'], ['Supper', 'dinner'], ['snacks', 'snack'], ["yesterday's lunch", 'lunch'], ['my dinner', 'dinner'], ['breakfast burrito', null], ['chicken bowl', null], ['lunch box salad', null]])
  eq(`slot word: "${name}"`, L.slotWord(name), want);

// --- normalisePlan: open_screen export ranges
const exp = (o, utterance) => one({ type: 'open_screen', ...o }, utterance);
p = exp({ screen: 'export_diary', amount: 30 }, 'export my food diary for the last month');
eq('export: a month -> 30, no note', [p.actions.map((a) => [a.screen, a.amount]), p.notes], [[['export_diary', 30]], []]);
p = exp({ screen: 'export_workouts', amount: 7 }, 'export my workouts for the last week');
eq('export: a week -> 7', p.actions.map((a) => a.amount), [7]);
p = exp({ screen: 'export_doctor_pdf', amount: 90 }, 'make a PDF for my doctor for the last three months');
eq('export: three months -> 90', p.actions.map((a) => a.amount), [90]);
p = exp({ screen: 'export_health', amount: 365 }, 'export my health readings for the past year');
eq('export: a year -> 365', p.actions.map((a) => a.amount), [365]);
p = exp({ screen: 'export_daily', amount: 365 }, 'export my daily totals for the last 12 months');
eq('export: 12 months -> 365', p.actions.map((a) => a.amount), [365]);
p = exp({ screen: 'export_diary', amount: 14 }, 'export my food diary for the last two weeks');
eq('export: a range it lacks -> kept, 30 days, says so', [p.actions.map((a) => [a.screen, a.amount]), p.notes], [[['export_diary', 30]], [N.exportDays]]);
p = exp({ screen: 'export_diary', amount: 7 }, 'export my food diary for the last two weeks');
eq('export: a range nobody said ("two weeks" is not a week) -> 30, says so', [p.actions.map((a) => a.amount), p.notes], [[30], [N.exportDays]]);
p = exp({ screen: 'export_nutrition_pdf', amount: 365 }, 'export a nutrition report for half a year');
eq('export: half a year is not a year', [p.actions.map((a) => a.amount), p.notes], [[30], [N.exportDays]]);
p = exp({ screen: 'export_diary' }, 'export my food diary');
eq('export: no range -> none, no note', [p.actions.map((a) => a.amount), p.notes], [[null], []]);
p = exp({ screen: 'export_diary', amount: 14 }, 'export my food diary');
eq("export: a range the model made up, none said -> the screen's own, no note", [p.actions.map((a) => a.amount), p.notes], [[null], []]);
p = exp({ screen: 'export_doctor_pdf', amount: 90 }, 'make a PDF for my doctor');
eq('export: a valid range nobody said -> none, no note', [p.actions.map((a) => a.amount), p.notes], [[null], []]);
p = exp({ screen: 'export_diary', amount: 30, unit: 'kg', amount2: 5 }, 'export my diary for the last month');
eq('export: no unit or second number', p.actions.map((a) => [a.amount, a.unit, a.amount2]), [[30, null, null]]);
p = exp({ screen: 'report', amount: 30 }, 'show my report for the last month');
eq('other screens: the amount goes silently', [p.actions.map((a) => [a.screen, a.amount]), p.notes], [[['report', null]], []]);
p = exp({ screen: 'export', amount: 14 }, 'open the export screen');
eq('the plain export screen: the amount goes silently', [p.actions.map((a) => a.amount), p.notes], [[null], []]);
p = plan([...Array.from({ length: 5 }, () => ({ amount: 100, unit: 'ml' })), { type: 'open_screen', screen: 'export_diary', amount: 14 }], 'water and my diary for two weeks');
eq('export: the range note only when the export runs (6th of 6 is cut)', p.notes, [N.partial]);
p = plan([{ type: 'open_screen', screen: 'export_diary', amount: 14 }, ...Array.from({ length: 5 }, () => ({ amount: 100, unit: 'ml' }))], 'my diary for two weeks and water');
ok('export: kept first, so its range note is said', p.notes.includes(N.exportDays) && p.actions[0].type === 'open_screen', JSON.stringify(p.notes));

// --- normalisePlan: set_reminder option test
p = one({ type: 'set_reminder', option: 'test' }, 'send me a test notification');
eq('test notification: kept with nothing else', p.actions.map((a) => [a.type, a.option, a.targetId, a.name, a.time, a.days, a.on]), [['set_reminder', 'test', null, null, null, null, null]]);
p = one({ type: 'set_reminder', option: 'test', target_id: 'reminder-water', name: 'water', time: '08:00', days: 'weekdays', on: 'on' }, 'send a test notification on weekdays at 8');
eq('test notification: reminder, time, days and switch ignored', p.actions.map((a) => [a.option, a.targetId, a.name, a.time, a.days, a.on]), [['test', null, null, null, null, null]]);
p = one({ type: 'set_reminder', target_id: 'reminder-water' }, 'my water reminder');
eq('a plain reminder change still needs a time, a switch or days', p.actions.length, 0);

// --- normalisePlan: ask_coach option clear (asks first)
p = one({ type: 'ask_coach', option: 'clear' }, 'clear the coach chat');
eq('coach clear: said -> kept, no question text', p.actions.map((a) => [a.type, a.option, a.text]), [['ask_coach', 'clear', null]]);
ok('coach clear asks first', T.isCardAction(p.actions[0]));
p = one({ type: 'ask_coach', option: 'clear', text: 'clear chat' }, 'wipe my chat history');
eq('coach clear: the model\'s text goes', p.actions.map((a) => a.text), [null]);
p = one({ type: 'ask_coach', option: 'clear' }, 'clear it');
eq('coach clear: no chat word -> dropped', dropped(p), [0, [N.coachClear]]);
p = one({ type: 'ask_coach', option: 'clear' }, 'open the coach chat');
eq('coach clear: no clear word -> dropped', dropped(p), [0, [N.coachClear]]);
p = one({ type: 'ask_coach', option: 'clear', text: 'why am I not losing weight' }, 'why am I not losing weight');
eq('coach clear: never turned into a question instead', dropped(p), [0, [N.coachClear]]);
p = plan([{ type: 'ask_coach', option: 'clear' }, { type: 'add_water', amount: 1, unit: 'glass' }], 'clear the coach chat and add a glass of water');
eq('coach clear: moved last', types(p), ['add_water', 'ask_coach']);
p = plan([{ type: 'ask_coach', option: 'clear' }, { type: 'edit_meal', option: 'remove_item', target_id: 'meal-88', text: 'toast' }], 'clear the coach chat and take the toast out of my breakfast');
eq('coach clear and remove item: one ask-first action per turn', [types(p), p.notes], [['ask_coach'], [N.oneCard]]);
p = one({ type: 'ask_coach' }, 'why am I not losing weight');
eq('a coach question still falls back to what they said', p.actions.map((a) => [a.option, a.text]), [[null, 'why am I not losing weight']]);

// --- normalisePlan: set_appearance, the bubble's corner
p = one({ type: 'set_appearance', option: 'bubble_tl' }, 'move the bubble to the top left');
eq('bubble: the corner said -> kept', p.actions.map((a) => a.option), ['bubble_tl']);
p = one({ type: 'set_appearance', option: 'bubble_br' }, 'put the AI bubble in the bottom right corner');
eq('bubble: bottom right', p.actions.map((a) => a.option), ['bubble_br']);
p = one({ type: 'set_appearance', option: 'bubble_tl' }, 'move the bubble to the left');
eq('bubble: only a side said -> dropped', dropped(p), [0, [N.bubbleCorner]]);
p = one({ type: 'set_appearance', option: 'bubble_bl' }, 'move the bubble out of the way');
eq('bubble: no corner said -> dropped', dropped(p), [0, [N.bubbleCorner]]);
p = one({ type: 'set_appearance', option: 'bubble_tr' }, 'right, move the bubble to the top left');
eq('bubble: a corner other than the one said -> dropped', dropped(p), [0, [N.bubbleCorner]]);
p = one({ type: 'set_appearance', option: 'dark' }, 'switch to dark mode');
eq('appearance: dark still runs', p.actions.map((a) => a.option), ['dark']);
p = one({ type: 'set_units', option: 'lb' }, 'use pounds');
eq('units: unchanged', p.actions.map((a) => a.option), ['lb']);
p = one({ type: 'set_units', option: 'bubble_tl' }, 'top left');
eq('units: a corner is not a unit', p.actions.length, 0);

// --- normalisePlan: edit_routine option program
p = one({ type: 'edit_routine', option: 'program', target_id: 'lb-upper-lower-4', text: 'bench, squat', days: 'monday', amount: 4 }, 'add the upper lower lean bulk program on monday');
eq('program: a listed lb- id -> kept, nothing else', p.actions.map((a) => [a.option, a.targetId, a.text, a.days, a.amount]), [['program', 'lb-upper-lower-4', null, null, null]]);
ok('program runs at once', !T.isCardAction(p.actions[0]));
p = one({ type: 'edit_routine', option: 'program', name: 'full body' }, 'add the full body lean bulk program');
eq('program: by name', p.actions.map((a) => [a.targetId, a.name]), [[null, 'full body']]);
p = one({ type: 'edit_routine', option: 'program' }, 'add a lean bulk program');
eq('program: none named -> dropped', dropped(p), [0, [N.programWhich]]);
p = one({ type: 'edit_routine', option: 'program', target_id: 'routine-4' }, 'add my push day as a program');
eq('program: a routine id is not a program -> dropped', dropped(p), [0, [N.programWhich]]);
p = one({ type: 'edit_routine', option: 'program', target_id: 'lb-full-9' }, 'add the lean bulk program');
eq('program: an lb- id CONTEXT did not list -> dropped', dropped(p), [0, [N.programWhich]]);
p = one({ type: 'edit_routine', option: 'delete', target_id: 'lb-full-2' }, 'delete the full body program');
eq('routines: a program id is never a routine', dropped(p), [0, [N.routineWhich]]);
p = one({ type: 'edit_routine', option: 'add_exercise', target_id: 'routine-4', text: 'face pulls' }, 'add face pulls to my pull day');
eq('routines: batch 2 unchanged', p.actions.map((a) => [a.option, a.targetId, a.text]), [['add_exercise', 'routine-4', 'face pulls']]);

// --- normalisePlan: delete_set keeps a clock (it picks among a cardio machine's sessions)
p = one({ type: 'delete_set', target_id: 'ex-1', time: '07:00' }, 'delete my 7 am treadmill session');
eq('delete_set: a clock time -> kept', p.actions.map((a) => [a.targetId, a.time]), [['ex-1', '07:00']]);
p = one({ type: 'delete_set', target_id: 'ex-1', time: 'this morning' }, 'delete my treadmill session from this morning');
eq('delete_set: not a clock -> none', p.actions.map((a) => a.time), [null]);
p = one({ type: 'delete_set', target_id: 'ex-1', amount: 3, time: '18:00' }, 'delete set 3');
eq('delete_set: a set number said is kept beside it', p.actions.map((a) => [a.amount, a.time]), [[3, '18:00']]);
ok('delete_set docs name the time field', /time = the clock they said/.test(T.ACTION_DOCS.delete_set));

console.log(`${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
