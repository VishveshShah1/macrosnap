// Tier 2, Hindi-belt North Indian: dal, kadhi and pulses (DISHES.md group 18). Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier2/dal-kadhi.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 4.5 g a teaspoon and 13.6 g a tablespoon, ghee 4.3 and 12.8 g, salt 6 g a teaspoon, turmeric 3.0 g, chilli
// and coriander powder 1.8 g, cumin 2.1 g, mustard seed 2.0 g, fenugreek seed 3.7 g a teaspoon, a green chilli 4 g, a
// garlic clove 3 g); cups are 240 ml. Any other measure names its USDA food. Ginger by the inch is 6 g an inch (assumed,
// as tier 1's kathol does); ginger-garlic paste is half ginger (USDA 2 g a tsp) and half garlic (USDA 2.8 g a tsp),
// an assumed split as in tier 1. "Oil" with no kind is sunflower oil (tier 2's default, assumed).
//
// Left out everywhere, and named in each dish: hing, curry leaves, kasuri methi, ajwain, garam masala and amchur (no
// USDA entry; amchur and garam masala are a few grams at most), whole spices that stay in the pot (bay leaf,
// cinnamon stick, cloves, cardamom pods) and one to three dried red chillies (under 1 g).
//
// Dal is weighed dry: the build turns it into USDA's cooked form (tuvar_dal, chana_dal, urad_dal, moong_dal,
// masoor_dal, kala_chana, white_peas). Water is never an ingredient; it only changes the cooked weight (`yield`).
// One rule for water in every dal: every amount the recipe lists counts, including water added later to thin the dal;
// where the method names the amount actually added, the method's amount is used; a range counts at its middle; water
// "as required" or "if needed" with no amount counts as none. Boil-off: 10% of the pot for a dal simmered a few minutes
// after pressure cooking (assumed, as tier 1's dals; FSANZ AUSNUT gives −10% for dishes where mature legumes are the
// major ingredient, boiled or pressure cooked).

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

const FSANZ_LEGUME_DISH =
  'FSANZ AUSNUT weight-change factors: dishes where mature legumes are the major ingredient (bean stew, lentil stew, chilli con carne), boiled, pressure cooked or fried, −10%';

