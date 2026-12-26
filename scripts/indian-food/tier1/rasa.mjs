// Tier 1, Gujarati: shaak with rasa (thin-gravy vegetable dishes). Read by scripts/build-indian-dishes.mjs (check with
// --only scripts/indian-food/tier1/rasa.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 4.5 g a teaspoon and 13.6 g a tablespoon, salt 6 g a teaspoon, turmeric 3.0 g, chilli powder 1.8 g,
// coriander powder 1.8 g, cumin 2.1 g and mustard seed 2.0 g a teaspoon, a garlic clove 3 g, an Indian green chilli
// about 4 g, cups of 240 ml); any other measure names its USDA food. A medium Indian potato is 125 g: Indian Healthy
// Recipes weighs 4 medium potatoes at 500 g. Ginger "1 inch" is taken as 6 g, as the pilot does (assumed: USDA weighs
// ginger only by the teaspoon, 2 g, or the thin 1-inch-wide slice). Garam masala (no USDA entry, under 1 g a batch)
// and hing are left out of every dish.
//
// Not built in this pass (2026-12-06; the shared web-search budget ran out, so these were not searched for): tuvar na
// lilva nu shaak, saragva nu shaak, sev dungri nu shaak, dahi tikhari, dhokli nu shaak and tuver totha. The second pass
// built all but sev dungri nu shaak in pass2-shaak.mjs; that file says why sev dungri is still not built.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });
const POTATO_SIZE = {
  cite: 'Indian Healthy Recipes, Samosa: 4 medium potatoes weighed at 500 g (the potato size)',
  url: 'https://www.indianhealthyrecipes.com/samosa-recipe-make-samosa/',
};

export const NEW_INGREDIENTS = {
  // The pilot's key, defined exactly as pilot.mjs defines it (the full build requires identical definitions).
  // Defined exactly as shaak-dry-1.mjs defines it (already cooked, so no retention class of its own).
  garlic_powder: { fdc: 171325, water: 6.45, rf: 'none' }, // Spices, garlic powder
  paprika: { fdc: 171329, water: 11.2, rf: 'none' }, // Spices, paprika
};

export const DISHES = [
  {
    id: 'bateta-nu-rasawalu-shaak',
    name: 'Bateta nu rasawalu shaak',
    aliases: [
      'bateta nu rasawalu shak', 'batata nu rasawalu shaak', 'bataka nu rasawalu shaak', 'rasawala bateta nu shaak',
      'rasawala batata nu shaak', 'rasawala bataka nu shaak', 'rasavala bateta nu shaak', 'rasawala bateta',
      'rasawala batata', 'tameta batata nu shaak', 'tameta bateta nu shaak', 'potato in thin tomato gravy',
      'gujarati potato tomato curry', 'rasedar aloo', 'બટેટાનું રસાવાળું શાક', 'રસાવાળું બટેટાનું શાક',
      'રસાવાળા બટાકાનું શાક', 'रसेदार आलू', 'आलू टमाटर की रसेदार सब्जी', 'bateta nu shaak', 'bataka nu shaak'],
    group: 'Shaak with rasa',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g potatoes. Both recipes weigh their potatoes and tomatoes: Sandhya's Kitchen (A) 450 g potato and 250 g
    // tomato, scaled ×1.111; My Spicy Kitchen (B) 285 g potato and 125 g tomato, scaled ×1.754. A's grams stand
    // beside "boiled and diced" and B's beside "~2 medium potatoes diced, or 1¾ cup peeled and diced", so neither
    // says clearly whether the grams were taken before or after peeling; both count as weighed, as USDA potato with
    // its skin (assumed; the skin is under a fifth of a potato and close to the flesh in energy). Tomato: 277.8 g (A) and 219.3 g (B), mean 248.5 g. Garlic: A's 3 cloves (9 g, marked optional but part of
    // the vaghar), counted at half. Ginger: A's 1 inch grated and B's chilli-ginger paste, which B says is made from
    // 1 small green chilli and 1 inch of ginger; both inches taken as 6 g (assumed), so 6.7 g (A) and 10.5 g (B),
    // mean 8.6 g; B's chilli (4 g, ×1.754) counts at half. Turmeric: A's ¾ tsp; B uses turmeric in the method but gives
    // no amount, so A's is used for both. Chilli powder: ¾–1 tsp (A) and ½–¾ tsp (B), each at its middle. Ground cumin
    // ½ tsp (A) and ¼ tsp (B), plus cumin seed ½ tsp (A) and ¼ tsp (B), all counted as cumin. Coriander powder ¾ tsp in
    // both. Mustard seed ½ tsp (A) and ¼ tsp (B). Coriander leaves: A's 2 tbsp (USDA ¼ cup = 4 g); B garnishes with
    // no amount, so A's is used. Salt: A says "to taste", so B's ½ tsp is used for both (5.3 g at B's scale). Left
    // out: A's ½ tsp garam masala and both recipes' hing.
    batch: [
      ['potato', 500, 'potato_boiled'], ['tomato', 248.5], ['garlic', 5], ['ginger', 8.6], ['green_chilli', 3.5],
      ['turmeric', 2.5], ['chilli_powder', 1.86], ['cumin', 2.09], ['coriander_powder', 1.93], ['mustard_seed', 1],
      ['coriander_leaves', 2.2], ['salt', 5.3],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: 2 tsp (A, 9.0 g, 2.0% of the potato) and 2 tbsp (B, 27.2 g, 9.5%); scaled to 500 g potato, 10.0 g and
    // 47.7 g, mean 28.9 g. No kind named, so groundnut oil. Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'groundnut_oil', g: 28.9, heavy_factor: 2 },
    yield: {
      water_g: 768,
      loss_pct: 10,
      how: 'Everything plus the gravy water (3 cups in A, ×1.111 = 800 g; 1¾ cups in B, ×1.754 = 737 g; mean 768 g), less 10% boiled off in the short simmer (assumed, as for dal and kadhi). A boils its potatoes first in water that is drained, so that water is not counted.',
    },
    servings: [katori(205, 'about 1.03 g/ml (assumed: a thin gravy with potato pieces, as the dal)')],
    sources: [
      { cite: "Sandhya's Kitchen (Sandhya Hariharan), Rasawala batata nu shaak (Gujarati potato curry)", url: 'https://sandhyahariharan.co.uk/batata-nu-shaak/' },
      { cite: 'My Spicy Kitchen (Usha Rao), Tameta batata nu shaak', url: 'https://www.myspicykitchen.net/tameta-batata-nu-shaak/' },
    ],
  },

  {
    id: 'vatana-bateta-nu-shaak',
    name: 'Vatana bateta nu shaak',
    aliases: [
      'vatana bateta nu shak', 'vatana batata nu shaak', 'vatana bataka nu shaak', 'bateta vatana nu shaak',
      'batata vatana nu shaak', 'matar bateta nu shaak', 'matar batata nu shaak', 'bateta vatana nu rasawalu shaak',
      'vatana bateta rasawalu', 'peas and potato with rasa', 'gujarati aloo matar', 'gujarati peas and potato curry', 'peas and potato shaak',
      'વટાણા બટેટાનું શાક', 'વટાણા બટાકાનું શાક', 'મટર બટેટાનું શાક', 'गुजराती आलू मटर',
    ],
    group: 'Shaak with rasa',
    processing: 'whole',
    refined_carbs: false,
    // Per 400 g peeled potato. Neither recipe weighs its vegetables. J Cooking Odyssey (A; the author is Gujarati, the
    // page doesn't name the dish as Gujarati) peels 4 medium potatoes: 125 g each, less USDA's skin share (1 skin 38 g
    // of a 213 g medium potato), 410.8 g, so A is scaled ×0.974. Mayuri's Jikoni (B) uses 1½ cups peeled, chopped
    // potato (USDA ½ cup diced = 75 g, so 225 g), scaled ×1.778. Peas: 1 cup (A) and 1½ cups (B; USDA raw peas 145 g a
    // cup), 141.2 g and 386.7 g, mean 263.9 g. Tomato: ¾ cup passata (A) and ½ cup tomato puree (B), both counted as
    // USDA canned crushed tomatoes (242 g a cup), the closest strained tomato: 176.7 g and 215.1 g. Ginger: 1 inch (A,
    // 6 g, assumed) and 1 tsp paste (B, USDA 2 g a tsp). Green chilli: 4 crushed (A, 16 g) and ½–1 tsp paste (B, taken
    // as ¾ tsp; USDA ½ cup chopped = 75 g, so 2.3 g). Dhana jeeru, 1 tbsp (A) and 1 tsp (B), is counted as half
    // coriander and half cumin (assumed split); cumin seed 1 tsp in both. Mustard seed 1 tsp (A) and ½ tsp (B).
    // Turmeric ½ tsp (A) and ¼ tsp (B). Chilli powder 1 tsp (A) and ¼–½ tsp (B, optional, taken as its middle).
    // Jaggery: B's 1 tsp (4.6 g), at half. Coriander leaves 3 tbsp (A) and 2 tbsp (B; USDA ¼ cup = 4 g). Salt: A says
    // "to taste", so B's 1 tsp is used for both (10.7 g at B's scale). Left out: A's ½ tsp garam masala and 1 tsp
    // kasoori methi (optional, no USDA entry), and B's hing.
    batch: [
      ['potato', 400, 'potato_boiled'], ['peas', 263.9], ['tomato_crushed_canned', 195.9], ['ginger', 4.7],
      ['green_chilli', 9.9], ['mustard_seed', 1.87], ['cumin', 5.36], ['coriander_powder', 2.12],
      ['chilli_powder', 1.48], ['turmeric', 1.4], ['jaggery', 4.09], ['coriander_leaves', 3.24], ['salt', 10.7],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { tomato_crushed_canned: 'tomato_boiled' },
    // Oil: 4 tbsp (A, 54.4 g, 13.2% of the potato) and 1 tsp (B, 4.5 g, 2.0%); scaled, 53.0 g and 8.0 g, mean 30.5 g.
    // No kind named, so groundnut oil. Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'groundnut_oil', g: 30.5, heavy_factor: 2 },
    yield: {
      water_g: 853,
      loss_pct: 10,
      how: 'Everything plus the water: B uses 2 cups (×1.778 = 853 g); A only says to cover the vegetables, so B’s amount is used for both. Less 10% boiled off in the short covered simmer (assumed, as for dal and kadhi).',
    },
    servings: [katori(205, 'about 1.03 g/ml (assumed: a thin gravy with potato and peas, as the dal)')],
    sources: [
      { cite: 'J Cooking Odyssey, Aloo matar (no onion, no garlic)', url: 'https://www.jcookingodyssey.com/aloo-matar-no-onion-garlic-curry/' },
      { cite: "Mayuri's Jikoni, Matar bateta nu shaak (peas and potato curry)", url: 'https://mayuris-jikoni.com/wprm_print/matar-bateta-nu-shaak-peas-potato-curry' },
      POTATO_SIZE,
    ],
  },

  {
    id: 'lasaniya-bataka',
    name: 'Lasaniya bataka',
    aliases: [
      'garlic potatoes', 'lasaniya batata', 'lasaniya bateta', 'lasaniya bataka nu shaak', 'lasaniya batata nu shaak', 'lasaniya potatoes',
      'lasaniya aloo', 'kathiyawadi lasaniya batata', 'kathiawadi lasaniya bataka', 'kathiyawadi garlic potatoes',
      'gujarati garlic potato curry', 'લસણિયા બટાકા', 'લસણીયા બટેટા', 'લસણિયા બટેટા', 'लसनिया आलू', 'लहसुनिया आलू',
    ],
    group: 'Shaak with rasa',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g small potatoes as bought. Both recipes weigh their potatoes and boil them in their skins, then simmer
    // them in a garlic-chilli masala (neither deep-fries them). Aaj Tak (A) boils 500 g small potatoes and peels them:
    // the peeled potato is 0.80 of the raw weight (Bognár 2002, potato boiled in its peel, edible part), so 400 g. Niki
    // Bakes on Steenbergs (B) boils 250 g baby potatoes without peeling, scaled ×2, so 500 g. Mean 450 g. Garlic:
    // 12–15 cloves (A, taken as 13.5, 40.5 g) and 3–4 cloves (B, taken as 3.5, ×2 = 21 g), mean 30.75 g; B alone adds
    // ½ tsp garlic powder (USDA 3.1 g a tsp), at half. Green chilli: A's 2–3 (taken as 2.5), at half. Yogurt: A's
    // 2 tbsp (USDA 245 g a cup), at half. Ginger: B's ½ inch (3 g, assumed), at half. Chilli powder: 1 tsp (A, 1.8 g);
    // B's 1½ tsp Kashmiri chilli powder and 2–3 dried bird's eye chillies (taken as 2.5; USDA sun-dried chilli 0.5 g
    // each), all counted as chilli powder (assumed: the whole dried chillies are the same dried red chilli, unground),
    // 3.9 g ×2 = 7.9 g; mean 4.85 g. Paprika: B's ½ tsp smoked paprika (USDA paprika, 2.3 g a tsp), at half.
    // Cumin: seed 1 tsp and ground ½ tsp (A, 3.15 g), seed ½ tsp and ground ½ tsp (B, ×2 = 4.2 g). Mustard seed: A's
    // ½ tsp, at half. Turmeric ½ tsp (A) and ¼ tsp (B, ×2): 1.5 g both. Coriander powder 1 tsp in both (B ×2). Tomato:
    // B's 2 tbsp "tomato purée", read as tomato paste (assumed: the recipe is British, where that name means the
    // concentrated paste, and 2 tbsp is a paste-sized amount; USDA 16 g a tbsp, ×2 = 64 g), at half. Salt: both say "to taste", so 9 g, about 1% of the
    // cooked weight (salt assumed). Left out: A's ½ tsp garam masala and coriander garnish, B's 1–2 bay leaves (under
    // 1 g) and dried parsley garnish.
    batch: [
      ['potato', 450, 'potato_boiled_skin'], ['garlic', 30.75], ['garlic_powder', 1.55], ['green_chilli', 5],
      ['yogurt', 15.3], ['ginger', 3], ['chilli_powder', 4.85], ['paprika', 1.15], ['cumin', 3.68],
      ['mustard_seed', 0.5], ['turmeric', 1.5], ['coriander_powder', 2.7], ['tomato_paste', 32], ['salt', 9],
    ],
    cook: { veg: 'veg_boiled', dairy: 'milk_heated' },
    // Oil: 2 tbsp in both ingredient lists (27.2 g): 5.4% of A's potatoes and, at B's ×2, 54.4 g (10.9%); mean
    // 40.8 g. B's method uses only 1½ of its 2 tbsp (½ tbsp to brown the boiled potatoes, 1 tbsp for the masala);
    // the listed 2 tbsp is used. No kind named (B: olive or vegetable), so groundnut oil. Heavy is ×2 (assumed: no
    // published restaurant figure).
    fat: { type: 'groundnut_oil', g: 40.8, heavy_factor: 2 },
    yield: {
      water_g: 400,
      loss_pct: 10,
      how: 'Everything plus the water: B’s 200 ml (×2 = 400 g); A adds "a little" with no amount, so B’s is used for both. Less 10% boiled off in the short simmer (assumed, as for dal and kadhi). The potato water is drained, so it is not counted.',
    },
    servings: [
      katori(160, 'about 0.80 g/ml, judged: whole small potatoes (USDA boiled potato 156 g a cup, 0.66 g/ml) in a thick gravy that fills the gaps'),
    ],
    estimated: 'The gravy water is one recipe’s 400 g: the other adds only "a little", so a drier pan (about 100 g of water) would make the same batch weigh less and come to about 125 kcal per 100 g instead of about 90.',
    sources: [
      { cite: 'Aaj Tak (lifestyle/kitchen), Kathiawadi lasaniya batata', url: 'https://www.aajtak.in/lifestyle/kitchen/story/how-to-make-kathiawadi-lasaniya-batata-at-home-spicy-garlic-potatoes-sabji-easy-recipe-for-lunch-with-roti-paratha-tvisx-dskc-2606215-2026-07-28' },
      { cite: 'Steenbergs, Lasaniya batata (recipe by Niki Bakes)', url: 'https://steenbergs.co.uk/recipes/lasaniya-batata-recipe/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): potato boiled in its peel, edible part 0.80' },
    ],
  },
];