export const DISHES = [
  {
    id: 'arhar-dal',
    name: 'Arhar dal',
    aliases: [
      'arhar ki dal', 'arhar daal', 'arhar dal tadka', 'toor dal tadka', 'tuvar dal tadka', 'tur dal tadka', 'dal tadka',
      'अरहर दाल', 'अरहर की दाल', 'दाल तड़का', 'homestyle toor dal', 'toor dal', 'tur dal'],
    group: 'Dal, kadhi and pulses',
    processing: 'whole',
    refined_carbs: false,
    // The everyday North Indian toor dal with a ghee tadka: no sugar, kokum or peanuts (that is the Gujarati dal). Per
    // 100 g dry toor dal. Both recipes weigh 1 cup of dal at 190 g, so neither is scaled; the batch is their mean ×0.526.
    // Veg Recipes of India (A, Dassana Amit) and Swasthi's Recipes (B, Indian Healthy Recipes). Tomato: 65 g (A) and
    // 150 g (B), both weighed. A alone cooks 50 g onion (weighed) with the dal, at half; B alone ½ inch ginger (optional,
    // 3 g), at half. Garlic: 4–5 medium cloves (A, taken as 4.5) and 3 cloves (B), 3 g each. Green chilli: 2 (A) and 1–2
    // (B, taken as 1.5). Turmeric ½ tsp (A) and ¼ tsp (B); chilli powder ¼–½ tsp (A, taken as ⅜) and ½ tsp (B); mustard
    // seed 1 tsp (A) and ½ tsp (B); cumin seed 1 tsp (A) and ¾–1 tsp (B, taken as ⅞). Coriander leaves 2 tbsp in both
    // (USDA ¼ cup = 4 g). Salt: A says "as required", so B's 1 tsp is used for both. Left out: hing, curry leaves and
    // dried red chillies (both).
    batch: [
      ['tuvar_dal', 100], ['tomato', 56.58], ['onion', 13.16], ['garlic', 5.92], ['ginger', 0.79], ['green_chilli', 3.68],
      ['turmeric', 0.59], ['chilli_powder', 0.41], ['mustard_seed', 0.79], ['cumin', 1.04], ['coriander_leaves', 1.05],
      ['salt', 3.16],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // The tadka: 2 tbsp ghee in both (A "ghee or oil", B "ghee or oil (30 ml)"), 25.6 g per 190 g dal, so 13.47 g per
    // 100 g. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'ghee', g: 13.47, heavy_factor: 2 },
    yield: {
      water_g: 363.2,
      loss_pct: 10,
      how: 'Everything plus the water (A: 2 cups to pressure cook and the 1 cup it lists for thinning, 720 g; B: 2 cups to pressure cook and the ¾ cup its method adds, 660 g; B’s ¼ cup cooked off in the tadka is not counted; mean 690 g per 190 g dal, 363.2 g per 100 g), less 10% boiled off in the short simmer after pressure cooking (assumed, as tier 1’s dals; FSANZ gives −10% for dishes where mature legumes are the major ingredient).',
    },
    servings: [katori(205, 'a medium dal, about 1.03 g/ml (assumed: it is mostly water, as the Gujarati dal)')],
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Toor dal (homestyle arhar dal)', url: 'https://www.vegrecipesofindia.com/toor-dal-arhar-dal/' },
      { cite: "Swasthi's Recipes (Indian Healthy Recipes), Toor dal (arhar dal)", url: 'https://www.indianhealthyrecipes.com/toor-dal-arhar-dal/' },
      { cite: FSANZ_LEGUME_DISH },
    ],
  },

  {
    id: 'dal-fry',
    name: 'Dal fry',
    aliases: [
      'daal fry', 'dal fry tadka', 'dhaba dal fry', 'dhaba style dal fry', 'dhabe wali dal', 'arhar dal fry', 'toor dal fry',
      'tuvar dal fry', 'दाल फ्राई', 'ढाबा दाल फ्राई', 'अरहर दाल फ्राई', 'yellow dal fry',
    ],
    group: 'Dal, kadhi and pulses',
    processing: 'whole',
    refined_carbs: false,
    // The thick dhaba-style dal: boiled dal stirred into an onion-tomato masala fried in the fat. Per 100 g dry dal.
    // Hebbar's Kitchen (A, "dhaba style"): ¾ cup toor dal (USDA raw pigeon peas 205 g a cup, 153.75 g), scaled ×0.650.
    // Cook with Manali (B): 150 g toor and 50 g masoor dal, both weighed, scaled to A's dal ×0.769 and then ×0.650, so
    // the dal is 87.5 g toor and 12.5 g masoor (B's masoor counts at half). Onion: 1 (A) and 1 medium (B), 110 g each
    // (USDA medium; piece size assumed). Tomato: 1 (A) and 2 medium (B), USDA medium 123 g. Ginger and garlic: A's 1 tsp
    // paste, split half and half; B's 7–8 large garlic cloves (taken as 7.5, 3 g each) and 1½ inch ginger (9 g). Green
    // chilli 1 in both. Turmeric ¼ tsp (A) and ½ tsp (B); chilli powder ½ tsp (A) and ⅛ tsp (B); cumin seed 1 tsp (A)
    // and ½ tsp (B); coriander leaves 1 tbsp in both (USDA ¼ cup = 4 g); salt 1 tsp in both. A alone has 1 tsp mustard
    // seed and ½ tsp coriander powder, each at half. Left out: garam masala (¼ and ⅛ tsp), kasuri methi (1 tsp in both),
    // a dried red chilli (both), hing (both) and curry leaves (A).
    batch: [
      ['tuvar_dal', 87.5], ['masoor_dal', 12.5], ['onion', 63.27], ['tomato', 101.5], ['garlic', 6.08], ['ginger', 2.58],
      ['green_chilli', 2.3], ['turmeric', 0.62], ['chilli_powder', 0.35], ['coriander_powder', 0.29], ['cumin', 0.95],
      ['mustard_seed', 0.65], ['coriander_leaves', 0.58], ['salt', 3.45],
    ],
    cook: { veg: 'veg_stirfry' },
    rf: { tomato: 'tomato_fried' },
    // The fat the masala is fried in: 1 tbsp ghee (A, 12.8 g) and 1 tbsp oil "or ghee" (B), counted as 1 tbsp ghee,
    // 12.8 g, ×0.769 = 9.84 g: A cooks in ghee and B allows it (the type is a judgement; of the other two recipes read,
    // Swasthi's names ghee first and Veg Recipes of India oil). Mean 11.32 g per 153.75 g dal, 7.36 g per 100 g. Both
    // measure one spoon, so this is lighter than the arhar dal. B's oil poured on the smoking charcoal (dhungar) has no
    // amount and is not eaten, so it is left out.
    // Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'ghee', g: 7.36, heavy_factor: 2 },
    yield: {
      water_g: 481.6,
      loss_pct: 10,
      how: 'Everything plus the water (A: the 3 cups its method pressure cooks in, 720 g; its list says 3½ but the method adds no more; B: 3 cups to boil, 1 cup to thin and about 2 tbsp in the masala, 990 g, ×0.769 = 761 g; mean 740.5 g per 153.75 g dal, 481.6 g per 100 g), less 10% boiled off in the simmer (assumed, as tier 1’s dals; FSANZ gives −10% for dishes where mature legumes are the major ingredient).',
    },
    servings: [katori(205, 'about 1.03 g/ml (assumed, as the Gujarati dal: by these recipes the wateriest dal here, 83% water, though dhabas serve it thick)')],
    estimated: 'Masoor dal is counted as cooked whole lentils (USDA has no split red lentils cooked).',
    sources: [
      { cite: "Hebbar's Kitchen, Dal fry (dhaba style)", url: 'https://hebbarskitchen.com/dal-fry-recipe-dal-recipe-arhar-dal-fry/' },
      { cite: 'Cook with Manali (Manali Singh), Dal fry', url: 'https://www.cookwithmanali.com/dal-fry/' },
      { cite: FSANZ_LEGUME_DISH },
    ],
  },

  {
    id: 'masoor-dal',
    name: 'Masoor dal',
    aliases: [
      'masoor ki dal', 'masoor daal', 'masur dal', 'masur ki dal', 'dhuli masoor dal', 'lal masoor dal', 'masoor dal tadka',
      'मसूर दाल', 'मसूर की दाल', 'लाल मसूर दाल', 'red masoor dal', 'red lentil dal', 'red lentil curry', 'musur dal'],
    group: 'Dal, kadhi and pulses',
    processing: 'whole',
    refined_carbs: false,
    // Split red lentils, pressure cooked with tomato and finished with a ghee tadka. Per 100 g dry masoor dal. Cook with
    // Manali (A): 1 cup, which its method weighs at about 185 g, scaled ×0.541. Swasthi's Recipes (B, Indian Healthy
    // Recipes): ½ cup weighed at 95 g, scaled to A's dal ×1.947 and then ×0.541. B adds 2 tbsp moong dal (23 g,
    // weighed; optional, but cooked into the dal), at half. Tomato: 1 medium (A, USDA 123 g) and 2 medium, ½–¾ cup
    // deseeded and chopped (B, taken as ⅝ cup, USDA 180 g a cup). Garlic: 3–4 large cloves (A, taken as 3.5) and 2
    // cloves (B), 3 g each. Turmeric ½ tsp (A) and ¼ tsp (B); chilli powder ½ tsp (A) and ¼–½ tsp (B, taken as ⅜); cumin
    // seed ¾ tsp (A) and ½ tsp (B); coriander leaves 1 tbsp (A) and 2 tbsp (B), USDA ¼ cup = 4 g; salt 1 tsp (A) and
    // ½ tsp (B). A alone: 1 medium onion (110 g, piece size assumed) and ½ inch ginger (3 g); B alone: 1 green chilli
    // and ¼ tsp mustard seed (both optional); each at half. Left out: B's lemon juice (to serve), garam masala (⅛ tsp)
    // and ½ tsp kasuri methi; hing; dried red chillies and A's curry leaves.
    batch: [
      ['masoor_dal', 100], ['moong_dal', 12.1], ['tomato', 92.45], ['onion', 29.73], ['garlic', 6.0], ['ginger', 0.81],
      ['green_chilli', 2.1], ['turmeric', 0.8], ['chilli_powder', 0.6], ['cumin', 0.98], ['mustard_seed', 0.26],
      ['coriander_leaves', 1.32], ['salt', 3.2],
    ],
    cook: { veg: 'veg_stirfry' }, // onion and garlic fried in the tadka; the tomato cooks with the dal
    rf: { tomato: 'tomato_boiled' },
    // The tadka: 1½ tbsp ghee (A, 19.2 g; it allows oil) and 1–2 tbsp ghee (B, taken as 1½, 19.2 g, ×1.947 = 37.4 g);
    // mean 28.3 g per 185 g dal, 15.29 g per 100 g. B uses twice A's ghee for its dal. Heavy is ×2 (assumed: no
    // published restaurant figure found).
    fat: { type: 'ghee', g: 15.29, heavy_factor: 2 },
    yield: {
      water_g: 400.7,
      loss_pct: 10,
      how: 'Everything plus the water (A: 3 cups to pressure cook and the ½ cup its method adds, 840 g; B: 1¼–1½ cups, taken as 1⅜, 330 g, ×1.947 = 642.6 g; mean 741.3 g per 185 g dal, 400.7 g per 100 g), less 10% boiled off in the short simmer (assumed, as tier 1’s dals; FSANZ gives −10% for dishes where mature legumes are the major ingredient).',
    },
    servings: [katori(205, 'a medium dal, about 1.03 g/ml (assumed: it is mostly water, as the Gujarati dal)')],
    estimated: 'Split red lentils are counted as cooked whole lentils and split moong as cooked whole mung beans (USDA analysed neither split dal cooked): a little more fibre than the real dish.',
    sources: [
      { cite: 'Cook with Manali (Manali Singh), Simple masoor dal (red lentil dal)', url: 'https://www.cookwithmanali.com/simple-masoor-dal-recipe-red-lentil-dal/' },
      { cite: "Swasthi's Recipes (Indian Healthy Recipes), Masoor dal (red lentil dal)", url: 'https://www.indianhealthyrecipes.com/masoor-dal-recipe/' },
      { cite: FSANZ_LEGUME_DISH },
    ],
  },

  {
    id: 'chana-dal',
    name: 'Chana dal',
    aliases: [
      'chane ki dal', 'chana daal', 'channa dal', 'chana dal tadka', 'chana dal fry', 'dhaba chana dal', 'चना दाल',
      'चने की दाल', 'चना दाल तड़का', 'bengal gram dal', 'split chickpea dal', 'split chickpea curry',
    ],
    group: 'Dal, kadhi and pulses',
    processing: 'whole',
    refined_carbs: false,
    // Split Bengal gram cooked soft and stirred into an onion-tomato masala, with a tadka. Per 100 g dry chana dal. Both
    // recipes weigh 1 cup of dal at 205 g, so neither is scaled; the batch is their mean ×0.488. Cook with Manali (A) and
    // Swasthi's Recipes (B, Indian Healthy Recipes); neither soaks the dal. Onion 160 g (A) and 100 g (B), tomato 285 g
    // (A) and 150 g (B), all weighed. Garlic: 6 large cloves (A, 3 g each) and 11 g in the masala plus 4 g in the tadka
    // (B, weighed). Ginger: 1½ inch (A, 9 g) and 6 g plus 4 g (B, weighed). Green chilli: 1 (A) and 2 (B). Turmeric ½ tsp
    // in both. Chilli powder ½ tsp (A) and ½ tsp plus ¼ tsp in the tadka (B). Coriander powder ½ tsp (A) and 1 tsp (B).
    // Cumin: 1 tsp seed (A) and ½ tsp ground plus ½ tsp seed (B). Coriander leaves 2 tbsp (A) and 3 tbsp (B), USDA ¼ cup
    // = 4 g. Salt 1¼ tsp (A) and 1 tsp (B). Left out: the whole spices (A: 3 cloves, 2 green cardamoms, a cinnamon
    // stick; B: a bay leaf, a cinnamon piece, black and green cardamoms), garam masala (¼ and ½ tsp), kasuri methi (1 tsp
    // in both), B's ½ tsp amchur and hing, A's dried red chilli.
    batch: [
      ['chana_dal', 100], ['onion', 63.41], ['tomato', 106.1], ['garlic', 8.05], ['ginger', 4.63], ['green_chilli', 2.93],
      ['turmeric', 0.73], ['chilli_powder', 0.55], ['coriander_powder', 0.66], ['cumin', 1.02], ['coriander_leaves', 1.22],
      ['salt', 3.29],
    ],
    cook: { veg: 'veg_stirfry' },
    rf: { tomato: 'tomato_fried' },
    // The fat: 2 tbsp plus 2 tsp oil (A, 36.2 g, for the masala and the tadka) and 2 tbsp plus 1½–2 tbsp (taken as 1¾)
    // "ghee or oil" (B, 3¾ tbsp, 51.0 g counted as oil). A cooks in oil and B names either, so the type is oil with no
    // kind, sunflower oil (tier 2 default, assumed); A's avocado oil is counted as it too. Mean 43.6 g per 205 g dal,
    // 21.27 g per 100 g. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 21.27, heavy_factor: 2 },
    yield: {
      water_g: 356.1,
      loss_pct: 10,
      how: 'Everything plus the water (A: the 2½ cups its method boils the dal in and ½–¾ cup, taken as ⅝, to thin it, 750 g; B: 3 cups, which it gives as 710 ml; mean 730 g per 205 g dal, 356.1 g per 100 g), less 10% boiled off in the simmer (assumed, as tier 1’s dals; FSANZ gives −10% for dishes where mature legumes are the major ingredient).',
    },
    servings: [katori(210, 'a medium-thick dal, about 1.05 g/ml (assumed, as tier 1’s adad ni dal)')],
    estimated: 'Chana dal is counted as cooked whole chickpeas (USDA has no split Bengal gram): close, with a little more fibre.',
    sources: [
      { cite: 'Cook with Manali (Manali Singh), Chana dal', url: 'https://www.cookwithmanali.com/chana-dal-recipe/' },
      { cite: "Swasthi's Recipes (Indian Healthy Recipes), Chana dal (Bengal gram dal)", url: 'https://www.indianhealthyrecipes.com/chana-dal-recipe/' },
      { cite: FSANZ_LEGUME_DISH },
    ],
  },

  {
    id: 'panchmel-dal',
    name: 'Panchmel dal',
    aliases: [
      'panchmel daal', 'panch mel dal', 'panchratna dal', 'panchratan dal', 'pancharatna dal', 'panchkuti dal',
      'rajasthani panchmel dal', 'dal baati wali dal', 'पंचमेल दाल', 'पंचरत्न दाल', 'पंचकुटी दाल', 'five lentil dal',
      'five dal mix',
    ],
    group: 'Dal, kadhi and pulses',
    processing: 'whole',
    refined_carbs: false,
    // The Rajasthani five-dal dal served with baati: equal parts toor, chana, urad, moong and masoor dal by volume. Per
    // 100 g of the dry dals. Veg Recipes of India (A, Dassana Amit): 1 cup in all, ⅕ cup of each; Hebbar's Kitchen (B):
    // ¼ cup of each, so B is scaled ×0.8 and then both ×0.495. Each dal is weighed at its USDA raw cup: pigeon peas 205 g,
    // chickpeas 200 g, mungo beans 207 g, mung beans 207 g, red lentils 192 g (202.2 g in A's cup). Tomato: 1 large (A,
    // USDA 182 g) and 2 (B, USDA medium 123 g; piece sizes assumed). Ginger: 1 inch (A, 6 g) and half of B's 1 tsp
    // ginger-garlic paste. Cumin seed ½ tsp (A) and 1 tsp in the masala, 1 tsp in the tadka and ½ tsp ground (B).
    // Turmeric ½ tsp (A) and ½ plus ¼ tsp (B). A alone: 1 green chilli; B alone: 1 onion (USDA medium 110 g, piece size
    // assumed), the garlic half of its paste, 1¼ tsp chilli powder, 1 tsp coriander powder and 2 tbsp coriander leaves
    // (USDA ¼ cup = 4 g; A's coriander is an optional garnish with no amount); each at half. Salt: A says "as required",
    // so B's ½ tsp in the cooker and ½ tsp in the masala (6 g) is used for both. B's 1 tsp ghee in the pressure cooker
    // goes into the base (ghee_in_dough, as tier 1's dal dhokli does with oil in the cooker), at half. Left out: whole
    // spices (A: 2 cardamoms, 2 cloves; B: 3 bay leaves, 4 cloves, a black cardamom), garam masala (both), kasuri methi
    // (B), hing (A) and dried red chillies (both).
    batch: [
      ['tuvar_dal', 20.28], ['chana_dal', 19.78], ['urad_dal', 20.48], ['moong_dal', 20.48], ['masoor_dal', 18.99],
      ['tomato', 93.67], ['onion', 21.76], ['ginger', 1.68], ['garlic', 0.28], ['green_chilli', 0.99], ['turmeric', 0.82],
      ['chilli_powder', 0.45], ['coriander_powder', 0.36], ['cumin', 1.3], ['coriander_leaves', 0.4], ['salt', 2.37],
      ['ghee_in_dough', 0.85],
    ],
    cook: { veg: 'veg_stirfry' },
    rf: { tomato: 'tomato_fried' },
    // The tadka: 2–3 tbsp ghee (A, taken as 2½, 32.0 g; it allows oil) and 2 tbsp in the masala plus 1 tsp in the final
    // tempering (B, 29.9 g, ×0.8 = 23.9 g); mean 27.96 g per 202.2 g dal, 13.83 g per 100 g. A's 1–2 tsp of ghee on
    // the bowl at the table is the ghee-on-top add-on, logged on its own. Heavy is ×2 (assumed: no published restaurant
    // figure found; more ghee poured over at a dal-baati meal, assumed, is the add-on).
    fat: { type: 'ghee', g: 13.83, heavy_factor: 2 },
    yield: {
      water_g: 335.3,
      loss_pct: 10,
      how: 'Everything plus the water (A: 3–3½ cups, taken as 3¼, 780 g; B: 3 cups, 720 g, ×0.8 = 576 g; mean 678 g per 202.2 g dal, 335.3 g per 100 g), less 10% boiled off in the simmer (assumed, as tier 1’s dals; FSANZ gives −10% for dishes where mature legumes are the major ingredient). Both soak the dals 30–45 minutes and drain them; the water a short soak leaves in split dals is not counted (assumed: RECIPE-SPEC’s 77% is for whole chickpeas soaked 9 hours, and no source here gives a figure for a short soak), so the dal may be slightly denser than it is.',
    },
    servings: [katori(210, 'a medium-thick dal, about 1.05 g/ml (assumed, as tier 1’s adad ni dal)')],
    estimated: 'Four of the five split dals are counted as their cooked whole pulses (USDA analysed only toor dal cooked as such), and the water a short soak leaves in the dal is not counted.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Panchmel dal (Rajasthani panchratna dal)', url: 'https://www.vegrecipesofindia.com/panchmel-dal-panchratna-dal-rajasthani-dal/' },
      { cite: "Hebbar's Kitchen, Panchmel dal (pancharatna dal)", url: 'https://hebbarskitchen.com/panchmel-dal-recipe-pancharatna-dal/' },
      { cite: FSANZ_LEGUME_DISH },
    ],
  },

  {
    id: 'kadhi-pakora',
    name: 'Kadhi pakora',
    aliases: [
      'kadhi pakoda', 'kadhi pakodi', 'kadhi pakode', 'kadi pakora', 'kadi pakoda', 'pakoda kadhi', 'pakora kadhi',
      'pakodi kadhi', 'punjabi kadhi', 'punjabi kadhi pakora', 'rajasthani kadhi pakora', 'up kadhi pakodi', 'कढ़ी पकोड़ा',
      'कढ़ी पकौड़ा', 'कढ़ी पकौड़ी', 'पकोड़ा कढ़ी', 'पकौड़ी वाली कढ़ी', 'yogurt curry with pakoras',
    ],
    group: 'Dal, kadhi and pulses',
    processing: 'processed', // the pakoras are deep-fried
    refined_carbs: false,
    // Sour yogurt and besan simmered with a tadka, with onion-and-besan pakoras soaked in it. Per 375 g yogurt, Veg
    // Recipes of India's batch (A, Dassana Amit, weighed); Swasthi's Recipes (B, Indian Healthy Recipes: 1 cup curd,
    // 245 g) is scaled ×1.531.
    // Kadhi: besan 40 g (A) and 25–27 g (B, taken as 26), both weighed. Onion: ⅓ cup chopped (A, USDA 160 g a cup) and
    // 2–3 tbsp (B, taken as 2½, USDA 10 g a tbsp). Ginger: 1 tbsp chopped (A) and ½ tbsp (B), USDA 2 g a tsp. Garlic:
    // ¾–1 tbsp chopped (A, taken as ⅞) and ½ tbsp (B), USDA 2.8 g a tsp. Green chillies 2 (A) and 1–2 (B, taken as
    // 1½). Turmeric ½ tsp (A) and ¼–⅓ tsp (B, taken as 0.29). Chilli powder ½ tsp (A) and ¼ tsp plus ¼ tsp in the
    // tempering (B). Cumin seed 1 tsp (A) and ½ tsp plus ¼–⅓ tsp in the tempering (B). Salt 1 tsp (A) and ¾–1 tsp (B,
    // taken as ⅞). Coriander leaves 2–3 tbsp (A, taken as 2½) and 1½ tbsp (B), USDA ¼ cup = 4 g. B alone: ¼ tsp
    // fenugreek seed and ½ tsp coriander powder, each at half (A's 8–10 fenugreek seeds weigh under 0.2 g).
    // Pakoras: both recipes fry besan-and-onion pakoras, so they are tier 1's kanda bhajiya (onion pakoda), counted as
    // eaten. A's batter: 150 g onion (weighed), 1 cup besan (80 g, by A's own weighing of 8 tbsp at 40 g), ½ tsp chilli
    // powder and ⅔–¾ tsp salt; B's: 80 g besan, 85 g onion and 8 g cornstarch (all weighed), 1–2 green chillies, ½ tbsp
    // ginger, ¼ tsp salt, ¼ tsp chilli powder, ⅛ tsp baking soda and 2 tbsp coriander leaves. Each batter's dry matter
    // less its own fat (A 93.2 − 5.7 g; B 92.4 − 5.6 g), divided by (1 − 0.329 − 0.2733), kanda bhajiya's own water and
    // normal total fat as eaten (the relation that dish is built on), gives the fried pakoras: 220.1 g (A) and 218.3 g
    // (B, ×1.531 = 334.1 g); mean 277.1 g. The batter water fries off and is not counted. The pakoras carry their
    // frying oil at kanda bhajiya's normal level whatever oil level is chosen; the level changes only the kadhi's tadka.
    // Left out: garam masala (A: ½ tsp in the slurry and ½ tsp in the batter; B: ¼–⅓ tsp in each), ajwain (½ tsp in
    // both batters), hing, curry leaves and dried red chillies (both).
    batch: [
      ['yogurt', 375], ['besan', 39.9], ['onion', 45.8], ['ginger', 5.3], ['garlic', 6.89], ['green_chilli', 8.59],
      ['turmeric', 1.42], ['chilli_powder', 1.14], ['cumin', 2.32], ['fenugreek_seed', 0.71], ['coriander_powder', 0.69],
      ['coriander_leaves', 2.4], ['salt', 7.02], ['ghee_in_dough', 14.69], ['@kanda-bhajiya', 277.1],
    ],
    cook: { dairy: 'milk_30min', flour: 'flour_boiled', veg: 'veg_boiled' },
    // The kadhi's tadka: 2 tbsp mustard oil (A, 27.2 g) and 1½ tbsp oil (B, 20.4 g, ×1.531 = 31.2 g), mean 29.2 g.
    // A names mustard oil (taken as the usual kadhi fat in UP and Punjab homes: assumed), so B's oil is counted as
    // mustard oil. B's second fat, 1½ tbsp ghee for the final tempering (19.2 g, ×1.531 = 29.4 g), is the smaller one:
    // it stays in the base (ghee_in_dough), at half, 14.69 g. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'mustard_oil', g: 29.2, heavy_factor: 2 },
    yield: {
      base_g: 1516.4,
      water_g: 934.0,
      how: 'The kadhi and the pakoras are counted apart. Kadhi: everything in it but the pakoras (511.9 g), plus the water (A: 3 cups, 720 g; B: 3–3¼ cups, taken as 3⅛, 750 g, ×1.531 = 1148 g; mean 934.0 g), plus the 29.2 g tadka, less 14% as eaten (FSANZ AUSNUT weight-change factor for oil-, cream- or cheese-based savoury sauces such as white sauce and cheese sauce, homemade, simmered; that a yogurt-and-besan kadhi loses what such a sauce loses is assumed; both recipes boil the kadhi open for 20–30 minutes, longer than tier 1’s thin Gujarati kadhi): 1268.6 g, 1239.3 g without the tadka. The pakoras go in after the simmer and keep their fried weight: 277.1 g.',
    },
    servings: [
      katori(205, 'a kadhi with soaked pakoras, about 1.03 g/ml (assumed, as tier 1’s Gujarati kadhi)'),
      { unit: 'bowl', label: '1 bowl (a fifth of the pot)', share: 1 / 5, source: 'Veg Recipes of India: 5 servings from 375 g curd' },
    ],
    estimated: 'The pakoras are counted as tier 1’s kanda bhajiya, whose fat comes from a published onion pakoda analysis; these recipes’ pakoras hold more besan for their onion than kanda bhajiya, so their protein and fat may differ a little.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Punjabi kadhi pakora', url: 'https://www.vegrecipesofindia.com/punjabi-kadhi-recipe-punjabi-kadhi-pakora/' },
      { cite: "Swasthi's Recipes (Indian Healthy Recipes), Kadhi pakora", url: 'https://www.indianhealthyrecipes.com/kadhi-pakora-recipe/' },
      { cite: 'FSANZ AUSNUT weight-change factors: pasta and simmer sauces, oil-, cream- or cheese-based (savoury sauces including white sauce, cheese sauce etc., homemade), simmered, −14%' },
      { cite: 'Pakoras: tier 1 dish kanda-bhajiya (fat from Kumar A, Sehrawat R, Saxena DC. J Inst Eng India Ser A 2019;100:593–599, onion pakoda; water from USDA SR Legacy 169027 onion rings)', url: 'https://doi.org/10.1007/s40030-019-00385-9' },
    ],
  },

  {
    id: 'sookhe-kale-chane',
    name: 'Sookhe kale chane',
    aliases: [
      'sukhe kale chane', 'sookha kala chana', 'sukha kala chana', 'sookhe kaale chane', 'ashtami wale chane',
      'ashtami ke chane', 'ashtami prasad chana', 'kanjak wale chane', 'navratri kale chane', 'prasad wale kale chane',
      'सूखे काले चने', 'सूखा काला चना', 'अष्टमी वाले चने', 'प्रसाद वाले काले चने', 'dry kala chana', 'dry black chana',
      'dry black chickpeas',
    ],
    group: 'Dal, kadhi and pulses',
    processing: 'whole',
    refined_carbs: false,
    // The dry black chickpeas of the ashtami prasad, served with halwa and puri (tier 1's desi chana nu shaak is the
    // gravy version). Per 300 g dry kala chana, Maayeka's batch (A, Anjana Chaturvedi: 1½ cups, USDA raw
    // chickpeas 200 g a cup); Piping Pot Curry (B, Meeta Arora: 2 cups, 400 g) is scaled ×0.75. Both soak the chana
    // overnight, pressure cook it and stir it with the spices until dry. Cumin: 1 tsp seed (A) and 1 tsp seed plus 1 tsp
    // ground (B). Chilli powder 1½ tsp (A) and 1 tsp (B); coriander powder 1½ tsp (A) and 2 tsp (B). Green chillies 2 (A)
    // and 1 (B, optional). Ginger: 1 inch (A, 6 g) and 2 tsp grated (B, optional; USDA 2 g a tsp). Coriander leaves ¼ cup
    // in both (USDA 4 g). A alone: ½ tsp turmeric and 2 tsp lemon juice (USDA 244 g a cup), each at half. Salt: A says
    // "to taste", so B's 1 tsp (×0.75, 4.5 g) is used for A, plus A's own ¼ tsp black salt (counted as table salt,
    // assumed, as tier 1 does): 6.0 g (A) and 4.5 g (B). Left out: hing (A) and amchur (2 tsp in both): that is over
    // RECIPE-SPEC's 1 g line, but USDA has no amchur and its only dried mango is sweetened, so it is left out as tier 1
    // leaves amchur out (a deviation).
    batch: [
      ['kala_chana', 300], ['green_chilli', 5.5], ['ginger', 4.5], ['turmeric', 0.75], ['chilli_powder', 2.03],
      ['coriander_powder', 2.7], ['cumin', 2.63], ['lemon_juice', 5.08], ['coriander_leaves', 3.5], ['salt', 5.25],
    ],
    cook: { veg: 'veg_stirfry' },
    // The fat: 4 tbsp desi ghee (A, 51.2 g) and 2 tbsp oil (B, ×0.75), counted as ghee, A's fat (ghee as the usual fat
    // of the prasad is assumed): 25.6 g ×0.75 = 19.2 g. Mean 35.2 g. A uses more than twice B's fat. Heavy is ×2 (assumed: no published
    // figure for a temple or festive batch found).
    fat: { type: 'ghee', g: 35.2, heavy_factor: 2 },
    yield: {
      factor: 1,
      of: ['kala_chana'],
      water_g: 448.5,
      how: 'No liquid is left in the pan, so the chana counts as USDA’s cooked chickpeas as analysed (FDC 173757, 60.2% water: 300 g dry becomes 690 g by energy), as tier 1’s sukha mag does; the spices and the rest keep their weight. The water that went in feeds only the check: the 231 g the chana takes up in the overnight soak (77% of its dry weight: Pathan et al. 2023, Sci Rep, Table 1, chickpeas soaked 9 h) and the cooking water stirred back in (A ¼ cup and up to 1 cup, 300 g; B ¾ cup, 180 g ×0.75 = 135 g; mean 217.5 g).',
    },
    servings: [
      katori(137, 'cooked chickpeas 164 g per cup (USDA SR Legacy 173757), 0.68 g/ml'),
      { unit: 'serving', label: '1 prasad serving', share: 1 / 5, source: 'Maayeka: 5 servings from 1½ cups (300 g) of chana' },
    ],
    estimated: 'Kala chana (desi chickpeas) is counted as USDA’s cooked chickpeas, as tier 1 does. Amchur (2 tsp in both recipes) is left out.',
    sources: [
      { cite: 'Maayeka (Anjana Chaturvedi), Sookhe kala chana (kale chane for ashtami prasad)', url: 'https://maayeka.com/2018/03/sookha-kala-chana.html' },
      { cite: 'Piping Pot Curry (Meeta Arora), Dry kala chana', url: 'https://pipingpotcurry.com/instant-pot-kala-chana-black-chickpeas/' },
      { cite: 'USDA SR Legacy 173757 Chickpeas, mature seeds, cooked, boiled, without salt (60.2% water), from 173756 raw' },
      { cite: 'Pathan et al., Scientific Reports 2023, doi:10.1038/s41598-023-33802-y (untreated chickpeas gain 75.65–77.75% in a 9 h soak, Table 1)' },
    ],
  },

  {
    id: 'ghugni',
    name: 'Ghugni',
    aliases: [
      'ghughni', 'ghugani', 'ghugni matar', 'matar ghugni', 'safed matar ghugni', 'safed matar ki ghugni', 'bihari ghugni',
      'bengali ghugni', 'घुघनी', 'घुगनी', 'घुग्नी', 'मटर घुघनी', 'ঘুগনি', 'dried pea curry', 'dried white peas curry',
      'yellow peas curry', 'ghugni bihari', 'ghugni chaat'],
    group: 'Dal, kadhi and pulses',
    processing: 'whole',
    refined_carbs: false,
    // Dried white (yellow) peas soaked overnight and cooked with potato in a mustard-oil onion-tomato masala. Per 1 cup
    // of dried peas, Veg Recipes of India's batch (A, Dassana Amit; USDA split peas 196 g a cup); Chef Kunal Kapur's
    // Bengali ghugni (B) lists ½ cup dried peas and weighs them after soaking at 205 g (1 cup); that weighed figure is
    // used: 205 g soaked over the 1.77 of the overnight soak (the same assumed 77% as the water below) is 115.8 g dry,
    // so B is scaled ×1.692 (its ½ cup at USDA's cup weight, 98 g, would give ×2). Onion: ⅓ cup chopped (A, USDA 160 g
    // a cup) and a quarter onion boiled with the peas plus ½ cup sliced (B, 27.5 g and USDA 115 g a cup). Tomato: ½ cup chopped (A) and 1 cup
    // diced (B), USDA 180 g a cup. Potato: ½–⅔ cup (A, taken as 7⁄12) and ½ cup (B), USDA ½ cup diced = 75 g.
    // Ginger-garlic paste 1 tsp in both, split half and half. Turmeric ½ tsp (A) and ½ tsp plus 1 tsp (B); chilli
    // powder 1 tsp (A) and 1 tbsp (B); coriander powder 1 tsp (A) and 1 tbsp (B); cumin: 1 tsp ground (A) and 1 tbsp
    // seed plus 2 tsp ground (B). Sugar ¼ tsp (A) and a small pinch (B, 0.4 g). A alone: 1–2 tbsp coriander leaves
    // (taken as 1½, USDA ¼ cup = 4 g); B alone: 1 green chilli boiled with the peas, 1 tsp chopped (USDA ½ cup chopped =
    // 75 g) and 1 slit; each at half. Salt: both say "to taste", so 13.0 g, about 1% of the cooked weight (salt
    // assumed). B's 2 tsp ghee stirred in at the end is its smaller fat: in the base (ghee_in_dough), at half. Left out:
    // whole spices (A: cinnamon, 2 cloves, a cardamom; B: 5–6 cardamoms, cinnamon, 2–3 bay leaves, 4 cloves), dried red
    // chillies (both), the pinch of bhaja masala or garam masala, and the chaat toppings (tamarind water, lemon, raw
    // onion, chillies, coriander, B's sev), which are served on top.
    batch: [
      ['white_peas', 196], ['onion', 98.59], ['tomato', 197.31], ['potato', 107.21], ['ginger', 1.35], ['garlic', 1.89],
      ['green_chilli', 9.41], ['turmeric', 4.56], ['chilli_powder', 5.47], ['coriander_powder', 5.47], ['cumin', 9.94],
      ['sugar', 0.86], ['coriander_leaves', 0.75], ['salt', 13.0], ['ghee_in_dough', 7.28],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled', potato: 'potato_boiled' },
    // The masala fat: 2 tbsp mustard oil (A, 27.2 g) and 3 tbsp (B, 40.8 g, ×1.692 = 69.0 g); mean 48.1 g. B uses two
    // and a half times A's oil for its peas. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'mustard_oil', g: 48.1, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -10,
      water_g: 750.9,
      how: 'Everything in the pot, plus the mustard oil and the water, less 10% (FSANZ AUSNUT, dishes where mature legumes are the major ingredient, boiled or pressure cooked), as tier 1’s desi chana nu shaak. A pressure cooks the soaked peas in 2½ cups of water (600 g) and keeps it; B boils its peas, drains them and adds back an unmeasured ladle, so A’s water is used for both. The soaked peas carry in 77% of their 196 g dry weight, 150.9 g (Pathan et al. 2023, Sci Rep, Table 1: measured for chickpeas, assumed for peas, as tier 1’s sev usal): 750.9 g in all.',
    },
    servings: [
      katori(212, 'peas in a thick gravy, about 1.06 g/ml: USDA canned baked beans, plain (175182), 254 g a cup, as tier 1’s desi chana nu shaak'),
      { unit: 'bowl', label: '1 bowl (a quarter of the pot)', share: 1 / 4, source: 'Veg Recipes of India: 4 servings from 1 cup dried peas' },
    ],
    estimated: 'Whole dried white peas are counted as USDA cooked split peas, and B’s cooking water is A’s. B is a chef’s Bengali street-food recipe with two and a half times A’s oil, its dry peas are worked back from the soaked weight it prints, so the normal level leans rich.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Ghugni', url: 'https://www.vegrecipesofindia.com/ghugni-recipe/' },
      { cite: 'Chef Kunal Kapur, Ghugni (Bengali street food)', url: 'https://www.chefkunalkapur.com/recipe/ghugni-bengali-street-food/' },
      { cite: FSANZ_LEGUME_DISH },
      { cite: 'Pathan et al., Scientific Reports 2023, doi:10.1038/s41598-023-33802-y (untreated chickpeas gain 75.65–77.75% in a 9 h soak, Table 1)' },
    ],
  },
];
