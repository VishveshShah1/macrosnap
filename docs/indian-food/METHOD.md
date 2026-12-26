# How MacroSnap works out Indian dishes

The current build has **1374 entries and four separate add-ons**: 1304 dishes and 70 plates. Gujarati has 246, North
Indian 174, Punjabi 110 and More Indian 844. The 429 dishes built before 2026-12-26 keep their numbers, and so do the
385 entries of that day's first round.

## The 2026-12-26 round

332 dishes and 53 plates were added (`pass3*.mjs`, `more-*.mjs` and `plates.mjs`), averaged by the helper in
`scripts/indian-food/two-recipes.mjs`. They are looser than the first tiers in four ways:

- **One recipe for 69 of them.** Where no second measured recipe could be read, the dish rests on one, and its note
  says "Only one home recipe was found."
- **Fried dishes often borrow a fat figure** from the nearest measured fried food. The note names it. 26 say "Lower
  confidence".
- **Cooked weight is mostly assumed** from the dish's kind (how much a gravy boils down), not weighed.
- **Plates are sums.** A plate (`plate` in the generated file) is fixed amounts of other lines: pav bhaji is 302 g of
  bhaji, 84 g of pav (2) and 10 g of butter. The amounts are assumed. Search shows the total; the food card, Describe,
  voice and photos list the parts (`plateItems` in `src/lib/indianFood.ts`), and a part that was also named or seen on its
  own replaces the plate's. Things eaten as one piece (vada pav, a stuffed kulcha, a sandwich) stay one line.

## The second 2026-12-26 round

543 dishes and 17 plates more, from two lists of names the search didn't know (`pass4*.mjs` to `pass6.mjs`, `more2-*.mjs`
and `more3-*.mjs`). They follow the first round's method and share its limits:

- **One recipe for 150 of them,** and 23 say "Lower confidence": a stand-in ingredient, or amounts put together from parts.
- **89 are not recipes.** Fruit, nuts, bread, milk and tea are USDA's own rows; packaged snacks come from their label on
  Open Food Facts. One source is enough for those.
- **Stand-ins** are named in the note when USDA lacks the food: arrowroot flour for singhara, blackberries for phalsa, graham
  crackers for digestive biscuits, paneer for chhena.
- **Assembled dishes** (a kathi roll, kheema ghotala, mudhi mansa) are other lines of this library put together with
  assumed amounts, and say so.

## Tier 3 and 4 estimates

Of 198 additions, 169 carry an estimate note (39 Punjabi, 130 More Indian). These notes appear
on the review card. The 33 recipes in the two additional.mjs files use approximations for
finished weight, serving size, ingredient substitutions or retained syrup. They use two recipe
references to model a home version. They do not all follow the original two-recipe averaging protocol.
For ghevar, the moisture and fat ranges come from [Plant Archives, table 4](https://www.plantarchives.org/SPL%20ISSUE%2020-2/460__2769-2780_.pdf#page=5).
The batch uses their midpoints. Individual package labels can differ from home cooking.

Eight entries are **lower confidence**. Their total fat comes from a recipe site's calculated
panel, an exception to the original source standard. Each estimate applies to the named food,
including gravy or accompaniments where applicable. The ingredient fat is removed before
calculating frying oil. The assumed low and high levels scale the total fat by 0.8 and 1.25.
Replace these inputs with direct analyses or measured yields when available.

- Amritsari fish — Sinfully Spicy estimates 25 g total fat per serving for four portions. Batter and uptake are uncertain. Tilapia stands in for white fish. Finished weight and portion size are estimates.
- Medu vada — Uses the first recipe’s 3 g fat per vada and Sankalp’s 35 g piece. Water retained after soaking is uncertain. Finished weight and portion size are estimates.
- Mysore bonda — Urad version, without chutney. The first recipe estimates 3 g total fat per bonda. Finished weight and portion size are estimates.
- Luchi — The first recipe estimates 7 g per luchi including the shortening kneaded into the dough. Finished weight and portion size are estimates.
- Veg manchurian — Uses the second recipe’s 14 g fat per serving including sauce. This is the gravy version. Finished weight and portion size are estimates.
- Honey chilli potato — Nish Kitchen estimates 14 g total fat per portion, including the sauce. Double frying may increase this. Finished weight and portion size are estimates.
- Raj kachori — Uses one teaspoon of oil in the dough. The second recipe estimates 6 g total fat per filled piece. Chutneys and toppings vary. Excludes extra boondi. Finished weight and portion size are estimates.
- Dal pakwan — The second recipe estimates 16 g total fat per plate, including dal and the crisp bread. Finished weight and portion size are estimates.

## How the app uses the data

Menus and Search match local aliases. Describe parses whole meals locally when all parts match.
An unmatched component sends the complete description through the existing estimator.
Voice uses the same recipe conversion and waits for confirmation. Photo recognition requires a
matching name and a portion hint. Extra ghee and butter stay separate. A counted serving holds
the base constant as oil changes. A gram entry holds the total weight constant. For each nutrient
the app uses the generated post-cooking columns, keeping unmeasured values absent. Existing
meals keep their saved numbers. The household level starts at normal for new meals.

## In one paragraph

Each dish has a standard home recipe: raw ingredient weights for one batch, the cooking fat on its own line, and the
cooked weight. Every ingredient is matched to a food in MacroSnap's bundled USDA database by fdcId. Its USDA values
per 100 g are scaled to the recipe's grams, USDA retention factors for its cooking method are applied to the
heat-sensitive vitamins and to minerals lost in drained water, and the total is divided by the cooked weight. Dal,
moong and rice use USDA's own cooked forms instead, so USDA's measured cooking losses apply. The fat is never mixed
in: the app stores the dish without its cooking fat ("base") plus grams of fat per 100 g of base at three levels, so
a light, normal or heavy oil level recalculates the portion. `scripts/build-indian-dishes.mjs` does all of this from
the specs in `scripts/indian-food/` (the first ten in `gujarati.mjs`, the rest in group files under `tier1/` through `tier4/`) and
writes `src/data/indianDishes.ts`; `e2e/unit/indianDishes.test.js` checks the output. Re-run the script whenever a
recipe changes. `RECIPE-SPEC.md` is the guide to writing a spec.

## Sources and licences

| Source | Used for | Licence | In the repo? |
|---|---|---|---|
| USDA FoodData Central, SR Legacy (2018) and Foundation Foods, via `src/data/usda-foods.json` | Every nutrient value | Public domain (US government work) | Yes |
| USDA FoodData Central, water (nutrient 255) of each ingredient | Breads' cooked weight; each dish's moisture check | Public domain | Yes, one number per ingredient (`ingredients.mjs`) |
| USDA Table of Nutrient Retention Factors, Release 6 (2007) | Cooking losses of vitamins and minerals | Public domain (CC0) | Yes, the rows used (`retention.mjs`) |
| USDA FNDDS 2021-2023, ingredients workbook | Puri's heavy oil level; okra and puri cooking losses as a cross-check | Public domain | Only the figures cited |
| Bognár, *Tables on weight yield of food and retention factors of food constituents* (2002) | Vegetables' weight after cooking; rice cross-check | KITopen, cite only | Only the factors cited |
| FSANZ AUSNUT weight-change factors | Weight as eaten of fried items (samosa, puri), steamed cakes and legume dishes; the onion factor taken for garlic fried in a tempering (dahi tikhari); cross-checks | Australian government data | Only the factors cited |
| Murthy et al., *Journal of Food Science and Technology* 2015 (PMC4486596) | Puri's water and oil content | Open access article | Only the figures cited |
| Gupta et al., *J Nutr Educ Behav* 2016 (PMC4826272) | Total fat of street-fried snacks (kachori, mathri, aloo tikki, bhujia) | Open access article | Only the figures cited |
| Kumar, Sehrawat and Saxena, *J Inst Eng India Ser A* 2019 (doi:10.1007/s40030-019-00385-9) | Total fat of besan-batter fritters (methi na gota, dal vada), from the abstract | Cite only | Only the figures cited |
| Pathan et al., *Scientific Reports* 2023 (doi:10.1038/s41598-023-33802-y) | Water a pulse takes up in the soak: 77% of its dry weight | Open access (CC BY) | Only the figure cited |
| Nutrition labels: USDA FoodData Central branded foods, and Open Food Facts | Total fat and moisture of snacks sold ready to eat (namkeen, khakhra, wafers, papad, sweet shakkarpara, ghari) | USDA public domain; Open Food Facts ODbL, each product cited by barcode | Only the figures cited, with the fdcId or barcode |
| Other studies, and festive or sweet-shop recipes, cited in single specs | One fat or yield figure each (papad frying, heavy ghee for sheero and adadiya pak) | Cite only | Only the figures cited |
| ICMR-NIN *Dietary Guidelines for Indians* 2024 | The katori: 200 ml | Government guideline | Only the figure cited |
| Published recipes (two per dish, cited in each spec) | Ingredient proportions only | Copyrighted text | Only ingredient weights and the citation, never recipe text |
| Indian Nutrient Databank (INDB), Vijayakumar et al., *Current Developments in Nutrition* 2024; github.com/lindsayjaacks/Indian-Nutrient-Databank-INDB- | Cross-check of kcal, protein, fat and carbohydrate | No licence file (so all rights reserved), and its values are built mostly on IFCT 2017 | No. Read from a copy outside the repo; this file shows only percent differences |
| Indian Food Composition Tables 2017 (ICMR-NIN) | Not used | Copyrighted | No |

## Ingredient matching

- **Raw forms for most things, weighed raw.** Vegetables, flours, yogurt, nuts and spices map to USDA's raw food, and
  the retention factors stand in for cooking.
- **Cooked forms for boiled pulses and rice.** Tuvar dal, moong and rice point at USDA's "cooked, boiled, without
  salt" entries. The recipe still gives dry grams; the build converts them to cooked grams by energy (raw kcal ÷
  cooked kcal: 100 g dry rice becomes 281 g cooked, between Bognár's 2.94 and FSANZ's 2.70). Their shares in
  `usdaParts` are therefore cooked grams.
- **Rice is unenriched.** Indian rice isn't fortified, so bhaat and khichdi use USDA's unenriched rice. The enriched
  entry would add iron, thiamin, niacin and folic acid that aren't there.
- **Indian chilli powder is pure chilli:** "Spices, pepper, red or cayenne", not USDA's "chili powder" blend, which
  has salt and cumin in it.
- **A fill food** covers only the columns the first food was never measured for, the same rule the menu library uses:
  - ghee ← butter oil (USDA's ghee entry has 14 of 50 columns);
  - tuvar dal ← lentils (vitamins E and K, choline, carotenoids);
  - besan ← raw chickpeas (choline and the amino acids);
  - semolina ← unenriched white flour, the same wheat endosperm ground finer (sugar, selenium, vitamins E and K,
    choline, carotenoids);
  - groundnut oil ← soybean oil, for manganese only (0 in both). Peanut oil's trans fat stays "not measured";
  - the Indian gourds (ridge, bitter, ivy, pointed, spiny) ← raw summer squash (170487);
  - yardlong beans ← green beans (fibre); vaal ← large lima beans, cooked (174253);
  - arrowroot flour ← cornstarch, the nearest analysed pure starch (sugar, selenium, vitamins E and K, choline,
    carotenoids).
- **Proxies,** where USDA has no entry: brown sugar for jaggery (same sugar, fewer minerals), spinach for methi
  leaves, whole mung for split moong dal, towel gourd for tindora (ivy gourd) and parval, green beans for guvar
  (cluster beans), split peas for white peas (ragda), bulgur for fada (cracked wheat), spring onions for green garlic. A dish is marked `estimated` when a proxy carries a large share of it
  (thepla: methi is a tenth of the dough; vaghareli khichdi: moong is a third of the pot).
- **Tier 2 adds** (shared keys in `ingredients.mjs`, after `tea_brewed`): whole lentils, cooked, for masoor (red) dal
  (USDA's raw red and raw whole lentils are within 2% in energy); ripe jackfruit for the unripe kathal of a sabzi;
  summer squash for tinda; unenriched dry pasta for seviyan; besan for sattu (roasted Bengal gram flour); defatted soy
  flour for soya chunks. Meat and eggs map to USDA's raw chicken (meat only), goat (mutton in India; filled from
  lamb), ground lamb and whole egg.
- **Meat on the bone** (tier 2): recipes weigh "curry cut" chicken and mutton with the bone. Only the meat counts,
  from a published edible share cited in the spec, and the dish's cooked weight and servings are without bones.
- **Atta reads high in protein.** USDA's whole-grain flour is US hard wheat, 13.2 g protein per 100 g. Indian atta is
  usually lower, about 10 to 12 g. USDA's soft whole-wheat flour (9.6 g) errs as far the other way and lacks the
  amino acids, so atta stays on the hard-wheat entry. Expect every wheat bread's protein to be about 10 to 20% high.
- **A drained-off part is taken back out.** Shrikhand's hung curd is the yogurt less the whey that drips out of
  it: the batch lists `acid_whey` (USDA 170885) at minus 60% of the curd's weight, so its sugar, lactose and minerals
  leave with it. Only ingredients marked `subtract` accept negative grams.
- **Buttermilk in a recipe is yogurt plus water** (recipes rarely say how thin; assumed either way). In a gravy it
  follows Ruchi's Veg Kitchen's dhokli gravy, 0.557 g yogurt per ml; in a batter or a drink, the pilot chhaas, 245 g
  yogurt to 520 g water.
- **Left out:** hing, curry leaves, kokum, ajwain and bay leaf (under 1 g a batch, or no USDA entry), and the water
  itself (it carries no nutrients, and the app treats a part with no value as "not measured").

## The share math

The app's `usda_parts` are `[fdcId, share]`, and `microMatch.partMicros` turns them into nutrients as
`grams eaten × share × per100 / 100`, summed over parts with no normalising. So a share is grams of that USDA food
per gram of the dish **as eaten**. Raw grams over cooked weight can sum to more than 1 when water cooks off (dry
shaak) or to less than 1 when water is added (dal). Both are correct.

Two rules in `microMatch.partMicros` decide what counts as measured, and the build script follows both:

- A part that is 10% or more of the dish by weight and has no value for a nutrient voids that nutrient for the
  whole dish.
- One part with no potassium makes potassium unknown.

One exception, for amino acids only. They can't exceed the protein a part carries, so a part with under 2% of the
dish's protein (sugar, jaggery, lemon juice, baking soda) counts as adding none when USDA never measured them, instead
of voiding them for the whole dish. Without this rule, every sweet would lose its amino acids to the sugar.

The built file still carries `usdaParts` for provenance and as a fallback. The numbers the app uses are the
precomputed ones, because only they include retention factors. `resolveWithIndex` leaves an item alone when it already
has `micros` and `microSource`.

## Retention factors

USDA's true-retention factors (Release 6): the share of each nutrient in the raw food still there after cooking.
Nutrient per 100 g cooked = Σ(raw grams × raw value × factor) ÷ cooked weight. The table covers calcium, iron,
magnesium, phosphorus, potassium, sodium, zinc, copper, vitamin C, thiamin, riboflavin, niacin, B6, folate, choline,
B12, vitamin A, beta-carotene, lycopene and lutein + zeaxanthin. Everything else (vitamins D, E and K, pantothenic
acid, selenium, manganese, fats, amino acids) keeps a factor of 1. `retention.mjs` is copied from USDA's `retn06.txt`
by a one-off script, so every class below is USDA's row as published; the table lists the ones the first ten use, and
`RECIPE-SPEC.md` lists all 36.

| Class | USDA code and row | Used for |
|---|---|---|
| `veg_stirfry` | 3785 VEG, OTHER, STIR FRY | okra in bhinda; aromatics in sev tameta and thepla |
| `tomato_boiled` | 3751 TOMATOES, BOILED/BAKED | tomato in sev tameta |
| `veg_boiled` | 3776 VEG, OTHER, BOILED, WATER USED | vegetables in dal, kadhi, khichdi; aromatics in khaman |
| `greens_stirfry` | 3015 VEG, GREENS, STIR FRY | methi in thepla |
| `legume_boiled` | 502 LEGUMES, COOKED 15/20 MIN, BOILED, WATER USED | peanuts in dal and khichdi |
| `flour_baked` | 301 FLOUR/MEAL, BAKED | atta in rotli and thepla |
| `flour_boiled` | 302 FLOUR/MEAL, BOILED, STEAMED | besan in kadhi and khaman; semolina in khaman |
| `flour_sauteed` | 305 FLOUR/MEAL, SAUTEED | atta in puri (FNDDS uses 305 for its puri) |
| `milk_heated` | 2151 MILK, HEATED APPROX 10 MIN | yogurt in kadhi and thepla |

Tier 2 added five rows from the same table for meat and eggs. A curry browns the meat and simmers it, and its gravy
is eaten, so the rows "with drippings" apply: `poultry_braised` (852 CHICKEN, BROWN, SIMMER, W/DRIPPINGS),
`lamb_braised` (1052 LAMB, BROWN, SIMMER, W/DRIPPINGS), `ground_meat_braised` (752 BEEF, GROUND, BROWN, SIMMER,
W/DRIPPINGS: USDA has no row for lamb mince), `egg_scrambled` (103 EGGS, FRIED, SCRAMBLED) and `egg_hard_cooked`
(105 EGGS, HARD COOKED).

Spices, salt, sugar, oil, coriander leaves and sesame added at the end take no factor. Sev's besan is counted with
no frying loss (a small overstatement of its B vitamins).

## Cooked weight (yield)

The base is the cooked weight without the cooking fat. The build works it out in one of these ways (`baseWeight()`):

| Way | How | Dishes |
|---|---|---|
| Vegetable factor | Named vegetables keep a share of their weight; dry things keep all of theirs | Bhinda nu shaak, sev tameta: 0.76 (Bognár 2002, fruit vegetables stewed, 0.76 ± 0.09) |
| Water and boil-off | Everything plus the water added, less a share of the pot that boils off | Dal 10%, kadhi 10%, khichdi 5% (pressure cooked, lid on), khaman 0% (steamed batter keeps its weight: FSANZ steamed cake +1%) |
| Bread moisture | Dry matter ÷ (1 − the finished bread's water share), less the cooking fat | Rotli 34.2% (mean of USDA's two analysed chapatis, FDC 174075 and 171844); thepla 33.5% (USDA paratha, FDC 174076); puri 27.8% (Murthy et al. 2015) |
| Cooked form | USDA's cooked rice as analysed | Bhaat |
| Weight as eaten | What went in, changed by a published weight-change factor for the dish as eaten; the added fat is then taken out | Fried items with an FSANZ factor (samosa −15%, puri −19%) |

Weight-change factors for fried food include the oil the food takes up, so the build uses them only as the weight as
eaten. Used as a plain loss, the oil would be counted twice.

**Soaked pulses** bring their soak water into the pot. Untreated chickpeas take up 77% of their dry weight in a
9-hour soak (Pathan et al. 2023, Table 1); other pulses are taken as the same (assumed), and rice as 25% (assumed).

**A moisture yield is checked against what went in:** when a spec gives the water it added (`water_g`, 0 when none),
the build stops if the finished weight is more than everything that went in.

**A fried item with a total-fat figure and a moisture figure:** if the base ingredients hold S grams of dry matter
(their own fat F_b included), the item fried to total fat t at moisture m weighs T = (S − F_b) ÷ (1 − m − t) as eaten.
Its frying oil is tT − F_b and its base is T minus that.

The build then reports each dish's water share as eaten, as a sanity check: bhinda 76%, sev tameta 67%, dal 81%,
kadhi 89%, rotli 34%, thepla 34%, bhaat 68%, khichdi 75%, puri 28%, khaman 61%.

## Oil and ghee

- **Normal** is the standard home recipe's cooking fat: the vaghar, the oil a shaak is cooked in, the oil on the
  tawa. Groundnut oil, or ghee where the dish is usually made with ghee (dal, kadhi, khichdi). Normal is always the
  mean of the two home recipes, even when one is much oilier (sev tameta: 22 g and 68 g per 500 g tomato, so 45 g).
  An oily home recipe is not a heavy figure.
- **Light** is half of normal.
- **Heavy** should be restaurant or festive cooking from a published figure. Of the 154 dishes, 25 have no
  cooking fat and 25 are fried. For 23 of the fried ones heavy is the highest published figure; bateta vada and ghari
  have one figure each, so their heavy is 1.25 times it and their light 0.8 times (assumed). Of the 104 left, 3 have a published heavy
  figure: puri (USDA FNDDS: 14.5% of its weight in frying oil), ghau no sheero (a festive recipe) and adadiya pak (a
  temple recipe). For the other 101, no published restaurant or festive figure was found, so **heavy is twice normal
  (93 dishes) or 1.5 times normal for structural ghee (8), an assumption**. Each spec says which, and the tables
  below list them.
- **Oil kneaded into a dough, stirred into a batter or mixed into a stuffing is part of the dish** (rotli, thepla,
  puri, khaman, bharela bhinda), not part of the oil level. The oil level is the fat that home cooks vary: the vaghar, the tawa or the frying oil. Rotli
  has no cooked-on fat, so its oil level doesn't apply.
- **Fried dishes** use the oil the food absorbs, not the oil in the pan. A published figure comes in one of two
  forms, and the build takes either:
  - oil absorbed as a share of the eaten weight (`absorbed_pct`);
  - the fried food's total fat (`total_fat_pct`). The build subtracts the fat the dough already carries, so it is
    never counted twice.

  Puri's figure from Murthy et al. is total fat on a dry basis (13.4%, lowest 11.57%) for puris made without oil in
  the dough. After taking out the atta's own fat, that leaves 7.9% of the eaten weight absorbed (normal) and 6.5%
  (light).
  - **Only the item's own figure counts.** A label is used only for the same snack sold ready to eat, a study only
    for the snack it measured. Gupta 2016's "pakoras" row is a bread pakora in the paper's own table, so it is used
    for nothing here; the besan fritters use Kumar 2019's onion pakoda. A label whose total fat is below the dish's
    own base fat can't be the same recipe and is dropped. A fried item with no figure of its own is not built.
- **Structural ghee** (sukhdi, mohanthal, ladoo, sheero, halvo): the ghee holds the sweet together, so heavy is
  never simply doubled. It comes from a published sweet-shop, halwai or festive recipe, or else 1.5× normal (assumed).
  The build rejects any dish whose heavy level is over 650 kcal or 60 g fat per 100 g.
- **Add-ons are logged on their own and are never part of a dish** (`INDIAN_ADDONS`). Each is one cooking fat or one
  ingredient, by the spoon:
  - ghee on top (rotli, dal, khichdi, bhaat): 4.3 g a chamchi, USDA's teaspoon of ghee, or 12.8 g a tablespoon;
  - butter on pav or dabeli: USDA salted butter, 4.7 g a teaspoon or a 5 g pat;
  - makhan on rotlo: unsalted butter (homemade makhan keeps more buttermilk, so it is marked `estimated`);
  - gol: brown sugar, as everywhere jaggery appears (marked `estimated`).
- **A dish inside a dish** counts at its own normal-oil numbers, already cooked: sev khamani's khaman, vaghareli
  rotli's rotli.
- **Stored per 100 g of base,** so changing the level changes the fat and nothing else. A serving's grams are as
  eaten at the normal level. At another level the same base carries more or less fat, so the portion's weight moves
  with it.

## Servings

- **Katori = 200 ml,** ICMR-NIN *Dietary Guidelines for Indians* 2024. Grams = 200 ml × the dish's density:
  - bhinda 135 g: USDA cooked okra, 160 g per cup;
  - bhaat 133 g: USDA cooked rice, 158 g per cup;
  - dal and kadhi 205 g: about 1.03 g/ml, **assumed** (they are mostly water);
  - sev tameta 200 g: about 1.0 g/ml, **judged** from USDA stewed tomatoes (1.08 g/ml), with the lighter sev;
  - khichdi 165 g: about 0.83 g/ml, **judged** halfway between USDA cooked rice and cooked oats.
- **Pieces are a share of the batch,** so their grams follow the cooked weight:
  - rotli: 18 g atta (Cook's Hideout) or 15 g for a small 5 in rotli (Tarla Dalal);
  - thepla: a tenth of the batch;
  - puri: 13.3 g atta (J Cooking Odyssey) or 10 g for a small one (Tarla Dalal);
  - khaman: a fifteenth of the batch, as Tarla Dalal cuts it.

## The build's checks

Every dish must pass these, or the build stops with a `PROBLEM` line:

- **Energy:** the kcal per 100 g within 15% of 4 × protein + 4 × carbs + 9 × fat, or of the same less 2 kcal per
  gram of fibre (fibre counts about 2 kcal/g: FAO 2003, EU 1169/2011). The second form lets raw-vegetable dishes
  like kachumber pass, where USDA's own factors for tomato and cucumber sit below 4/4/9.
- **Heavy level:** no more than 650 kcal or 60 g fat per 100 g.
- **Cooked weight:** not more than what went in, and not less than the dry matter.

## Dish tables

<!-- dish-tables:start (generated by scripts/indian-food/doc-tables.mjs; edit the specs, not these lines) -->

### Sourced or assumed, dish by dish (1374 dishes)

Recipe weights come from two published home recipes, except 219 dishes that rest on one and say so on the food card. "Assumed"
means the spec says so in its yield note; each spec says why. "Estimated" means the dish carries a note that a proxy
or an assumption makes it shaky.

| Dish | Group | Normal fat | Heavy fat | Cooked weight | Estimated |
|---|---|---|---|---|---|
| Bhinda nu shaak | Shaak, dry | 2 recipes: 8.1 g groundnut oil per 100 g of base | ×2, assumed | factor 0.76 |  |
| Bharela bhinda | Shaak, dry | 2 recipes: 8.2 g groundnut oil per 100 g of base | ×2, assumed | factor 0.76 |  |
| Ringan nu shaak | Shaak with rasa | 2 recipes: 8.9 g groundnut oil per 100 g of base | ×2, assumed | water + 18% boil-off, assumed | yes |
| Ringan bateta nu shaak | Shaak, dry | 2 recipes: 4.9 g groundnut oil per 100 g of base | ×2, assumed | factor 0.76 |  |
| Bharela ringan | Shaak, dry | 2 recipes: 6.9 g groundnut oil per 100 g of base | ×2, assumed | factors per vegetable |  |
| Ringan no olo | Shaak, dry | 2 recipes: 4.4 g ghee per 100 g of base | ×2, assumed | factors per vegetable |  |
| Bateta nu sukhu shaak | Shaak, dry | 2 recipes: 4.2 g groundnut oil per 100 g of base | ×2, assumed | factor 0.76 |  |
| Flower nu shaak | Shaak, dry | 2 recipes: 4.7 g groundnut oil per 100 g of base | ×2, assumed | factors per vegetable |  |
| Flower bateta nu shaak | Shaak, dry | 2 recipes: 7.6 g groundnut oil per 100 g of base | ×2, assumed | factors per vegetable |  |
| Kobi nu shaak | Shaak, dry | 2 recipes: 1.3 g groundnut oil per 100 g of base | ×2, assumed | factors per vegetable |  |
| Kobi vatana nu shaak | Shaak, dry | 2 recipes: 5.4 g groundnut oil per 100 g of base | ×2, assumed | factors per vegetable |  |
| Tindora nu shaak | Shaak, dry | 2 recipes: 9.9 g groundnut oil per 100 g of base | ×2, assumed | factor 0.76 | yes |
| Guvar nu shaak | Shaak, dry | 2 recipes: 5.6 g groundnut oil per 100 g of base | ×2, assumed | factors per vegetable | yes |
| Valor nu shaak | Shaak, dry | 2 recipes: 8.7 g groundnut oil per 100 g of base | ×2, assumed | factor 0.93 | yes |
| Fansi nu shaak | Shaak, dry | 2 recipes: 9.1 g groundnut oil per 100 g of base | ×2, assumed | factor 0.93 |  |
| Chora ni sing nu shaak | Shaak, dry | 2 recipes: 8.4 g groundnut oil per 100 g of base | ×2, assumed | factors per vegetable |  |
| Parval nu shaak | Shaak, dry | 2 recipes: 13.3 g groundnut oil per 100 g of base | ×2, assumed | factor 0.76 | yes |
| Dudhi nu shaak | Shaak, dry | 2 recipes: 2.9 g groundnut oil per 100 g of base | ×2, assumed | water + 5% boil-off, assumed |  |
| Dudhi chana dal nu shaak | Shaak, dry | 2 recipes: 4.2 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Turiya or galka nu shaak | Shaak, dry | 2 recipes: 5.7 g groundnut oil per 100 g of base | ×2, assumed | factor 0.76 |  |
| Karela nu shaak | Shaak, dry | 2 recipes: 6.7 g groundnut oil per 100 g of base | ×2, assumed | factors per vegetable, assumed |  |
| Bharela karela | Shaak, dry | 2 recipes: 5.8 g groundnut oil per 100 g of base | ×2, assumed | as eaten -20%, assumed | yes |
| Kankoda nu shaak | Shaak, dry | 2 recipes: 8.3 g groundnut oil per 100 g of base | ×2, assumed | factors per vegetable | yes |
| Kacha kela nu shaak | Shaak, dry | 2 recipes: 8.6 g groundnut oil per 100 g of base | ×2, assumed | factor 1, assumed | yes |
| Methi bateta nu shaak | Shaak, dry | 2 recipes: 4.8 g groundnut oil per 100 g of base | ×2, assumed | factors per vegetable | yes |
| Mix vegetable shaak | Shaak, dry | 2 recipes: 4.2 g groundnut oil per 100 g of base | ×2, assumed | factors per vegetable | yes |
| Bharelu shaak | Shaak, dry | 2 recipes: 4.9 g groundnut oil per 100 g of base | ×2, assumed | as eaten -20% | yes |
| Undhiyu | Shaak with rasa | 2 recipes: 8.9 g groundnut oil per 100 g of base | ×2, assumed | water + 15% boil-off, assumed | yes |
| Kobi gajar no sambharo | Shaak, dry | 2 recipes: 4.8 g groundnut oil per 100 g of base | ×2, assumed | as eaten -30%, assumed |  |
| Bateta nu rasawalu shaak | Shaak with rasa | 2 recipes: 2.1 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed |  |
| Vatana bateta nu shaak | Shaak with rasa | 2 recipes: 1.9 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed |  |
| Sev tameta nu shaak | Shaak with rasa | 2 recipes: 9 g groundnut oil per 100 g of base | ×2, assumed | factor 0.76 |  |
| Lasaniya bataka | Shaak with rasa | 2 recipes: 4.7 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Tuvar na lilva nu shaak | Shaak with rasa | 2 recipes: 5.9 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Saragva nu shaak | Shaak with rasa | 2 recipes: 6 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Gathiya nu shaak | Shaak with rasa | 2 recipes: 1.7 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Kaju gathiya nu shaak | Shaak with rasa | 2 recipes: 2.7 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Sev dungri nu shaak | Shaak with rasa | 1 recipe: 11 g groundnut oil per 100 g of base | ×2, assumed | water + 18% boil-off, assumed | yes |
| Dahi tikhari | Shaak with rasa | 2 recipes: 5 g groundnut oil per 100 g of base | ×2, assumed | factor 0.87, assumed |  |
| Dhokli nu shaak | Shaak with rasa | 2 recipes: 2.2 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Valor muthiya nu shaak | Shaak with rasa | 2 recipes: 9.1 g groundnut oil per 100 g of base | ×1.6, assumed | water + 18% boil-off, assumed | yes |
| Tuver totha | Shaak with rasa | 2 recipes: 3.4 g groundnut oil per 100 g of base | ×2, assumed | as eaten -10%, assumed | yes |
| Mag, sukha | Kathol | 2 recipes: 2 g ghee per 100 g of base | ×2, assumed | factor 1 |  |
| Mag, rasawala | Kathol | 2 recipes: 3.2 g groundnut oil per 100 g of base | ×2, assumed | as eaten -10%, assumed | yes |
| Fangavela mag | Kathol | 2 recipes: 4.7 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Mag ni chhuti dal | Kathol | 2 recipes: 4.9 g groundnut oil per 100 g of base | ×2, assumed | as eaten -10% | yes |
| Chora nu shaak | Kathol | 2 recipes: 3.9 g groundnut oil per 100 g of base | ×2, assumed | as eaten -10% |  |
| Vaal nu shaak | Kathol | 2 recipes: 4.4 g groundnut oil per 100 g of base | ×2, assumed | as eaten -10%, assumed | yes |
| Desi chana nu shaak | Kathol | 2 recipes: 4.1 g groundnut oil per 100 g of base | ×2, assumed | as eaten -10% | yes |
| Matki nu shaak | Kathol | 2 recipes: 5 g groundnut oil per 100 g of base | ×2, assumed | factor 1 | yes |
| Gujarati dal | Dal and kadhi | 2 recipes: 1.1 g ghee per 100 g of base | ×2, assumed | water + 10% boil-off, assumed |  |
| Mag ni dal | Dal and kadhi | 2 recipes: 3 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Adad ni dal | Dal and kadhi | 2 recipes: 1.4 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Osaman | Dal and kadhi | none | does not apply | water + 0% boil-off, assumed | yes |
| Dal dhokli | Dal and kadhi | 2 recipes: 0.9 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed |  |
| Gujarati kadhi | Dal and kadhi | 2 recipes: 1.8 g ghee per 100 g of base | ×2, assumed | water + 10% boil-off, assumed |  |
| Bhinda ni kadhi | Dal and kadhi | 2 recipes: 2.7 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed |  |
| Rotli | Breads | none | does not apply | moisture 34.2% |  |
| Bhakhri | Breads | none | does not apply | moisture 30.2%, assumed |  |
| Bajra no rotlo | Breads | none | does not apply | moisture 34.2% | yes |
| Jowar no rotlo or bhakhri | Breads | none | does not apply | moisture 34.2% |  |
| Makai no rotlo | Breads | none | does not apply | moisture 45% |  |
| Thepla | Breads | 2 recipes: 9.1 g groundnut oil per 100 g of base | ×2, assumed | moisture 33.5% | yes |
| Dhebra | Breads | 2 recipes: 11 g groundnut oil per 100 g of base | ×2, assumed | moisture 33.5% | yes |
| Puri | Breads | fried: oil absorbed 7.9% (published figures) | highest figure, 14.5% | moisture 27.8% |  |
| Paratha, plain | Breads | 2 recipes: 10.9 g ghee per 100 g of base | ×2, assumed | moisture 33.5% |  |
| Bhaat | Rice and khichdi | none | does not apply | factor 1 |  |
| Vaghareli bhaat | Rice and khichdi | 2 recipes: 6.6 g groundnut oil per 100 g of base | ×2, assumed | factors per vegetable |  |
| Vegetable pulav | Rice and khichdi | 2 recipes: 2.5 g groundnut oil per 100 g of base | ×2, assumed | factors per vegetable |  |
| Khichdi | Rice and khichdi | 2 recipes: 2 g ghee per 100 g of base | ×2, assumed | water + 5% boil-off, assumed | yes |
| Vaghareli khichdi | Rice and khichdi | 2 recipes: 3.8 g ghee per 100 g of base | ×2, assumed | water + 5% boil-off, assumed | yes |
| Khaman | Farsan, steamed | 2 recipes: 2 g groundnut oil per 100 g of base | ×2, assumed | water + 0% boil-off |  |
| Vatidal khaman | Farsan, steamed | 2 recipes: 3.4 g groundnut oil per 100 g of base | ×2, assumed | water + 0% boil-off, assumed | yes |
| White dhokla | Farsan, steamed | 2 recipes: 5.9 g groundnut oil per 100 g of base | ×2, assumed | water + 0% boil-off, assumed | yes |
| Rava dhokla | Farsan, steamed | 2 recipes: 2.3 g groundnut oil per 100 g of base | ×2, assumed | water + 0% boil-off |  |
| Khandvi | Farsan, steamed | 2 recipes: 6.6 g groundnut oil per 100 g of base | ×2, assumed | water + 12% boil-off, assumed |  |
| Handvo | Farsan, steamed | 2 recipes: 7.2 g groundnut oil per 100 g of base | ×2, assumed | as eaten -11%, assumed | yes |
| Methi muthiya, steamed and tempered | Farsan, steamed | 2 recipes: 3.1 g groundnut oil per 100 g of base | ×2, assumed | water + 0% boil-off, assumed | yes |
| Dudhi muthiya, steamed and tempered | Farsan, steamed | 2 recipes: 2.4 g groundnut oil per 100 g of base | ×2, assumed | water + 0% boil-off, assumed |  |
| Patra | Farsan, steamed | 2 recipes: 4.2 g groundnut oil per 100 g of base | ×2, assumed | water + 0% boil-off, assumed | yes |
| Locho | Farsan, steamed | 2 recipes: 0.3 g groundnut oil per 100 g of base | ×2, assumed | water + 0% boil-off, assumed | yes |
| Khichu | Farsan, steamed | 2 recipes: 3.5 g groundnut oil per 100 g of base | ×2, assumed | water + 5% boil-off, assumed |  |
| Fafda | Farsan, fried | fried: total fat 39.57% (published figures) | highest figure, 43% | moisture 2%, assumed |  |
| Bhavnagari gathiya | Farsan, fried | fried: total fat 45.52% (published figures) | highest figure, 50% | moisture 2% |  |
| Vanela gathiya | Farsan, fried | fried: total fat 40% (published figures) | highest figure, 45% | moisture 4%, assumed | yes |
| Sev | Farsan, fried | fried: total fat 42% (published figures) | highest figure, 44% | moisture 1.5% |  |
| Chakri | Farsan, fried | fried: total fat 27.63% (published figures) | highest figure, 30% | moisture 2% |  |
| Samosa | Farsan, fried | fried: total fat 25.43% (published figures) | highest figure, 29.62% | as eaten -15% | yes |
| Patti samosa | Farsan, fried | fried: total fat 25.43% (published figures) | highest figure, 29.62% | as eaten -15%, assumed | yes |
| Lilva kachori | Farsan, fried | fried: total fat 39.3% (published figures) | highest figure, 46.61% | as eaten -15% | yes |
| Dry kachori | Farsan, fried | fried: total fat 28.09% (published figures) | highest figure, 30% | moisture 3.14% | yes |
| Methi na gota | Farsan, fried | fried: total fat 27.33% (published figures) | highest figure, 32.33% | moisture 36.6% | yes |
| Bateta vada | Farsan, fried | fried: total fat 27.41% (one published figure) | ×1.25, assumed (34.26%) | as eaten -27% | yes |
| Kanda bhajiya | Farsan, fried | fried: total fat 27.33% (published figures) | highest figure, 32.33% | moisture 32.9% | yes |
| Bateta na bhajiya | Farsan, fried | fried: total fat 27.33% (published figures) | highest figure, 32.33% | as eaten -26% | yes |
| Marcha na bhajiya | Farsan, fried | fried: total fat 27.33% (published figures) | highest figure, 32.33% | as eaten -25% | yes |
| Dal vada | Farsan, fried | fried: total fat 27.33% (published figures) | highest figure, 32.33% | moisture 34.6% | yes |
| Methi muthiya, fried | Farsan, fried | fried: total fat 27.33% (published figures) | highest figure, 32.33% | moisture 22%, assumed | yes |
| Bajri na vada | Farsan, fried | fried: total fat 27.33% (published figures) | highest figure, 32.33% | moisture 18%, assumed | yes |
| Chevdo | Nasto | 2 recipes: 9.8 g groundnut oil per 100 g of base | ×2, assumed | moisture 3.91% | yes |
| Makai no chevdo | Nasto | fried: total fat 32.36% (published figures) | highest figure, 42.86% | moisture 1.07% | yes |
| Khakhra | Nasto | fried: total fat 20.36% (published figures) | highest figure, 23% | moisture 4.8% |  |
| Farsi puri | Nasto | fried: total fat 37.63% (published figures) | highest figure, 42.86% | moisture 3.14% |  |
| Mathiya | Nasto | fried: total fat 21.6% (published figures) | highest figure, 28.57% | moisture 4%, assumed | yes |
| Chorafali | Nasto | fried: total fat 27% (published figures) | highest figure, 34% | moisture 4%, assumed | yes |
| Sev mamra | Nasto | 2 recipes: 7.6 g groundnut oil per 100 g of base | ×2, assumed | factor 1, assumed |  |
| Bhakharwadi | Nasto | fried: total fat 29.27% (published figures) | highest figure, 34.22% | moisture 3.14% | yes |
| Batata poha | Breakfast and street snacks | 2 recipes: 5.5 g groundnut oil per 100 g of base | ×2, assumed | water + 5% boil-off, assumed | yes |
| Sev usal | Breakfast and street snacks | 2 recipes: 2 g groundnut oil per 100 g of base | ×2, assumed | stated, 1675.9 g, assumed | yes |
| Dabeli | Breakfast and street snacks | 2 recipes: 9.4 g butter per 100 g of base | ×2, assumed | as eaten -10%, assumed | yes |
| Ragda pattice | Breakfast and street snacks | 2 recipes: 2.3 g groundnut oil per 100 g of base | ×2, assumed | stated, 1257.6 g, assumed | yes |
| Besan pudla | Breakfast and street snacks | 2 recipes: 8.8 g groundnut oil per 100 g of base | ×2, assumed | as eaten -11% | yes |
| Sev khamani | Breakfast and street snacks | 2 recipes: 7.8 g groundnut oil per 100 g of base | ×2, assumed | water + 0% boil-off, assumed | yes |
| Vaghareli rotli | Breakfast and street snacks | 2 recipes: 2.1 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed |  |
| Sabudana khichdi | Farali | 2 recipes: 8.2 g ghee per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Sabudana vada | Farali | fried: total fat 18% (published figures) | highest figure, 27.41% | moisture 36%, assumed | yes |
| Farali pattice | Farali | 2 recipes: 12.4 g groundnut oil per 100 g of base | ×2, assumed | stated, 330 g, assumed | yes |
| Moraiyo | Farali | 2 recipes: 2.9 g ghee per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Rajgira ni puri | Farali | fried: total fat 13.4% (published figures) | highest figure, 18% | moisture 27.8% | yes |
| Farali bateta nu shaak | Farali | 2 recipes: 4.3 g groundnut oil per 100 g of base | ×2, assumed | factor 1, assumed |  |
| Suran nu shaak | Farali | 2 recipes: 6.7 g groundnut oil per 100 g of base | ×2, assumed | factor 0.95, assumed | yes |
| Farali chevdo | Farali | fried: total fat 37.34% (published figures) | highest figure, 40% | moisture 2.2% |  |
| Bateta ni wafer | Farali | fried: total fat 35.06% (published figures) | highest figure, 37.56% | moisture 1.86% |  |
| Kela ni wafer | Farali | fried: total fat 32.37% (published figures) | highest figure, 40% | moisture 4.3% | yes |
| Shrikhand | Sweets | none | does not apply | water + 0% boil-off | yes |
| Amrakhand | Sweets | none | does not apply | water + 0% boil-off | yes |
| Basundi | Sweets | none | does not apply | water + 46.8% boil-off |  |
| Doodh pak | Sweets | 2 recipes: 1 g ghee per 100 g of base | ×2, assumed | water + 44.4% boil-off, assumed | yes |
| Kansar | Sweets | 2 recipes: 9.6 g ghee per 100 g of base | ×2, assumed | water + 5% boil-off, assumed | yes |
| Lapsi | Sweets | 2 recipes: 10.1 g ghee per 100 g of base | ×1.5, assumed | factors per vegetable | yes |
| Sukhdi | Sweets | 2 recipes: 72.2 g ghee per 100 g of base | ×1.5, assumed | moisture 3.6% |  |
| Mohanthal | Sweets | 2 recipes: 25.8 g ghee per 100 g of base | ×1.5, assumed | moisture 10.8% | yes |
| Ghughra | Sweets | fried: oil absorbed 4.7% (published figures) | highest figure, 8.7% | moisture 10%, assumed | yes |
| Churma na ladoo | Sweets | 2 recipes: 23.4 g ghee per 100 g of base | ×1.4, assumed | moisture 8%, assumed | yes |
| Besan na ladoo | Sweets | 2 recipes: 23.5 g ghee per 100 g of base | ×1.5, assumed | moisture 3.6% |  |
| Magas | Sweets | 2 recipes: 32.4 g ghee per 100 g of base | ×1.5, assumed | moisture 3.6% |  |
| Chikki | Sweets | none | does not apply | moisture 0.7% | yes |
| Adadiya pak | Sweets | 2 recipes: 25.9 g ghee per 100 g of base | published, 1000 g | moisture 7.99%, assumed | yes |
| Sooji no sheero | Sweets | 2 recipes: 16.7 g ghee per 100 g of base | published, 110.4 g | water + 12% boil-off, assumed |  |
| Ghau no sheero | Sweets | 2 recipes: 16.9 g ghee per 100 g of base | published, 204.8 g | water + 12% boil-off, assumed |  |
| Vedmi | Sweets | 2 recipes: 4.7 g ghee per 100 g of base | ×2, assumed | moisture 33.5%, assumed | yes |
| Aamras | Sweets | none | does not apply | water + 0% boil-off |  |
| Jalebi | Sweets | fried: total fat 12.7% (published figures) | highest figure, 14% | moisture 18%, assumed | yes |
| Penda | Sweets | 2 recipes: 3.9 g ghee per 100 g of base | ×1.5, assumed | moisture 10.8%, assumed | yes |
| Kopra pak | Sweets | 2 recipes: 3.2 g ghee per 100 g of base | ×1.5, assumed | moisture 13.3%, assumed | yes |
| Dudhi no halvo | Sweets | 2 recipes: 7.9 g ghee per 100 g of base | ×1.5, assumed | as eaten -19%, assumed | yes |
| Ghari | Sweets | fried: total fat 42% (one published figure) | ×1.25, assumed (52.5%) | moisture 7.99%, assumed | yes |
| Shakkarpara (sweet) | Sweets | fried: total fat 30.33% (published figures) | highest figure, 41% | moisture 3.6% | yes |
| Lili chutney | Chutneys, pickles and sides | none | does not apply | water + 0% boil-off |  |
| Khajur ambli ni chutney | Chutneys, pickles and sides | none | does not apply | moisture 53.7%, assumed | yes |
| Lasan ni chutney | Chutneys, pickles and sides | none | does not apply | water + 0% boil-off |  |
| Fafda ni kadhi | Chutneys, pickles and sides | 2 recipes: 2.6 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed |  |
| Papaiya no sambharo | Chutneys, pickles and sides | 2 recipes: 8.6 g groundnut oil per 100 g of base | ×2, assumed | factor 0.96, assumed | yes |
| Kachumber | Chutneys, pickles and sides | none | does not apply | water + 0% boil-off |  |
| Kakdi raita | Chutneys, pickles and sides | none | does not apply | water + 0% boil-off |  |
| Boondi raita | Chutneys, pickles and sides | none | does not apply | water + 0% boil-off |  |
| Dahi | Chutneys, pickles and sides | none | does not apply | factor 1 |  |
| Chhundo | Chutneys, pickles and sides | 2 recipes: 0.8 g groundnut oil per 100 g of base | ×2, assumed | water + 14% boil-off | yes |
| Methia keri | Chutneys, pickles and sides | 2 recipes: 24.7 g groundnut oil per 100 g of base | ×2, assumed | factors per vegetable | yes |
| Gol keri | Chutneys, pickles and sides | 2 recipes: 7.3 g groundnut oil per 100 g of base | ×2, assumed | water + 14% boil-off, assumed | yes |
| Rai na marcha | Chutneys, pickles and sides | 2 recipes: 9.7 g groundnut oil per 100 g of base | ×2, assumed | water + 0% boil-off, assumed |  |
| Papad, roasted | Chutneys, pickles and sides | none | does not apply | moisture 3.49% |  |
| Papad, fried | Chutneys, pickles and sides | fried: total fat 21.6% (published figures) | highest figure, 28.57% | moisture 1.86%, assumed | yes |
| Khichiya papad, roasted | Chutneys, pickles and sides | none | does not apply | moisture 3.49%, assumed | yes |
| Chhaas | Drinks | none | does not apply | water + 0% boil-off |  |
| Masala chai | Drinks | none | does not apply | water + 14% boil-off, assumed |  |
| Limbu sharbat | Drinks | none | does not apply | water + 0% boil-off |  |
| Variyali sharbat | Drinks | none | does not apply | water + 0% boil-off | yes |
| Keri no baflo | Drinks | none | does not apply | water + 0% boil-off, assumed | yes |
| Aloo gobi | Sabzi, dry | 2 recipes: 4.6 g sunflower oil per 100 g of base | ×2, assumed | factors per vegetable |  |
| Jeera aloo | Sabzi, dry | 2 recipes: 8.7 g sunflower oil per 100 g of base | ×2, assumed | factor 0.76 |  |
| Aloo shimla mirch | Sabzi, dry | 2 recipes: 7.2 g sunflower oil per 100 g of base | ×2, assumed | factors per vegetable | yes |
| Palak aloo | Sabzi, dry | 2 recipes: 5.5 g sunflower oil per 100 g of base | ×2, assumed | factors per vegetable |  |
| Gajar matar | Sabzi, dry | 2 recipes: 4.8 g sunflower oil per 100 g of base | ×2, assumed | factors per vegetable |  |
| Bhindi do pyaza | Sabzi, dry | 2 recipes: 7 g sunflower oil per 100 g of base | ×2, assumed | factors per vegetable |  |
| Kaddu ki sabzi | Sabzi, dry | 2 recipes: 5.3 g sunflower oil per 100 g of base | ×2, assumed | factors per vegetable |  |
| Tinde ki sabzi | Sabzi, dry | 2 recipes: 4.8 g sunflower oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Arbi ki sabzi | Sabzi, dry | 2 recipes: 11.7 g sunflower oil per 100 g of base | ×2, assumed | factor 0.76, assumed | yes |
| Kathal ki sabzi | Sabzi, dry | 2 recipes: 10.9 g sunflower oil per 100 g of base | ×2, assumed | factors per vegetable | yes |
| Mooli ki bhujia | Sabzi, dry | 2 recipes: 5.9 g mustard oil per 100 g of base | ×2, assumed | factors per vegetable | yes |
| Bharwa shimla mirch | Sabzi, dry | 2 recipes: 3.4 g sunflower oil per 100 g of base | ×2, assumed | factors per vegetable | yes |
| Aloo matar | Sabzi with gravy | 2 recipes: 2.1 g sunflower oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed |  |
| Aloo tamatar ki sabzi | Sabzi with gravy | 2 recipes: 2.6 g mustard oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed |  |
| Dum aloo | Sabzi with gravy | 2 recipes: 3.2 g ghee per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Lauki kofta | Sabzi with gravy | 2 recipes: 5.1 g sunflower oil per 100 g of base | ×1.6, assumed | water + 18% boil-off, assumed | yes |
| Nimona | Sabzi with gravy | 2 recipes: 3.5 g mustard oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed |  |
| Gatte ki sabzi | Sabzi with gravy | 2 recipes: 4.3 g sunflower oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed |  |
| Matar mushroom | Sabzi with gravy | 2 recipes: 3.6 g sunflower oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed |  |
| Soya chunk curry | Sabzi with gravy | 2 recipes: 5.8 g sunflower oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Arhar dal | Dal, kadhi and pulses | 2 recipes: 2.7 g ghee per 100 g of base | ×2, assumed | water + 10% boil-off, assumed |  |
| Dal fry | Dal, kadhi and pulses | 2 recipes: 1.1 g ghee per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Masoor dal | Dal, kadhi and pulses | 2 recipes: 2.6 g ghee per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Chana dal | Dal, kadhi and pulses | 2 recipes: 3.6 g sunflower oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Panchmel dal | Dal, kadhi and pulses | 2 recipes: 2.7 g ghee per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Kadhi pakora | Dal, kadhi and pulses | 2 recipes: 1.9 g mustard oil per 100 g of base | ×2, assumed | stated, 1516.4 g, assumed | yes |
| Sookhe kale chane | Dal, kadhi and pulses | 2 recipes: 4.9 g ghee per 100 g of base | ×2, assumed | factor 1 | yes |
| Ghugni | Dal, kadhi and pulses | 2 recipes: 3.8 g mustard oil per 100 g of base | ×2, assumed | as eaten -10%, assumed | yes |
| Aloo paratha | Breads | 2 recipes: 6.8 g ghee per 100 g of base | ×2, assumed | as eaten -19% |  |
| Gobhi paratha | Breads | 2 recipes: 7.1 g ghee per 100 g of base | ×2, assumed | as eaten -19% |  |
| Mooli paratha | Breads | 2 recipes: 11.2 g ghee per 100 g of base | ×2, assumed | as eaten -19% | yes |
| Pyaz paratha | Breads | 2 recipes: 8.8 g sunflower oil per 100 g of base | ×2, assumed | as eaten -19% |  |
| Sattu paratha | Breads | 2 recipes: 7 g ghee per 100 g of base | ×2, assumed | as eaten -19% | yes |
| Missi roti | Breads | none | does not apply | moisture 34.2%, assumed |  |
| Baati | Breads | 2 recipes: 22.4 g ghee per 100 g of base | ×2, assumed | stated, 343.1 g, assumed | yes |
| Litti | Breads | 2 recipes: 11.8 g ghee per 100 g of base | ×2, assumed | stated, 648.5 g, assumed | yes |
| Bedmi poori | Breads | fried: total fat 15% (published figures) | highest figure, 19.6% | moisture 27.8% | yes |
| Khasta kachori | Breads | fried: total fat 39.3% (published figures) | highest figure, 46.61% | moisture 3.14%, assumed | yes |
| Jeera rice | Rice | 2 recipes: 4.2 g ghee per 100 g of base | ×2, assumed | factor 1 |  |
| Matar pulao | Rice | 2 recipes: 4 g ghee per 100 g of base | ×2, assumed | factors per vegetable |  |
| Tehri | Rice | 2 recipes: 2.1 g ghee per 100 g of base | ×2, assumed | factors per vegetable |  |
| Aloo tikki | Breakfast, chaat and snacks | 2 recipes: 18.7 g sunflower oil per 100 g of base | published, 105.6 g | stated, 322.4 g |  |
| Bread pakora | Breakfast, chaat and snacks | fried: total fat 34.86% (published figures) | highest figure, 47.6% | as eaten -19%, assumed | yes |
| Papdi chaat | Breakfast, chaat and snacks | none | does not apply | factor 1 | yes |
| Dahi vada | Breakfast, chaat and snacks | 2 recipes: 4.4 g sunflower oil per 100 g of base | ×1.6, assumed | water + 5% boil-off, assumed | yes |
| Chana chaat | Breakfast, chaat and snacks | none | does not apply | factor 1 | yes |
| Indori poha | Breakfast, chaat and snacks | 2 recipes: 6.2 g sunflower oil per 100 g of base | ×2, assumed | water + 5% boil-off, assumed | yes |
| Bhutte ka kees | Breakfast, chaat and snacks | 2 recipes: 3.7 g ghee per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Moong dal chilla | Breakfast, chaat and snacks | 2 recipes: 7.9 g sunflower oil per 100 g of base | ×2, assumed | as eaten -11%, assumed | yes |
| Namkeen daliya | Breakfast, chaat and snacks | 2 recipes: 1 g sunflower oil per 100 g of base | ×2, assumed | water + 5% boil-off, assumed | yes |
| Dahi chura | Breakfast, chaat and snacks | none | does not apply | water + 0% boil-off, assumed | yes |
| Mathri | Breakfast, chaat and snacks | fried: total fat 36.1% (published figures) | highest figure, 42.86% | moisture 3.14% |  |
| Namak pare | Breakfast, chaat and snacks | fried: total fat 33.3% (published figures) | highest figure, 42.86% | moisture 3.14% |  |
| Kheer | Sweets | 2 recipes: 0.5 g ghee per 100 g of base | ×2, assumed | moisture 67.4%, assumed | yes |
| Sewaiyan kheer | Sweets | 2 recipes: 1.2 g ghee per 100 g of base | ×2, assumed | water + 12% boil-off, assumed | yes |
| Makhana kheer | Sweets | 2 recipes: 2 g ghee per 100 g of base | ×2, assumed | as eaten -19%, assumed | yes |
| Rabri | Sweets | none | does not apply | water + 62.6% boil-off |  |
| Meetha daliya | Sweets | 2 recipes: 2.3 g ghee per 100 g of base | ×2, assumed | as eaten -13%, assumed | yes |
| Gajar ka halwa | Sweets | 2 recipes: 9 g ghee per 100 g of base | published, 200 g | moisture 38.1% | yes |
| Moong dal halwa | Sweets | 2 recipes: 21.2 g ghee per 100 g of base | published, 118.7 g | moisture 28.1%, assumed | yes |
| Atte ke ladoo | Sweets | 2 recipes: 24.8 g ghee per 100 g of base | ×1.5, assumed | moisture 3.6% |  |
| Churma | Sweets | 2 recipes: 21.6 g ghee per 100 g of base | ×1.5, assumed | stated, 305.6 g, assumed | yes |
| Malpua | Sweets | fried: total fat 15% (published figures) | highest figure, 19.6% | moisture 30%, assumed | yes |
| Thekua | Sweets | fried: total fat 27.05% (one published figure) | ×1.25, assumed (33.81%) | moisture 4.12% | yes |
| Lauki raita | Raita, chokha and chutneys | 2 recipes: 0.3 g sunflower oil per 100 g of base | ×2, assumed | factors per vegetable, assumed |  |
| Aloo raita | Raita, chokha and chutneys | 2 recipes: 1.9 g sunflower oil per 100 g of base | ×2, assumed | water + 0% boil-off |  |
| Baingan chokha | Raita, chokha and chutneys | 2 recipes: 3.9 g mustard oil per 100 g of base | ×2, assumed | factors per vegetable, assumed |  |
| Aloo chokha | Raita, chokha and chutneys | 2 recipes: 1.2 g mustard oil per 100 g of base | ×2, assumed | water + 0% boil-off |  |
| Aam ka achar | Raita, chokha and chutneys | 2 recipes: 37.5 g mustard oil per 100 g of base | ×2, assumed | water + 0% boil-off, assumed | yes |
| Sattu sharbat | Drinks | none | does not apply | water + 0% boil-off | yes |
| Aam panna | Drinks | none | does not apply | water + 0% boil-off, assumed | yes |
| Jaljeera | Drinks | none | does not apply | water + 0% boil-off | yes |
| Shikanji | Drinks | none | does not apply | water + 0% boil-off |  |
| Thandai | Drinks | none | does not apply | water + 0% boil-off | yes |
| Badam doodh | Drinks | none | does not apply | water + 2.5% boil-off, assumed |  |
| Anda curry | Eggs, chicken and mutton | 2 recipes: 5.6 g mustard oil per 100 g of base | ×2, assumed | as eaten -21% |  |
| Anda bhurji | Eggs, chicken and mutton | 2 recipes: 5.3 g sunflower oil per 100 g of base | ×2, assumed | as eaten -12%, assumed |  |
| Masala omelette | Eggs, chicken and mutton | 2 recipes: 10 g butter per 100 g of base | ×2, assumed | as eaten -8% |  |
| Chicken curry | Eggs, chicken and mutton | 2 recipes: 5.8 g mustard oil per 100 g of base | ×2, assumed | as eaten -19% | yes |
| Mutton curry | Eggs, chicken and mutton | 2 recipes: 5.9 g mustard oil per 100 g of base | ×2, assumed | as eaten -22% | yes |
| Keema matar | Eggs, chicken and mutton | 2 recipes: 3.8 g mustard oil per 100 g of base | ×2, assumed | as eaten -20% | yes |
| Sarson da saag | Paneer and sabzi | 2 recipes: 2.9 g ghee per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Palak paneer | Paneer and sabzi | 2 recipes: 3 g sunflower oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Shahi paneer | Paneer and sabzi | 2 recipes: 2.6 g ghee per 100 g of base | ×2, assumed | as eaten -14%, assumed | yes |
| Paneer butter masala | Paneer and sabzi | 2 recipes: 2.6 g butter per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Kadai paneer | Paneer and sabzi | 2 recipes: 3.2 g sunflower oil per 100 g of base | ×2, assumed | factors per vegetable | yes |
| Matar paneer | Paneer and sabzi | 2 recipes: 2 g sunflower oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Paneer bhurji | Paneer and sabzi | 2 recipes: 7.6 g sunflower oil per 100 g of base | ×2, assumed | factors per vegetable, assumed | yes |
| Paneer tikka masala | Paneer and sabzi | 2 recipes: 2.3 g sunflower oil per 100 g of base | ×2, assumed | stated, 1119.4 g, assumed | yes |
| Paneer pakora | Paneer and sabzi | fried: total fat 21% (one published figure) | ×1.25, assumed (26.25%) | as eaten -14.1%, assumed | yes |
| Malai kofta | Paneer and sabzi | fried: total fat 13.380281690140846% (one published figure) | ×1.25, assumed (16.725352112676056%) | as eaten -6.2%, assumed | yes |
| Methi malai matar | Paneer and sabzi | 2 recipes: 3 g sunflower oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Punjabi mix veg | Paneer and sabzi | 2 recipes: 3.7 g sunflower oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed |  |
| Navratan korma | Paneer and sabzi | 2 recipes: 1.9 g ghee per 100 g of base | ×2, assumed | as eaten -21% | yes |
| Aloo wadiyan | Paneer and sabzi | 2 recipes: 2.7 g sunflower oil per 100 g of base | ×2, assumed | as eaten -12.8%, assumed | yes |
| Shalgam di sabzi | Paneer and sabzi | 2 recipes: 3.6 g mustard oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Chole | Dal, chole and rajma | 2 recipes: 2.5 g sunflower oil per 100 g of base | ×2, assumed | as eaten -10% | yes |
| Pindi chole | Dal, chole and rajma | 2 recipes: 7.8 g sunflower oil per 100 g of base | ×2, assumed | factor 1 | yes |
| Rajma | Dal, chole and rajma | 2 recipes: 2 g sunflower oil per 100 g of base | ×2, assumed | as eaten -10%, assumed | yes |
| Dal makhani | Dal, chole and rajma | 2 recipes: 2.6 g butter per 100 g of base | ×2, assumed | as eaten -21%, assumed | yes |
| Maa chole di dal | Dal, chole and rajma | 2 recipes: 2.4 g ghee per 100 g of base | ×2, assumed | as eaten -10%, assumed | yes |
| Sabut masoor di dal | Dal, chole and rajma | 2 recipes: 3.2 g ghee per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Naan | Breads | none | does not apply | moisture 32.6% |  |
| Garlic naan | Breads | 2 recipes: 7.7 g butter per 100 g of base | ×2, assumed | factors per vegetable, assumed |  |
| Tandoori roti | Breads | none | does not apply | moisture 35.4% |  |
| Kulcha | Breads | none | does not apply | moisture 32.6%, assumed |  |
| Amritsari kulcha | Breads | 2 recipes: 8.4 g ghee per 100 g of base | ×2, assumed | stated, 977.7 g, assumed | yes |
| Bhatura | Breads | fried: total fat 14.8% (published figures) | highest figure, 19.6% | moisture 32.4%, assumed | yes |
| Lachha paratha | Breads | 2 recipes: 11.4 g ghee per 100 g of base | ×2, assumed | moisture 33.5% | yes |
| Paneer paratha | Breads | 2 recipes: 4.5 g ghee per 100 g of base | ×2, assumed | moisture 33.5% | yes |
| Tandoori chicken | Tandoor, chicken and fish | 2 recipes: 6.2 g sunflower oil per 100 g of base | ×2, assumed | as eaten -27%, assumed | yes |
| Chicken tikka | Tandoor, chicken and fish | 2 recipes: 2.9 g mustard oil per 100 g of base | ×2, assumed | as eaten -27%, assumed | yes |
| Butter chicken | Tandoor, chicken and fish | 2 recipes: 1.8 g butter per 100 g of base | ×2, assumed | as eaten -19% | yes |
| Chicken tikka masala | Tandoor, chicken and fish | 2 recipes: 3.4 g sunflower oil per 100 g of base | ×2, assumed | as eaten -19% | yes |
| Kadai chicken | Tandoor, chicken and fish | 2 recipes: 3.5 g sunflower oil per 100 g of base | ×2, assumed | as eaten -19% | yes |
| Seekh kebab | Tandoor, chicken and fish | 2 recipes: 2.6 g ghee per 100 g of base | ×2, assumed | stated, 515.6 g, assumed | yes |
| Paneer tikka | Tandoor, chicken and fish | 2 recipes: 5.3 g mustard oil per 100 g of base | ×2, assumed | stated, 744.3 g, assumed | yes |
| Amritsari fish | Tandoor, chicken and fish | fried: total fat 17.857142857142858% (one published figure) | ×1.25, assumed (22.321428571428573%) | as eaten -4.4%, assumed | yes |
| Pinni | Sweets | 2 recipes: 32.2 g ghee per 100 g of base | ×1.5, assumed | moisture 3.6% | yes |
| Panjiri | Sweets | 2 recipes: 28.1 g ghee per 100 g of base | ×1.5, assumed | moisture 3.6% |  |
| Phirni | Sweets | none | does not apply | water + 41.96% boil-off | yes |
| Kada prasad | Sweets | 2 recipes: 41.7 g ghee per 100 g of base | published, 256 g | moisture 26%, assumed | yes |
| Meethe chawal | Sweets | 2 recipes: 7.2 g ghee per 100 g of base | ×2, assumed | factor 1, assumed |  |
| Kulfi | Sweets | none | does not apply | water + 53.44% boil-off | yes |
| Lassi | Lassi, pickles and sides | none | does not apply | water + 0% boil-off |  |
| Namkeen lassi | Lassi, pickles and sides | none | does not apply | water + 0% boil-off |  |
| Mango lassi | Lassi, pickles and sides | none | does not apply | water + 0% boil-off |  |
| Gajar gobhi shalgam achar | Lassi, pickles and sides | 2 recipes: 10.4 g mustard oil per 100 g of base | ×2, assumed | factors per vegetable, assumed | yes |
| Sirke wale pyaz | Lassi, pickles and sides | none | does not apply | water + 0% boil-off, assumed | yes |
| Pudina chutney | Lassi, pickles and sides | none | does not apply | water + 0% boil-off | yes |
| Idli | South Indian tiffin | none | does not apply | water + 0% boil-off, assumed | yes |
| Rava idli | South Indian tiffin | 2 recipes: 5 g ghee per 100 g of base | ×2, assumed | water + 0% boil-off |  |
| Plain dosa | South Indian tiffin | 2 recipes: 10.8 g sunflower oil per 100 g of base | published, 101.5 g | moisture 35%, assumed | yes |
| Masala dosa | South Indian tiffin | 2 recipes: 6.2 g sunflower oil per 100 g of base | published, 101.5 g | stated, 1120 g, assumed | yes |
| Mysore masala dosa | South Indian tiffin | 2 recipes: 6.9 g butter per 100 g of base | ×2, assumed | stated, 1307.3 g, assumed | yes |
| Ghee roast dosa | South Indian tiffin | 2 recipes: 16.7 g ghee per 100 g of base | ×2, assumed | moisture 35%, assumed | yes |
| Rava dosa | South Indian tiffin | 2 recipes: 11.4 g sunflower oil per 100 g of base | ×2, assumed | moisture 35%, assumed | yes |
| Neer dosa | South Indian tiffin | 2 recipes: 5.7 g sunflower oil per 100 g of base | ×2, assumed | moisture 51.8%, assumed | yes |
| Onion uttapam | South Indian tiffin | 2 recipes: 3.4 g sunflower oil per 100 g of base | ×2, assumed | moisture 48.4%, assumed | yes |
| Pesarattu | South Indian tiffin | 2 recipes: 8.4 g sunflower oil per 100 g of base | ×2, assumed | moisture 35%, assumed | yes |
| Adai | South Indian tiffin | 2 recipes: 7.2 g sesame oil per 100 g of base | ×2, assumed | moisture 42%, assumed | yes |
| Medu vada | South Indian tiffin | fried: total fat 8.571428571428571% (one published figure) | ×1.25, assumed (10.714285714285714%) | as eaten -21.1%, assumed | yes |
| Masala vada | South Indian tiffin | fried: total fat 17% (one published figure) | ×1.25, assumed (21.25%) | as eaten -11.2%, assumed | yes |
| Mysore bonda | South Indian tiffin | fried: total fat 13.548387096774194% (one published figure) | ×1.25, assumed (16.935483870967744%) | as eaten -10.3%, assumed | yes |
| Rava upma | South Indian tiffin | 2 recipes: 2.8 g sunflower oil per 100 g of base | ×2, assumed | water + 12% boil-off, assumed | yes |
| Ven pongal | South Indian tiffin | 2 recipes: 3.4 g ghee per 100 g of base | ×2, assumed | water + 5% boil-off, assumed | yes |
| Appam | South Indian tiffin | none | does not apply | as eaten -11%, assumed | yes |
| Idiyappam | South Indian tiffin | none | does not apply | water + 0% boil-off, assumed |  |
| Puttu | South Indian tiffin | none | does not apply | water + 0% boil-off | yes |
| Kuzhi paniyaram | South Indian tiffin | 2 recipes: 15.3 g sesame oil per 100 g of base | ×2, assumed | as eaten -11%, assumed | yes |
| Bisi bele bath | South Indian rice | 2 recipes: 1.3 g ghee per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Curd rice | South Indian rice | 2 recipes: 1.2 g sesame oil per 100 g of base | ×2, assumed | water + 2.85% boil-off, assumed | yes |
| Lemon rice | South Indian rice | 2 recipes: 4.4 g sesame oil per 100 g of base | ×2, assumed | factors per vegetable, assumed |  |
| Puliyogare | South Indian rice | 2 recipes: 5.9 g sesame oil per 100 g of base | ×2, assumed | factors per vegetable, assumed | yes |
| Coconut rice | South Indian rice | 2 recipes: 4 g coconut oil per 100 g of base | ×2, assumed | factors per vegetable, assumed |  |
| Tomato rice | South Indian rice | 2 recipes: 3 g sunflower oil per 100 g of base | ×2, assumed | factors per vegetable |  |
| Vangi bath | South Indian rice | 2 recipes: 3.3 g sunflower oil per 100 g of base | ×2, assumed | factors per vegetable, assumed | yes |
| Sambar | Sambar, rasam and sides | 2 recipes: 0.7 g ghee per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Tomato rasam | Sambar, rasam and sides | 2 recipes: 2.3 g sunflower oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Mor kuzhambu | Sambar, rasam and sides | 2 recipes: 1.5 g sesame oil per 100 g of base | ×2, assumed | water + 5% boil-off, assumed | yes |
| Vatha kuzhambu | Sambar, rasam and sides | 2 recipes: 6.4 g sesame oil per 100 g of base | ×2, assumed | as eaten -20% | yes |
| Kootu | Sambar, rasam and sides | 2 recipes: 1.1 g coconut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Kadala curry | Sambar, rasam and sides | 2 recipes: 1.9 g coconut oil per 100 g of base | ×2, assumed | as eaten -10%, assumed | yes |
| Coconut chutney | Sambar, rasam and sides | 2 recipes: 5.5 g sunflower oil per 100 g of base | ×2, assumed | water + 0% boil-off | yes |
| Tomato chutney | Sambar, rasam and sides | 2 recipes: 7.4 g sunflower oil per 100 g of base | ×2, assumed | factors per vegetable, assumed |  |
| Peanut chutney | Sambar, rasam and sides | 2 recipes: 6.4 g sunflower oil per 100 g of base | ×2, assumed | water + 0% boil-off, assumed |  |
| Idli podi | Sambar, rasam and sides | none | does not apply | factors per vegetable | yes |
| Avial | Sambar, rasam and sides | 2 recipes: 1.5 g coconut oil per 100 g of base | ×2, assumed | as eaten -21% | yes |
| Beans poriyal | Sambar, rasam and sides | 2 recipes: 4.7 g sunflower oil per 100 g of base | ×2, assumed | factor 0.93, assumed |  |
| Cabbage thoran | Sambar, rasam and sides | 2 recipes: 5.4 g coconut oil per 100 g of base | ×2, assumed | factors per vegetable, assumed | yes |
| Kerala vegetable stew | Sambar, rasam and sides | 2 recipes: 1.9 g coconut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Malabar parotta | Breads | 2 recipes: 9.3 g sunflower oil per 100 g of base | ×2, assumed | moisture 33.5% | yes |
| Luchi | Bengali | fried: total fat 20% (one published figure) | ×1.25, assumed (25%) | as eaten -17.7%, assumed | yes |
| Pav | Breads | none | does not apply | stated, 100 g | yes |
| Thalipeeth | Breads | 2 recipes: 15.9 g groundnut oil per 100 g of base | ×2, assumed | moisture 33.5% | yes |
| Maharashtrian puran poli | Breads | 2 recipes: 4.6 g ghee per 100 g of base | ×2, assumed | moisture 33.5%, assumed | yes |
| Kanda poha | Maharashtrian | 2 recipes: 3.3 g sunflower oil per 100 g of base | ×2, assumed | water + 5% boil-off, assumed | yes |
| Pav bhaji | Plates | as in its parts | as in its parts | stated, 396 g | yes |
| Misal | Maharashtrian | 2 recipes: 2.6 g sunflower oil per 100 g of base | ×2, assumed | stated, 1851.6 g, assumed | yes |
| Amti | Maharashtrian | 2 recipes: 2.5 g sunflower oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Pithla | Maharashtrian | 2 recipes: 2.9 g sunflower oil per 100 g of base | ×2, assumed | water + 12% boil-off | yes |
| Bharli vangi | Maharashtrian | 2 recipes: 5.6 g groundnut oil per 100 g of base | ×2, assumed | as eaten -21% | yes |
| Masale bhaat | Maharashtrian | 2 recipes: 2.8 g sunflower oil per 100 g of base | ×2, assumed | factors per vegetable | yes |
| Kothimbir vadi | Maharashtrian | 2 recipes: 11 g sunflower oil per 100 g of base | ×2, assumed | as eaten -11%, assumed | yes |
| Ukadiche modak | Maharashtrian | none | does not apply | water + 0% boil-off, assumed | yes |
| Kolhapuri chicken | Maharashtrian | 2 recipes: 4 g sunflower oil per 100 g of base | ×2, assumed | as eaten -19% | yes |
| Aloo posto | Bengali | 2 recipes: 10.8 g mustard oil per 100 g of base | ×2, assumed | factors per vegetable | yes |
| Shukto | Bengali | 2 recipes: 4.1 g mustard oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Begun bhaja | Bengali | 2 recipes: 30.1 g mustard oil per 100 g of base | ×2, assumed | as eaten -25% | yes |
| Cholar dal | Bengali | 2 recipes: 2 g ghee per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Bhoger khichuri | Bengali | 2 recipes: 1.4 g mustard oil per 100 g of base | ×2, assumed | water + 5% boil-off, assumed | yes |
| Machher jhol | Bengali | 2 recipes: 4.1 g mustard oil per 100 g of base | ×2, assumed | as eaten -17% | yes |
| Shorshe maach | Bengali | 2 recipes: 9.4 g mustard oil per 100 g of base | ×2, assumed | water + 0% boil-off, assumed | yes |
| Chingri malaikari | Bengali | 2 recipes: 4 g sunflower oil per 100 g of base | ×2, assumed | as eaten -17% | yes |
| Kosha mangsho | Bengali | 2 recipes: 5.6 g mustard oil per 100 g of base | ×2, assumed | as eaten -31%, assumed | yes |
| Chicken biryani | Biryani and pulao | 2 recipes: 2.1 g ghee per 100 g of base | ×2, assumed | factors per vegetable, assumed | yes |
| Mutton biryani | Biryani and pulao | 2 recipes: 4.2 g sunflower oil per 100 g of base | ×2, assumed | factors per vegetable, assumed | yes |
| Veg biryani | Biryani and pulao | 2 recipes: 2.2 g sunflower oil per 100 g of base | ×2, assumed | factors per vegetable, assumed |  |
| Egg biryani | Biryani and pulao | 2 recipes: 2.5 g ghee per 100 g of base | ×2, assumed | factors per vegetable, assumed |  |
| Kashmiri pulao | Biryani and pulao | 2 recipes: 4.5 g ghee per 100 g of base | ×2, assumed | factors per vegetable, assumed |  |
| Chicken korma | Curries from across India | 2 recipes: 5.3 g ghee per 100 g of base | ×2, assumed | as eaten -19% | yes |
| Mutton korma | Curries from across India | 2 recipes: 6.3 g ghee per 100 g of base | ×2, assumed | as eaten -22% | yes |
| Rogan josh | Curries from across India | 2 recipes: 6.2 g mustard oil per 100 g of base | ×2, assumed | as eaten -22% | yes |
| Nihari | Curries from across India | 2 recipes: 4.3 g mustard oil per 100 g of base | ×2, assumed | moisture 79.2%, assumed | yes |
| Haleem | Curries from across India | 2 recipes: 1.9 g ghee per 100 g of base | ×2, assumed | as eaten -18.4%, assumed | yes |
| Shami kebab | Curries from across India | 2 recipes: 4.3 g ghee per 100 g of base | ×2, assumed | as eaten -29.1%, assumed | yes |
| Chicken chettinad | Curries from across India | 2 recipes: 4.4 g sesame oil per 100 g of base | ×2, assumed | as eaten -19% | yes |
| Chicken 65 | Curries from across India | fried: total fat 4.8% (one published figure) | ×1.25, assumed (6%) | as eaten -13.6%, assumed | yes |
| Kerala fish curry | Curries from across India | 2 recipes: 4.4 g coconut oil per 100 g of base | ×2, assumed | as eaten -17% | yes |
| Goan fish curry | Curries from across India | 2 recipes: 2.4 g coconut oil per 100 g of base | ×2, assumed | as eaten -17% | yes |
| Fish fry | Curries from across India | 2 recipes: 20.9 g coconut oil per 100 g of base | ×2, assumed | stated, 443.4 g, assumed | yes |
| Egg roast | Curries from across India | 2 recipes: 7.5 g coconut oil per 100 g of base | ×2, assumed | factors per vegetable, assumed |  |
| Chicken vindaloo | Curries from across India | 2 recipes: 5.1 g coconut oil per 100 g of base | ×2, assumed | as eaten -19% | yes |
| Chicken xacuti | Curries from across India | 2 recipes: 3.8 g coconut oil per 100 g of base | ×2, assumed | as eaten -19%, assumed | yes |
| Chicken jalfrezi | Curries from across India | 2 recipes: 5.6 g sunflower oil per 100 g of base | ×2, assumed | as eaten -19% | yes |
| Chicken madras | Curries from across India | 2 recipes: 2.5 g ghee per 100 g of base | ×2, assumed | as eaten -19% | yes |
| Dhansak | Curries from across India | 2 recipes: 2.6 g sunflower oil per 100 g of base | ×2, assumed | as eaten -19%, assumed | yes |
| Mirchi ka salan | Curries from across India | 2 recipes: 9.1 g sunflower oil per 100 g of base | ×2, assumed | as eaten -21%, assumed | yes |
| Bagara baingan | Curries from across India | 2 recipes: 7.2 g sunflower oil per 100 g of base | ×2, assumed | as eaten -21%, assumed | yes |
| Sindhi kadhi | Curries from across India | 2 recipes: 3.3 g sunflower oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Veg hakka noodles | Indo-Chinese | 2 recipes: 4.6 g sunflower oil per 100 g of base | ×2, assumed | factors per vegetable | yes |
| Chicken hakka noodles | Indo-Chinese | 2 recipes: 4.3 g sunflower oil per 100 g of base | ×2, assumed | factors per vegetable | yes |
| Veg fried rice | Indo-Chinese | 2 recipes: 4.6 g sunflower oil per 100 g of base | ×2, assumed | factors per vegetable, assumed |  |
| Chicken fried rice | Indo-Chinese | 2 recipes: 6.5 g sunflower oil per 100 g of base | ×2, assumed | factors per vegetable, assumed | yes |
| Schezwan fried rice | Indo-Chinese | 2 recipes: 3.8 g sunflower oil per 100 g of base | ×2, assumed | factors per vegetable, assumed | yes |
| Chilli paneer | Indo-Chinese | 2 recipes: 7.7 g sunflower oil per 100 g of base | ×2, assumed | water + 18% boil-off, assumed | yes |
| Chilli chicken | Indo-Chinese | 2 recipes: 5.4 g sunflower oil per 100 g of base | ×2, assumed | as eaten -24%, assumed | yes |
| Veg manchurian | Indo-Chinese | fried: total fat 6.086956521739131% (one published figure) | ×1.25, assumed (7.608695652173914%) | as eaten -9.2%, assumed | yes |
| Gobi manchurian | Indo-Chinese | 2 recipes: 6.4 g sunflower oil per 100 g of base | ×2, assumed | stated, 925.8 g, assumed | yes |
| Veg spring rolls | Indo-Chinese | fried: total fat 11.4% (one published figure) | ×1.25, assumed (14.25%) | as eaten -13.6%, assumed | yes |
| Honey chilli potato | Indo-Chinese | fried: total fat 5.185185185185185% (one published figure) | ×1.25, assumed (6.481481481481481%) | as eaten -28%, assumed | yes |
| Veg momos | Indo-Chinese | none | does not apply | stated, 432.9 g, assumed |  |
| Chicken momos | Indo-Chinese | none | does not apply | water + 0% boil-off, assumed |  |
| Hot and sour soup | Indo-Chinese | 2 recipes: 1.5 g sunflower oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed |  |
| Manchow soup | Indo-Chinese | 2 recipes: 1.8 g sunflower oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Sweet corn soup | Indo-Chinese | 2 recipes: 0.9 g sunflower oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed |  |
| Thukpa | Indo-Chinese | 2 recipes: 2.1 g sunflower oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed |  |
| Pani puri | Street food and chaat | none | does not apply | water + 0% boil-off | yes |
| Bhel puri | Street food and chaat | none | does not apply | water + 0% boil-off | yes |
| Sev puri | Street food and chaat | none | does not apply | water + 0% boil-off, assumed | yes |
| Dahi puri | Street food and chaat | none | does not apply | water + 0% boil-off | yes |
| Jhalmuri | Street food and chaat | 2 recipes: 2.7 g mustard oil per 100 g of base | ×2, assumed | water + 0% boil-off | yes |
| Samosa chaat | Street food and chaat | none | does not apply | factor 1 | yes |
| Aloo chaat | Street food and chaat | 2 recipes: 9.1 g sunflower oil per 100 g of base | ×2, assumed | stated, 372.2 g | yes |
| Raj kachori | Street food and chaat | fried: total fat 4.137931034482759% (one published figure) | ×1.25, assumed (5.172413793103448%) | as eaten +2.3%, assumed | yes |
| Chicken kathi roll | Street food and chaat | 2 recipes: 2.9 g sunflower oil per 100 g of base | ×2, assumed | stated, 885.2 g, assumed | yes |
| Paneer kathi roll | Street food and chaat | 2 recipes: 2.7 g mustard oil per 100 g of base | ×2, assumed | stated, 911.8 g, assumed | yes |
| Bombay sandwich | Street food and chaat | 2 recipes: 4.3 g butter per 100 g of base | ×2, assumed | as eaten -18% | yes |
| Dal pakwan | Street food and chaat | fried: total fat 5.565217391304348% (one published figure) | ×1.25, assumed (6.956521739130435%) | as eaten -17.9%, assumed | yes |
| Gulab jamun | Mithai and sweets | fried: total fat 12.36% (one published figure) | ×1.25, assumed (15.45%) | as eaten -28.6%, assumed | yes |
| Rasgulla | Mithai and sweets | none | does not apply | moisture 45.31% | yes |
| Rasmalai | Mithai and sweets | none | does not apply | water + 38.24% boil-off | yes |
| Sandesh | Mithai and sweets | none | does not apply | moisture 27%, assumed | yes |
| Cham cham | Mithai and sweets | none | does not apply | water + 0% boil-off, assumed | yes |
| Mishti doi | Mithai and sweets | none | does not apply | water + 46.5% boil-off, assumed | yes |
| Kaju katli | Mithai and sweets | 2 recipes: 3.2 g ghee per 100 g of base | ×1.5, assumed | moisture 14.1%, assumed | yes |
| Milk barfi | Mithai and sweets | none | does not apply | moisture 15% | yes |
| Kalakand | Mithai and sweets | none | does not apply | water + 27.44% boil-off | yes |
| Milk cake | Mithai and sweets | 2 recipes: 6.1 g ghee per 100 g of base | ×1.5, assumed | moisture 15%, assumed | yes |
| Mysore pak | Mithai and sweets | 2 recipes: 62 g ghee per 100 g of base | ×1.5, assumed | moisture 3.67%, assumed | yes |
| Soan papdi | Mithai and sweets | 2 recipes: 22.5 g ghee per 100 g of base | ×1.5, assumed | moisture 3.67%, assumed | yes |
| Motichoor ladoo | Mithai and sweets | fried: total fat 20.16% (published figures) | highest figure, 26.47% | moisture 19.6%, assumed | yes |
| Coconut ladoo | Mithai and sweets | 2 recipes: 2.2 g ghee per 100 g of base | ×1.5, assumed | as eaten -5.6%, assumed | yes |
| Rava ladoo | Mithai and sweets | 2 recipes: 18.5 g ghee per 100 g of base | ×1.5, assumed | moisture 3.6% |  |
| Balushahi | Mithai and sweets | fried: total fat 21.41% (one published figure) | ×1.25, assumed (26.7625%) | as eaten -16.2%, assumed | yes |
| Ghevar | Mithai and sweets | fried: total fat 43.5% (published figures) | highest figure, 51.4% | moisture 9.8%, assumed | yes |
| Petha | Mithai and sweets | none | does not apply | as eaten -51.3%, assumed | yes |
| Double ka meetha | Mithai and sweets | 2 recipes: 7.9 g ghee per 100 g of base | ×1.5, assumed | as eaten -29.8%, assumed | yes |
| Shahi tukda | Mithai and sweets | 2 recipes: 4.4 g ghee per 100 g of base | ×2, assumed | as eaten -47%, assumed | yes |
| Qubani ka meetha | Mithai and sweets | none | does not apply | as eaten -19.4%, assumed | yes |
| Payasam | Mithai and sweets | none | does not apply | as eaten -21.7%, assumed | yes |
| Sakkarai pongal | Mithai and sweets | 2 recipes: 3.8 g ghee per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Filter coffee | Drinks | none | does not apply | as eaten -0.2%, assumed | yes |
| Rose milk | Drinks | none | does not apply | as eaten 0%, assumed | yes |
| Falooda | Drinks | none | does not apply | as eaten 0%, assumed | yes |
| Sol kadhi | Drinks | none | does not apply | as eaten 0%, assumed | yes |
| Kokum sharbat | Drinks | none | does not apply | as eaten 0%, assumed | yes |
| Kahwa | Drinks | none | does not apply | as eaten 0%, assumed | yes |
| Jigarthanda | Drinks | none | does not apply | as eaten -1.9%, assumed | yes |
| Rasiya muthiya | Shaak with rasa | 2 recipes: 4 g groundnut oil per 100 g of base | ×2, assumed | water + 12% boil-off, assumed | yes |
| Vagharelo rotlo | Breakfast and street snacks | 2 recipes: 3.6 g groundnut oil per 100 g of base | ×2, assumed | water + 14% boil-off, assumed | yes |
| Sukha bhel | Breakfast and street snacks | none | does not apply | water + 0% boil-off | yes |
| Bhungla bateta | Breakfast and street snacks | 2 recipes: 8.2 g groundnut oil per 100 g of base | ×2, assumed | water + 12% boil-off, assumed | yes |
| Rajgira na ladoo | Farali | none | does not apply | moisture 4%, assumed | yes |
| Rajgira no sheero | Farali | 2 recipes: 19.7 g ghee per 100 g of base | ×1.4, assumed | moisture 36%, assumed |  |
| Shakkariya no sheero | Farali | 2 recipes: 13.1 g ghee per 100 g of base | ×1.5, assumed | moisture 46%, assumed |  |
| Nylon sev | Nasto | fried: total fat 40.4% (published figures) | highest figure, 44% | moisture 3%, assumed |  |
| Aloo bhujia | Nasto | fried: total fat 39.6% (published figures) | highest figure, 44% | moisture 3%, assumed |  |
| Bikaneri bhujia | Nasto | fried: total fat 39.6% (published figures) | highest figure, 45% | moisture 3%, assumed | yes |
| Mixture | Nasto | fried: total fat 36.2% (published figures) | highest figure, 42.9% | moisture 3%, assumed | yes |
| Bombay mix | Nasto | fried: total fat 31% (published figures) | highest figure, 35.7% | moisture 4%, assumed | yes |
| Masala peanuts | Nasto | fried: total fat 40.5% (published figures) | highest figure, 42.9% | moisture 3%, assumed | yes |
| Khari sing | Nasto | none | does not apply | moisture 2%, assumed |  |
| Roasted chana | Nasto | none | does not apply | moisture 5%, assumed | yes |
| Chana jor garam | Nasto | fried: total fat 22.9% (published figures) | highest figure, 27% | moisture 4%, assumed |  |
| Chana dal namkeen | Nasto | fried: total fat 20% (published figures) | highest figure, 24.7% | moisture 3%, assumed | yes |
| Moong dal namkeen | Nasto | fried: total fat 20% (published figures) | highest figure, 25% | moisture 3%, assumed |  |
| Masala makhana | Nasto | 2 recipes: 17.1 g ghee per 100 g of base | ×2, assumed | moisture 4%, assumed |  |
| Tikha gathiya | Nasto | fried: total fat 41% (published figures) | highest figure, 47% | moisture 3%, assumed | yes |
| Papdi gathiya | Nasto | fried: total fat 34.5% (published figures) | highest figure, 40% | moisture 3%, assumed | yes |
| Ratlami sev | Nasto | fried: total fat 41% (published figures) | highest figure, 43.3% | moisture 3%, assumed |  |
| Fulvadi | Nasto | fried: total fat 37.2% (one published figure) | ×1.25, assumed (46.5%) | moisture 3%, assumed | yes |
| Lilo chevdo | Nasto | fried: total fat 25% (one published figure) | ×1.25, assumed (31.3%) | moisture 25%, assumed | yes |
| Nankhatai | Sweets | none | does not apply | moisture 3.6% | yes |
| Tal na ladoo | Sweets | 2 recipes: 4.5 g ghee per 100 g of base | ×1.5, assumed | moisture 4%, assumed |  |
| Tal ni chikki | Sweets | 2 recipes: 3.7 g ghee per 100 g of base | ×1.5, assumed | moisture 3%, assumed |  |
| Shing na ladoo | Sweets | 2 recipes: 2.6 g ghee per 100 g of base | ×1.5, assumed | moisture 4%, assumed |  |
| Gundar pak | Sweets | 2 recipes: 30.2 g ghee per 100 g of base | ×1.25, assumed | moisture 8%, assumed |  |
| Gond na ladoo | Sweets | 2 recipes: 24.6 g ghee per 100 g of base | ×1.25, assumed | moisture 5%, assumed | yes |
| Methi na ladoo | Sweets | 1 recipe: 39.3 g ghee per 100 g of base | ×1.15, assumed | moisture 6%, assumed | yes |
| Khajur pak | Sweets | 2 recipes: 2.1 g ghee per 100 g of base | ×1.5, assumed | moisture 14%, assumed |  |
| Dry fruit ladoo | Sweets | 2 recipes: 1.1 g ghee per 100 g of base | ×2, assumed | moisture 13%, assumed |  |
| Thabdi penda | Sweets | none | does not apply | moisture 14%, assumed | yes |
| Gol ni rotli | Breads | 1 recipe: 5.3 g ghee per 100 g of base | ×1.6, assumed | moisture 22%, assumed | yes |
| Ghee rotli | Plates | as in its parts | as in its parts | stated, 28 g | yes |
| Dal bhaat | Plates | as in its parts | as in its parts | stated, 363 g | yes |
| Kadhi bhaat | Plates | as in its parts | as in its parts | stated, 363 g | yes |
| Khichdi kadhi | Plates | as in its parts | as in its parts | stated, 455 g | yes |
| Rotli shaak | Plates | as in its parts | as in its parts | stated, 231.4 g | yes |
| Dal bhaat rotli shaak | Plates | as in its parts | as in its parts | stated, 535.4 g | yes |
| Puri shaak | Plates | as in its parts | as in its parts | stated, 287.8 g | yes |
| Shrikhand puri | Plates | as in its parts | as in its parts | stated, 230.8 g | yes |
| Ras puri | Plates | as in its parts | as in its parts | stated, 294.8 g | yes |
| Undhiyu puri | Plates | as in its parts | as in its parts | stated, 257.8 g | yes |
| Olo rotlo | Plates | as in its parts | as in its parts | stated, 306 g | yes |
| Fafda jalebi | Plates | as in its parts | as in its parts | stated, 120 g | yes |
| Gujarati thali | Plates | as in its parts | as in its parts | stated, 996.4 g | yes |
| Methi paratha | Breads | 2 recipes: 7.1 g ghee per 100 g of base | ×2, assumed | moisture 32%, assumed | yes |
| Palak paratha | Breads | 2 recipes: 8.6 g ghee per 100 g of base | ×2, assumed | moisture 36%, assumed | yes |
| Dal paratha | Breads | 2 recipes: 6.3 g ghee per 100 g of base | ×2, assumed | moisture 36%, assumed | yes |
| Ajwain paratha | Breads | 2 recipes: 10.8 g ghee per 100 g of base | ×2, assumed | moisture 30%, assumed | yes |
| Cheese paratha | Breads | 2 recipes: 6.6 g ghee per 100 g of base | ×2, assumed | moisture 34%, assumed | yes |
| Mix veg paratha | Breads | 2 recipes: 10.3 g ghee per 100 g of base | ×2, assumed | moisture 41%, assumed | yes |
| Matar paratha | Breads | 2 recipes: 8.6 g ghee per 100 g of base | ×2, assumed | moisture 38%, assumed | yes |
| Egg paratha | Breads | 1 recipe: 4.2 g sunflower oil per 100 g of base | ×1.8, assumed | moisture 58%, assumed | yes |
| Mughlai paratha | Breads | fried: oil absorbed 9% (published figures) | highest figure, 14.5% | moisture 38%, assumed | yes |
| Palak puri | Breads | fried: oil absorbed 8% (published figures) | highest figure, 14.5% | moisture 29% |  |
| Masala puri | Breads | fried: oil absorbed 8% (published figures) | highest figure, 14.5% | moisture 27% |  |
| Kuttu ki puri | Breads | fried: oil absorbed 8% (published figures) | highest figure, 14.5% | moisture 32%, assumed |  |
| Pyaz kachori | Breakfast, chaat and snacks | fried: total fat 25.4% (published figures) | highest figure, 30% | moisture 28%, assumed | yes |
| Matar kachori | Breakfast, chaat and snacks | fried: total fat 25.4% (published figures) | highest figure, 30% | moisture 28%, assumed | yes |
| Aloo kachori | Breakfast, chaat and snacks | fried: total fat 25.43% (published figures) | highest figure, 29.62% | moisture 30%, assumed | yes |
| Ram ladoo | Breakfast, chaat and snacks | fried: total fat 20.7% (published figures) | highest figure, 27.33% | moisture 42%, assumed | yes |
| Lachha tokri chaat | Breakfast, chaat and snacks | 1 recipe: 6.7 g sunflower oil per 100 g of base | ×1.6, assumed | water + 18% boil-off, assumed | yes |
| Dal chawal | Plates | as in its parts | as in its parts | stated, 363 g | yes |
| Kadhi chawal | Plates | as in its parts | as in its parts | stated, 363 g | yes |
| Dal roti | Plates | as in its parts | as in its parts | stated, 282.4 g | yes |
| Puri bhaji | Plates | as in its parts | as in its parts | stated, 252.8 g | yes |
| Bedmi aloo | Plates | as in its parts | as in its parts | stated, 329.2 g | yes |
| Kachori sabzi | Plates | as in its parts | as in its parts | stated, 250 g | yes |
| Dal baati churma | Plates | as in its parts | as in its parts | stated, 375 g | yes |
| Dal baati | Plates | as in its parts | as in its parts | stated, 315 g | yes |
| Litti chokha | Plates | as in its parts | as in its parts | stated, 361.2 g | yes |
| Poha jalebi | Plates | as in its parts | as in its parts | stated, 234.4 g | yes |
| Rabri jalebi | Plates | as in its parts | as in its parts | stated, 160 g | yes |
| Cheese naan | Breads | none | does not apply | moisture 34%, assumed | yes |
| Onion kulcha | Breads | none | does not apply | moisture 34%, assumed |  |
| Paneer kulcha | Breads | 2 recipes: 3.7 g butter per 100 g of base | ×2, assumed | stated, 134.8 g, assumed | yes |
| Keema naan | Breads | 2 recipes: 3.8 g butter per 100 g of base | ×2, assumed | stated, 131.6 g, assumed | yes |
| Paneer lababdar | Paneer and sabzi | 2 recipes: 3.9 g sunflower oil per 100 g of base | ×2, assumed | water + 15% boil-off, assumed |  |
| Paneer do pyaza | Paneer and sabzi | 2 recipes: 4.1 g sunflower oil per 100 g of base | ×1.8, assumed | water + 22% boil-off, assumed |  |
| Paneer pasanda | Paneer and sabzi | 2 recipes: 4.4 g sunflower oil per 100 g of base | ×1.8, assumed | water + 15% boil-off, assumed | yes |
| Paneer handi | Paneer and sabzi | 2 recipes: 5.8 g ghee per 100 g of base | ×2, assumed | water + 15% boil-off, assumed |  |
| Kaju masala | Paneer and sabzi | 2 recipes: 6.1 g sunflower oil per 100 g of base | ×1.7, assumed | water + 18% boil-off, assumed |  |
| Veg kolhapuri | Paneer and sabzi | 2 recipes: 2.6 g sunflower oil per 100 g of base | ×2, assumed | water + 18% boil-off, assumed |  |
| Veg kofta | Paneer and sabzi | 2 recipes: 5.3 g sunflower oil per 100 g of base | ×1.7, assumed | water + 18% boil-off, assumed | yes |
| Mushroom masala | Paneer and sabzi | 2 recipes: 5.7 g sunflower oil per 100 g of base | ×2, assumed | water + 22% boil-off, assumed |  |
| Corn palak | Paneer and sabzi | 2 recipes: 8 g sunflower oil per 100 g of base | ×1.7, assumed | water + 18% boil-off, assumed |  |
| Corn masala | Paneer and sabzi | 2 recipes: 6.9 g sunflower oil per 100 g of base | ×2, assumed | water + 18% boil-off, assumed | yes |
| Veg makhanwala | Paneer and sabzi | 2 recipes: 5.2 g butter per 100 g of base | ×1.7, assumed | water + 18% boil-off, assumed |  |
| Veg jalfrezi | Paneer and sabzi | 2 recipes: 4.3 g sunflower oil per 100 g of base | ×2, assumed | water + 20% boil-off, assumed |  |
| Soya chaap masala | Paneer and sabzi | 2 recipes: 6 g sunflower oil per 100 g of base | ×1.6, assumed | water + 12% boil-off, assumed | yes |
| Soya keema | Paneer and sabzi | 2 recipes: 3.8 g sunflower oil per 100 g of base | ×2, assumed | water + 15% boil-off, assumed |  |
| Aloo beans | Paneer and sabzi | 2 recipes: 5.1 g mustard oil per 100 g of base | ×2, assumed | water + 15% boil-off, assumed |  |
| Tandoori soya chaap | Tandoor, chicken and fish | 1 recipe: 5.1 g sunflower oil per 100 g of base | ×2, assumed | water + 14% boil-off, assumed | yes |
| Chicken handi | Tandoor, chicken and fish | 1 recipe: 2.6 g sunflower oil per 100 g of base | ×2, assumed | water + 25% boil-off, assumed | yes |
| Methi chicken | Tandoor, chicken and fish | 2 recipes: 5 g sunflower oil per 100 g of base | ×1.8, assumed | water + 22% boil-off, assumed | yes |
| Saag chicken | Tandoor, chicken and fish | 2 recipes: 3.5 g sunflower oil per 100 g of base | ×2, assumed | water + 22% boil-off, assumed |  |
| Chicken malai tikka | Tandoor, chicken and fish | 2 recipes: 2.6 g sunflower oil per 100 g of base | ×1.8, assumed | water + 26% boil-off, assumed |  |
| Chicken seekh kebab | Tandoor, chicken and fish | 2 recipes: 2.9 g sunflower oil per 100 g of base | ×1.8, assumed | water + 24% boil-off, assumed |  |
| Fish tikka | Tandoor, chicken and fish | 2 recipes: 3.6 g sunflower oil per 100 g of base | ×1.8, assumed | water + 20% boil-off, assumed | yes |
| Tandoori prawns | Tandoor, chicken and fish | 2 recipes: 4.6 g sunflower oil per 100 g of base | ×1.8, assumed | water + 24% boil-off, assumed |  |
| Dhaba chicken | Tandoor, chicken and fish | 2 recipes: 6.9 g mustard oil per 100 g of base | ×1.7, assumed | water + 20% boil-off, assumed |  |
| Chicken bhuna | Tandoor, chicken and fish | 2 recipes: 4.9 g sunflower oil per 100 g of base | ×1.8, assumed | water + 28% boil-off, assumed |  |
| Chicken do pyaza | Tandoor, chicken and fish | 2 recipes: 5.3 g sunflower oil per 100 g of base | ×1.8, assumed | water + 25% boil-off, assumed | yes |
| Achari chicken | Tandoor, chicken and fish | 2 recipes: 4.4 g mustard oil per 100 g of base | ×1.8, assumed | water + 22% boil-off, assumed |  |
| Chana palak | Dal, chole and rajma | 2 recipes: 3 g sunflower oil per 100 g of base | ×2, assumed | water + 14% boil-off, assumed |  |
| Dal palak | Dal, chole and rajma | 2 recipes: 2.3 g ghee per 100 g of base | ×2, assumed | water + 12% boil-off, assumed |  |
| Methi dal | Dal, chole and rajma | 2 recipes: 2.5 g ghee per 100 g of base | ×2, assumed | water + 12% boil-off, assumed |  |
| Butter naan | Plates | as in its parts | as in its parts | stated, 97.6 g | yes |
| Butter roti | Plates | as in its parts | as in its parts | stated, 58.7 g | yes |
| Chole bhature | Plates | as in its parts | as in its parts | stated, 359.6 g | yes |
| Chole kulche | Plates | as in its parts | as in its parts | stated, 312 g | yes |
| Chole chawal | Plates | as in its parts | as in its parts | stated, 370 g | yes |
| Rajma chawal | Plates | as in its parts | as in its parts | stated, 370 g | yes |
| Makki di roti sarson da saag | Plates | as in its parts | as in its parts | stated, 358.4 g | yes |
| Samosa chole | Plates | as in its parts | as in its parts | stated, 311.8 g | yes |
| Punjabi thali | Plates | as in its parts | as in its parts | stated, 745.9 g | yes |
| Rumali roti | Breads | none | does not apply | moisture 32%, assumed |  |
| Koki | Breads | 2 recipes: 11.1 g sunflower oil per 100 g of base | ×1.7, assumed | moisture 26%, assumed | yes |
| Sheermal | Breads | none | does not apply | moisture 24%, assumed |  |
| Pathiri | Breads | 1 recipe: 1.9 g coconut oil per 100 g of base | ×2, assumed | moisture 45%, assumed | yes |
| Ragi mudde | Breads | none | does not apply | moisture 70%, assumed | yes |
| Ragi roti | Breads | 2 recipes: 4.9 g ghee per 100 g of base | ×2, assumed | moisture 38%, assumed | yes |
| Akki roti | Breads | 2 recipes: 5 g sunflower oil per 100 g of base | ×2, assumed | moisture 42%, assumed | yes |
| Schezwan noodles | Indo-Chinese | 2 recipes: 2.8 g sunflower oil per 100 g of base | ×2, assumed | water + 8% boil-off, assumed |  |
| Chilli garlic noodles | Indo-Chinese | 2 recipes: 3.5 g sunflower oil per 100 g of base | ×2, assumed | water + 8% boil-off, assumed | yes |
| Triple schezwan rice | Indo-Chinese | 1 recipe: 4.5 g sunflower oil per 100 g of base | ×1.7, assumed | water + 10% boil-off | yes |
| Paneer Manchurian | Indo-Chinese | 2 recipes: 8.3 g sunflower oil per 100 g of base | ×1.7, assumed | water + 15% boil-off, assumed | yes |
| Chicken Manchurian | Indo-Chinese | 1 recipe: 7.6 g sunflower oil per 100 g of base | ×1.6, assumed | water + 20% boil-off, assumed | yes |
| American chopsuey | Indo-Chinese | fried: oil absorbed 8% (published figures) | highest figure, 12% | water + 18% boil-off, assumed | yes |
| Chilli mushroom | Indo-Chinese | 2 recipes: 7.9 g sunflower oil per 100 g of base | ×1.7, assumed | water + 22% boil-off, assumed | yes |
| Chilli baby corn | Indo-Chinese | 2 recipes: 10.5 g sunflower oil per 100 g of base | ×1.7, assumed | water + 20% boil-off, assumed | yes |
| Crispy corn | Indo-Chinese | fried: total fat 17% (published figures) | highest figure, 23% | moisture 42%, assumed | yes |
| Chinese bhel | Indo-Chinese | fried: total fat 17% (published figures) | highest figure, 23% | moisture 47%, assumed | yes |
| Paneer 65 | Indo-Chinese | fried: total fat 24% (published figures) | highest figure, 28% | moisture 41%, assumed | yes |
| Gobi 65 | Indo-Chinese | fried: total fat 16% (published figures) | highest figure, 22% | moisture 55%, assumed | yes |
| Schezwan chutney | Indo-Chinese | 2 recipes: 42.5 g sesame oil per 100 g of base | ×1.5, assumed | water + 20% boil-off, assumed | yes |
| Chicken lollipop | Indo-Chinese | fried: total fat 20% (published figures) | highest figure, 26% | moisture 48%, assumed | yes |
| Fried momos | Indo-Chinese | fried: total fat 17.47% (published figures) | highest figure, 25.43% | moisture 34%, assumed | yes |
| Tandoori momos | Indo-Chinese | 2 recipes: 5.2 g sunflower oil per 100 g of base | ×2, assumed | water + 16% boil-off, assumed | yes |
| Paneer pulao | Biryani and pulao | 2 recipes: 4.7 g ghee per 100 g of base | ×1.7, assumed | moisture 57%, assumed | yes |
| Chicken pulao | Biryani and pulao | 2 recipes: 5.4 g ghee per 100 g of base | ×1.7, assumed | moisture 63%, assumed |  |
| Mutton pulao | Biryani and pulao | 1 recipe: 3.4 g sunflower oil per 100 g of base | ×1.7, assumed | moisture 62%, assumed | yes |
| Pudina rice | Biryani and pulao | 2 recipes: 3.1 g sunflower oil per 100 g of base | ×1.8, assumed | moisture 62%, assumed |  |
| Corn pulao | Biryani and pulao | 2 recipes: 4.1 g sunflower oil per 100 g of base | ×1.8, assumed | moisture 63%, assumed | yes |
| Methi pulao | Biryani and pulao | 2 recipes: 6 g sunflower oil per 100 g of base | ×1.7, assumed | moisture 64%, assumed |  |
| Palak rice | Biryani and pulao | 2 recipes: 2.6 g sunflower oil per 100 g of base | ×1.8, assumed | moisture 67%, assumed | yes |
| Palak khichdi | Biryani and pulao | 2 recipes: 2.2 g ghee per 100 g of base | ×1.8, assumed | water + 18% boil-off, assumed |  |
| Bajra khichdi | Biryani and pulao | 2 recipes: 1.9 g sunflower oil per 100 g of base | ×2, assumed | water + 16% boil-off, assumed | yes |
| Mushroom biryani | Biryani and pulao | 2 recipes: 5.6 g sunflower oil per 100 g of base | ×1.7, assumed | moisture 66%, assumed |  |
| Prawn biryani | Biryani and pulao | 2 recipes: 2 g ghee per 100 g of base | ×2, assumed | moisture 66%, assumed |  |
| Fish biryani | Biryani and pulao | 1 recipe: 3.1 g ghee per 100 g of base | ×1.7, assumed | moisture 65%, assumed | yes |
| Paneer biryani | Biryani and pulao | 2 recipes: 3.8 g ghee per 100 g of base | ×1.6, assumed | moisture 59%, assumed |  |
| Kolkata biryani | Biryani and pulao | 1 recipe: 4.5 g sunflower oil per 100 g of base | ×1.5, assumed | moisture 60%, assumed | yes |
| Soya biryani | Biryani and pulao | 2 recipes: 2.8 g sunflower oil per 100 g of base | ×1.7, assumed | moisture 62%, assumed |  |
| Ghee rice | South Indian rice | 2 recipes: 6.8 g ghee per 100 g of base | ×1.5, assumed | moisture 57%, assumed |  |
| Capsicum rice | South Indian rice | 2 recipes: 3.6 g sunflower oil per 100 g of base | ×1.8, assumed | moisture 64%, assumed |  |
| Coconut milk rice | South Indian rice | 2 recipes: 0.6 g ghee per 100 g of base | ×1.7, assumed | moisture 58%, assumed |  |
| Raw mango rice | South Indian rice | 2 recipes: 4.3 g sunflower oil per 100 g of base | ×1.7, assumed | moisture 61%, assumed |  |
| Haldi doodh | Drinks | none | does not apply | water + 5% boil-off, assumed |  |
| Cold coffee | Drinks | none | does not apply | water + 0% boil-off |  |
| Mango shake | Drinks | none | does not apply | water + 0% boil-off | yes |
| Banana shake | Drinks | none | does not apply | water + 0% boil-off | yes |
| Chikoo shake | Drinks | none | does not apply | water + 0% boil-off | yes |
| Dates shake | Drinks | none | does not apply | water + 0% boil-off | yes |
| Rose lassi | Drinks | none | does not apply | water + 0% boil-off | yes |
| Piyush | Drinks | none | does not apply | water + 0% boil-off | yes |
| Mohabbat ka sharbat | Drinks | none | does not apply | water + 0% boil-off | yes |
| Rooh afza milk | Drinks | none | does not apply | water + 0% boil-off | yes |
| Rooh afza sharbat | Drinks | none | does not apply | water + 0% boil-off | yes |
| Fresh lime soda | Drinks | none | does not apply | water + 0% boil-off | yes |
| Ragi malt | Drinks | none | does not apply | water + 14% boil-off, assumed | yes |
| Hot chocolate | Drinks | none | does not apply | water + 4% boil-off, assumed | yes |
| Watermelon juice | Drinks | none | does not apply | water + 0% boil-off | yes |
| Sugarcane juice | Drinks | none | does not apply | water + 0% boil-off | yes |
| Coconut water | Drinks | none | does not apply | water + 0% boil-off |  |
| Imarti | Mithai and sweets | fried: total fat 12.7% (published figures) | highest figure, 16% | moisture 20%, assumed | yes |
| Boondi ladoo | Mithai and sweets | fried: total fat 22.5% (published figures) | highest figure, 26.5% | moisture 15%, assumed | yes |
| Sweet boondi | Mithai and sweets | fried: total fat 20% (published figures) | highest figure, 26.5% | moisture 18%, assumed | yes |
| Moong dal ladoo | Mithai and sweets | 2 recipes: 16.7 g ghee per 100 g of base | ×1.4, assumed | moisture 5%, assumed |  |
| Sunnundalu | Mithai and sweets | 2 recipes: 19.6 g ghee per 100 g of base | ×1.4, assumed | moisture 5%, assumed |  |
| Malai ladoo | Mithai and sweets | none | does not apply | moisture 30%, assumed | yes |
| Besan barfi | Mithai and sweets | 2 recipes: 36.7 g ghee per 100 g of base | ×1.25, assumed | moisture 7%, assumed |  |
| Pista barfi | Mithai and sweets | none | does not apply | moisture 14%, assumed | yes |
| Badam barfi | Mithai and sweets | none | does not apply | moisture 14%, assumed |  |
| Badam katli | Mithai and sweets | none | does not apply | moisture 10%, assumed |  |
| Chocolate barfi | Mithai and sweets | none | does not apply | moisture 15% |  |
| Mango barfi | Mithai and sweets | none | does not apply | moisture 20%, assumed |  |
| Moong dal barfi | Mithai and sweets | 1 recipe: 31.1 g ghee per 100 g of base | ×1.25, assumed | moisture 9%, assumed | yes |
| Kaju pista roll | Mithai and sweets | none | does not apply | moisture 9%, assumed |  |
| Kala jamun | Mithai and sweets | fried: total fat 16% (published figures) | highest figure, 20% | moisture 24%, assumed | yes |
| Bread gulab jamun | Mithai and sweets | fried: total fat 12.4% (published figures) | highest figure, 17% | moisture 32%, assumed | yes |
| Rajbhog | Mithai and sweets | none | does not apply | moisture 52%, assumed | yes |
| Chhena poda | Mithai and sweets | none | does not apply | water + 14% boil-off, assumed | yes |
| Karachi halwa | Mithai and sweets | 2 recipes: 16.1 g ghee per 100 g of base | ×1.3, assumed | moisture 13%, assumed |  |
| Badam halwa | Mithai and sweets | 2 recipes: 22 g ghee per 100 g of base | ×1.3, assumed | moisture 22%, assumed |  |
| Beetroot halwa | Mithai and sweets | 2 recipes: 5.3 g ghee per 100 g of base | ×1.5, assumed | moisture 55%, assumed |  |
| Besan halwa | Mithai and sweets | 2 recipes: 23.6 g ghee per 100 g of base | ×1.4, assumed | moisture 40%, assumed |  |
| Banana halwa | Mithai and sweets | 2 recipes: 8 g ghee per 100 g of base | ×1.5, assumed | moisture 28%, assumed |  |
| Dates halwa | Mithai and sweets | 2 recipes: 30 g ghee per 100 g of base | ×1.4, assumed | moisture 25%, assumed |  |
| Bread halwa | Mithai and sweets | 2 recipes: 13 g ghee per 100 g of base | ×1.4, assumed | moisture 42%, assumed |  |
| Ashoka halwa | Mithai and sweets | 2 recipes: 15.1 g ghee per 100 g of base | ×1.4, assumed | moisture 38%, assumed |  |
| Rava kesari | Mithai and sweets | 2 recipes: 8.7 g ghee per 100 g of base | ×1.5, assumed | moisture 48%, assumed |  |
| Pineapple sheera | Mithai and sweets | 1 recipe: 12.7 g ghee per 100 g of base | ×1.4, assumed | moisture 54%, assumed | yes |
| Khaja | Mithai and sweets | fried: total fat 28% (published figures) | highest figure, 34% | moisture 8%, assumed | yes |
| Chandrakala | Mithai and sweets | fried: oil absorbed 6% (published figures) | highest figure, 10% | moisture 12%, assumed | yes |
| Lavang latika | Mithai and sweets | fried: oil absorbed 6% (published figures) | highest figure, 10% | moisture 13%, assumed | yes |
| Adhirasam | Mithai and sweets | fried: total fat 12% (published figures) | highest figure, 18% | moisture 14%, assumed | yes |
| Narkel naru | Mithai and sweets | 1 recipe: 2.1 g ghee per 100 g of base | ×1.5, assumed | moisture 16%, assumed | yes |
| Fruit custard | Mithai and sweets | none | does not apply | water + 9% boil-off, assumed |  |
| Fruit cream | Mithai and sweets | none | does not apply | water + 0% boil-off |  |
| Sitaphal basundi | Mithai and sweets | none | does not apply | moisture 66%, assumed | yes |
| Carrot kheer | Mithai and sweets | 2 recipes: 3.1 g ghee per 100 g of base | ×1.4, assumed | water + 24% boil-off, assumed |  |
| Sabudana kheer | Mithai and sweets | none | does not apply | water + 16% boil-off, assumed |  |
| Ada pradhaman | Mithai and sweets | 2 recipes: 2.1 g ghee per 100 g of base | ×1.4, assumed | water + 18% boil-off, assumed | yes |
| Moong dal payasam | Mithai and sweets | 1 recipe: 0.8 g ghee per 100 g of base | ×1.4, assumed | water + 18% boil-off, assumed | yes |
| Paneer kheer | Mithai and sweets | none | does not apply | water + 32% boil-off, assumed | yes |
| Lauki kheer | Mithai and sweets | 2 recipes: 1.2 g ghee per 100 g of base | ×1.4, assumed | water + 26% boil-off, assumed |  |
| Badam kheer | Mithai and sweets | none | does not apply | water + 24% boil-off, assumed |  |
| Dharwad peda | Mithai and sweets | none | does not apply | moisture 10%, assumed | yes |
| Mathura peda | Mithai and sweets | none | does not apply | moisture 10%, assumed | yes |
| Mawa modak | Mithai and sweets | none | does not apply | moisture 14%, assumed |  |
| Fried modak | Mithai and sweets | fried: oil absorbed 9% (published figures) | highest figure, 14.5% | moisture 18%, assumed | yes |
| Mawa cake | Mithai and sweets | none | does not apply | moisture 21%, assumed |  |
| Bebinca | Mithai and sweets | none | does not apply | moisture 26%, assumed | yes |
| Aam papad | Mithai and sweets | none | does not apply | moisture 21%, assumed | yes |
| Revdi | Mithai and sweets | none | does not apply | moisture 1.5%, assumed | yes |
| Mukhwas | Mithai and sweets | none | does not apply | moisture 4%, assumed | yes |
| Gulkand | Mithai and sweets | none | does not apply | moisture 6%, assumed | yes |
| Tilachi poli | Maharashtrian | 1 recipe: 4.7 g ghee per 100 g of base | ×1.5, assumed | moisture 20%, assumed | yes |
| Matki usal | Maharashtrian | 2 recipes: 3.7 g sunflower oil per 100 g of base | ×2, assumed | water + 15% boil-off, assumed | yes |
| Chawli usal | Maharashtrian | 1 recipe: 4 g sunflower oil per 100 g of base | ×2, assumed | water + 15% boil-off, assumed | yes |
| Zunka | Maharashtrian | 2 recipes: 11.6 g groundnut oil per 100 g of base | ×1.5, assumed | water + 22% boil-off, assumed |  |
| Shev bhaji | Maharashtrian | 1 recipe: 6.5 g sunflower oil per 100 g of base | ×1.7, assumed | water + 15% boil-off, assumed | yes |
| Thecha | Maharashtrian | 2 recipes: 4.6 g groundnut oil per 100 g of base | ×2, assumed | water + 18% boil-off, assumed | yes |
| Kashmiri dum aloo | Curries from across India | 2 recipes: 6.6 g mustard oil per 100 g of base | ×1.7, assumed | water + 20% boil-off, assumed | yes |
| Lauki yakhni | Curries from across India | 1 recipe: 1.3 g mustard oil per 100 g of base | ×2, assumed | water + 15% boil-off, assumed | yes |
| Veg korma | Curries from across India | 2 recipes: 3.3 g sunflower oil per 100 g of base | ×2, assumed | water + 18% boil-off, assumed |  |
| Dalma | Curries from across India | 2 recipes: 0.9 g ghee per 100 g of base | ×2, assumed | water + 12% boil-off, assumed |  |
| Sai bhaji | Curries from across India | 1 recipe: 4 g sunflower oil per 100 g of base | ×2, assumed | water + 14% boil-off, assumed | yes |
| Papad ki sabzi | Curries from across India | 1 recipe: 3.1 g sunflower oil per 100 g of base | ×2, assumed | water + 12% boil-off, assumed | yes |
| Egg masala | Curries from across India | 2 recipes: 8.7 g sunflower oil per 100 g of base | ×1.8, assumed | water + 15% boil-off, assumed |  |
| Akuri | Curries from across India | 2 recipes: 5.4 g sunflower oil per 100 g of base | ×1.8, assumed | water + 14% boil-off, assumed |  |
| Egg fry | Curries from across India | 2 recipes: 15.4 g sunflower oil per 100 g of base | ×1.8, assumed | water + 6% boil-off, assumed | yes |
| Pepper chicken | Curries from across India | 2 recipes: 7 g sunflower oil per 100 g of base | ×2, assumed | water + 28% boil-off, assumed | yes |
| Andhra chicken curry | Curries from across India | 1 recipe: 7.6 g sunflower oil per 100 g of base | ×1.7, assumed | water + 20% boil-off, assumed | yes |
| Andhra chicken fry | Curries from across India | 1 recipe: 2.3 g sunflower oil per 100 g of base | ×3, assumed | water + 32% boil-off, assumed | yes |
| Chicken ghee roast | Curries from across India | 2 recipes: 12.4 g ghee per 100 g of base | ×1.4, assumed | water + 27% boil-off, assumed | yes |
| Chicken sukka | Curries from across India | 2 recipes: 8.9 g coconut oil per 100 g of base | ×1.6, assumed | water + 27% boil-off, assumed |  |
| Chicken cafreal | Curries from across India | 2 recipes: 6.6 g sunflower oil per 100 g of base | ×1.7, assumed | water + 26% boil-off, assumed | yes |
| Kerala chicken curry | Curries from across India | 2 recipes: 1.9 g coconut oil per 100 g of base | ×1.8, assumed | water + 20% boil-off, assumed | yes |
| Chicken changezi | Curries from across India | 1 recipe: 8.6 g sunflower oil per 100 g of base | ×1.5, assumed | water + 25% boil-off, assumed | yes |
| Chicken keema | Curries from across India | 2 recipes: 6.2 g sunflower oil per 100 g of base | ×1.8, assumed | water + 24% boil-off, assumed |  |
| Keema masala | Curries from across India | 2 recipes: 5.3 g sunflower oil per 100 g of base | ×1.7, assumed | water + 30% boil-off, assumed | yes |
| Laal maas | Curries from across India | 2 recipes: 6.5 g ghee per 100 g of base | ×1.7, assumed | water + 25% boil-off, assumed |  |
| Bhuna gosht | Curries from across India | 1 recipe: 8.3 g mustard oil per 100 g of base | ×1.7, assumed | water + 33% boil-off, assumed | yes |
| Prawn masala | Curries from across India | 2 recipes: 5.4 g sunflower oil per 100 g of base | ×1.8, assumed | water + 22% boil-off, assumed |  |
| Fish molee | Curries from across India | 2 recipes: 3.5 g coconut oil per 100 g of base | ×1.6, assumed | water + 14% boil-off, assumed | yes |
| Crab curry | Curries from across India | 1 recipe: 5.6 g coconut oil per 100 g of base | ×1.6, assumed | water + 16% boil-off, assumed | yes |
| Potato roast | Sambar, rasam and sides | 2 recipes: 13.3 g sunflower oil per 100 g of base | ×1.8, assumed | water + 20% boil-off, assumed |  |
| Paruppu usili | Sambar, rasam and sides | 1 recipe: 5.7 g sunflower oil per 100 g of base | ×2, assumed | water + 5% boil-off, assumed | yes |
| Tomato pachadi | Sambar, rasam and sides | 1 recipe: 0.8 g sunflower oil per 100 g of base | ×2, assumed | water + 8% boil-off, assumed | yes |
| Erissery | Sambar, rasam and sides | 2 recipes: 1.6 g coconut oil per 100 g of base | ×2, assumed | water + 14% boil-off, assumed |  |
| Olan | Sambar, rasam and sides | 2 recipes: 1.7 g coconut oil per 100 g of base | ×2, assumed | water + 14% boil-off, assumed | yes |
| Parippu curry | Sambar, rasam and sides | 2 recipes: 2.1 g coconut oil per 100 g of base | ×2, assumed | water + 12% boil-off, assumed | yes |
| Tomato pappu | Sambar, rasam and sides | 2 recipes: 2.9 g sunflower oil per 100 g of base | ×2, assumed | water + 12% boil-off, assumed |  |
| Lemon rasam | Sambar, rasam and sides | 2 recipes: 0.8 g ghee per 100 g of base | ×2, assumed | water + 10% boil-off, assumed |  |
| Poondu kuzhambu | Sambar, rasam and sides | 2 recipes: 3.6 g sesame oil per 100 g of base | ×2, assumed | water + 30% boil-off, assumed | yes |
| Poori masala | Sambar, rasam and sides | 2 recipes: 3.2 g sunflower oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Chanar dalna | Bengali | 1 recipe: 6.7 g mustard oil per 100 g of base | ×1.7, assumed | water + 15% boil-off, assumed | yes |
| Beguni | Bengali | fried: total fat 25% (published figures) | highest figure, 32.33% | moisture 40%, assumed | yes |
| Aloo chop | Bengali | fried: total fat 18% (published figures) | highest figure, 27.33% | moisture 48%, assumed | yes |
| Vegetable chop | Bengali | fried: total fat 15% (published figures) | highest figure, 27.41% | moisture 52%, assumed | yes |
| Murukku | South Indian tiffin | fried: total fat 28% (published figures) | highest figure, 43% | moisture 3%, assumed |  |
| Thattai | South Indian tiffin | fried: total fat 28.5% (published figures) | highest figure, 32.9% | moisture 3%, assumed |  |
| Ribbon pakoda | South Indian tiffin | fried: total fat 28% (published figures) | highest figure, 32% | moisture 3%, assumed |  |
| Kodubale | South Indian tiffin | fried: total fat 32.5% (published figures) | highest figure, 34.6% | moisture 3%, assumed | yes |
| Kara boondi | South Indian tiffin | fried: total fat 37% (published figures) | highest figure, 40% | moisture 3%, assumed |  |
| Maddur vada | South Indian tiffin | fried: total fat 25.4% (published figures) | highest figure, 30% | moisture 20%, assumed | yes |
| Goli baje | South Indian tiffin | fried: total fat 14.8% (published figures) | highest figure, 19.6% | moisture 40%, assumed | yes |
| Mangalore buns | South Indian tiffin | fried: total fat 14.8% (published figures) | highest figure, 19.6% | moisture 29%, assumed | yes |
| Punugulu | South Indian tiffin | fried: total fat 14.8% (published figures) | highest figure, 20.7% | moisture 42%, assumed | yes |
| Pazham pori | South Indian tiffin | fried: total fat 14.3% (published figures) | highest figure, 22.33% | moisture 45%, assumed | yes |
| Raw banana bajji | South Indian tiffin | fried: total fat 18% (published figures) | highest figure, 27.33% | moisture 42%, assumed | yes |
| Cheese dosa | South Indian tiffin | none | does not apply | stated, 547 g |  |
| Paneer dosa | South Indian tiffin | 2 recipes: 1.4 g sunflower oil per 100 g of base | ×2, assumed | stated, 1004.6 g, assumed |  |
| Set dosa | South Indian tiffin | 2 recipes: 1.4 g sunflower oil per 100 g of base | ×2, assumed | moisture 50%, assumed |  |
| Ragi dosa | South Indian tiffin | 2 recipes: 4 g sunflower oil per 100 g of base | ×2, assumed | moisture 40%, assumed | yes |
| Podi idli | South Indian tiffin | 2 recipes: 3.9 g sesame oil per 100 g of base | ×2, assumed | stated, 362 g | yes |
| Kanchipuram idli | South Indian tiffin | 2 recipes: 1.9 g sesame oil per 100 g of base | ×2, assumed | moisture 56% |  |
| Idli upma | South Indian tiffin | 2 recipes: 2.5 g coconut oil per 100 g of base | ×2, assumed | water + 7% boil-off, assumed | yes |
| Semiya upma | South Indian tiffin | 2 recipes: 3.8 g sunflower oil per 100 g of base | ×2, assumed | water + 18% boil-off, assumed | yes |
| Bread upma | South Indian tiffin | 2 recipes: 4.2 g sunflower oil per 100 g of base | ×2, assumed | water + 14% boil-off, assumed |  |
| Rava khichdi | South Indian tiffin | 2 recipes: 4.7 g ghee per 100 g of base | ×2, assumed | water + 14% boil-off, assumed | yes |
| Kothu parotta | South Indian tiffin | 1 recipe: 5.3 g sunflower oil per 100 g of base | ×2, assumed | water + 15% boil-off, assumed | yes |
| Chickpea sundal | South Indian tiffin | 1 recipe: 1.8 g coconut oil per 100 g of base | ×2, assumed | water + 5% boil-off, assumed | yes |
| Unniyappam | South Indian tiffin | fried: total fat 12% (published figures) | highest figure, 18% | moisture 24%, assumed |  |
| Vada curry | South Indian tiffin | 2 recipes: 2.8 g sunflower oil per 100 g of base | ×1.8, assumed | water + 18% boil-off, assumed | yes |
| Masala idli | South Indian tiffin | 2 recipes: 5.1 g sunflower oil per 100 g of base | ×2, assumed | water + 14% boil-off, assumed | yes |
| Dahi kebab | Street food and chaat | fried: total fat 12% (published figures) | highest figure, 20% | moisture 60%, assumed | yes |
| Sprouts salad | Street food and chaat | none | does not apply | water + 0% boil-off | yes |
| Bread omelette | Street food and chaat | 1 recipe: 5.3 g butter per 100 g of base | ×1.8, assumed | water + 9% boil-off, assumed | yes |
| Egg sandwich | Street food and chaat | none | does not apply | water + 0% boil-off | yes |
| Bun maska | Street food and chaat | 2 recipes: 39 g butter per 100 g of base | ×1.5, assumed | water + 0% boil-off |  |
| Cheese chutney sandwich | Street food and chaat | none | does not apply | water + 8% boil-off, assumed | yes |
| Chutney sandwich | Street food and chaat | none | does not apply | water + 0% boil-off | yes |
| Veg mayo sandwich | Street food and chaat | none | does not apply | water + 4% boil-off, assumed | yes |
| Chicken sandwich | Street food and chaat | none | does not apply | water + 0% boil-off | yes |
| Bread pizza | Street food and chaat | none | does not apply | water + 9% boil-off, assumed | yes |
| Masala pasta | Street food and chaat | 2 recipes: 4.1 g sunflower oil per 100 g of base | ×1.9, assumed | water + 8% boil-off, assumed | yes |
| White sauce pasta | Street food and chaat | none | does not apply | water + 10% boil-off, assumed | yes |
| Khow suey | Street food and chaat | 1 recipe: 2.9 g sunflower oil per 100 g of base | ×1.6, assumed | water + 10% boil-off, assumed | yes |
| Tameta na bhajiya | Street food and chaat | fried: total fat 11% (published figures) | highest figure, 16% | moisture 62%, assumed | yes |
| Rusk | Street food and chaat | none | does not apply | moisture 4%, assumed | yes |
| Khari biscuit | Street food and chaat | none | does not apply | moisture 7%, assumed |  |
| Vada pav | Street food and chaat | fried: total fat 13.5% (published figures) | highest figure, 20% | moisture 42%, assumed | yes |
| Masala pav | Street food and chaat | 2 recipes: 5.8 g butter per 100 g of base | ×2, assumed | water + 20% boil-off, assumed | yes |
| Egg roll | Street food and chaat | 2 recipes: 4.4 g sunflower oil per 100 g of base | ×2, assumed | water + 14% boil-off, assumed | yes |
| Veg frankie | Street food and chaat | 2 recipes: 4.9 g sunflower oil per 100 g of base | ×2, assumed | water + 17% boil-off, assumed | yes |
| Bread roll | Street food and chaat | fried: total fat 25.43% (published figures) | highest figure, 29.62% | moisture 34%, assumed | yes |
| Veg cutlet | Street food and chaat | fried: total fat 15% (published figures) | highest figure, 27.41% | moisture 50%, assumed | yes |
| Hara bhara kabab | Street food and chaat | fried: total fat 10% (published figures) | highest figure, 18% | moisture 56%, assumed | yes |
| Veg puff | Street food and chaat | 2 recipes: 2.8 g sunflower oil per 100 g of base | ×2, assumed | water + 16% boil-off, assumed | yes |
| Egg puff | Street food and chaat | 1 recipe: 1.7 g sunflower oil per 100 g of base | ×2, assumed | water + 16% boil-off, assumed | yes |
| Paneer puff | Street food and chaat | 2 recipes: 2.9 g sunflower oil per 100 g of base | ×2, assumed | water + 14% boil-off, assumed | yes |
| Chilli cheese toast | Street food and chaat | none | does not apply | water + 8% boil-off, assumed | yes |
| Masala toast sandwich | Street food and chaat | 2 recipes: 6.6 g butter per 100 g of base | ×2, assumed | water + 9% boil-off, assumed | yes |
| Cheese masala toast | Street food and chaat | 2 recipes: 5.1 g butter per 100 g of base | ×2, assumed | water + 8% boil-off, assumed |  |
| Paneer sandwich | Street food and chaat | 2 recipes: 6.7 g butter per 100 g of base | ×2, assumed | water + 7% boil-off, assumed |  |
| Masala corn | Street food and chaat | 2 recipes: 6.3 g butter per 100 g of base | ×2, assumed | water + 3% boil-off, assumed |  |
| Masala papad | Street food and chaat | 2 recipes: 2.2 g sunflower oil per 100 g of base | ×2, assumed | water + 1% boil-off | yes |
| Aloo tikki chaat | Street food and chaat | 2 recipes: 7.9 g sunflower oil per 100 g of base | ×1.6, assumed | water + 8% boil-off, assumed | yes |
| Mirchi vada | Street food and chaat | fried: total fat 18% (published figures) | highest figure, 27.33% | moisture 50%, assumed | yes |
| Paneer samosa | Street food and chaat | fried: total fat 17% (published figures) | highest figure, 25.43% | moisture 34%, assumed | yes |
| Keema samosa | Street food and chaat | fried: total fat 22% (published figures) | highest figure, 29.62% | moisture 36%, assumed | yes |
| Masala Maggi | Street food and chaat | 2 recipes: 1 g sunflower oil per 100 g of base | ×2, assumed | water + 20% boil-off, assumed | yes |
| Aloo tikki burger | Street food and chaat | 2 recipes: 3.2 g sunflower oil per 100 g of base | ×1.7, assumed | water + 7% boil-off, assumed | yes |
| Corn cheese balls | Street food and chaat | fried: total fat 19% (published figures) | highest figure, 27.41% | moisture 44%, assumed | yes |
| Chicken pakora | Street food and chaat | fried: total fat 11.7% (published figures) | highest figure, 15.7% | moisture 55%, assumed |  |
| Egg pakora | Street food and chaat | fried: total fat 18% (published figures) | highest figure, 27.33% | moisture 54%, assumed | yes |
| Corn pakora | Street food and chaat | fried: total fat 22.33% (published figures) | highest figure, 27.33% | moisture 40%, assumed | yes |
| Palak pakora | Street food and chaat | fried: total fat 27.33% (published figures) | highest figure, 32.33% | moisture 30%, assumed | yes |
| Gobi pakora | Street food and chaat | fried: total fat 18% (published figures) | highest figure, 27.33% | moisture 56%, assumed | yes |
| Chicken cutlet | Street food and chaat | fried: total fat 13% (published figures) | highest figure, 20% | moisture 56%, assumed | yes |
| Fish cutlet | Street food and chaat | fried: total fat 12% (published figures) | highest figure, 20% | moisture 56%, assumed | yes |
| Misal pav | Plates | as in its parts | as in its parts | stated, 559 g | yes |
| Usal pav | Plates | as in its parts | as in its parts | stated, 284 g | yes |
| Bhurji pav | Plates | as in its parts | as in its parts | stated, 285 g | yes |
| Keema pav | Plates | as in its parts | as in its parts | stated, 271 g | yes |
| Zunka bhakri | Plates | as in its parts | as in its parts | stated, 216.2 g | yes |
| Pithla bhakri | Plates | as in its parts | as in its parts | stated, 289.2 g | yes |
| Varan bhaat | Plates | as in its parts | as in its parts | stated, 363 g | yes |
| Idli sambar | Plates | as in its parts | as in its parts | stated, 302.2 g | yes |
| Vada sambar | Plates | as in its parts | as in its parts | stated, 305 g | yes |
| Idli vada | Plates | as in its parts | as in its parts | stated, 337.2 g | yes |
| Dosa sambar | Plates | as in its parts | as in its parts | stated, 271.2 g | yes |
| Sambar rice | Plates | as in its parts | as in its parts | stated, 363 g | yes |
| Rasam rice | Plates | as in its parts | as in its parts | stated, 358 g | yes |
| Puttu kadala | Plates | as in its parts | as in its parts | stated, 358 g | yes |
| Appam stew | Plates | as in its parts | as in its parts | stated, 308.6 g | yes |
| Parotta kurma | Plates | as in its parts | as in its parts | stated, 325 g | yes |
| Luchi alur dom | Plates | as in its parts | as in its parts | stated, 345 g | yes |
| Machher jhol bhaat | Plates | as in its parts | as in its parts | stated, 341 g | yes |
| South Indian thali | Plates | as in its parts | as in its parts | stated, 801 g | yes |
| Lasan nu shaak | Shaak with rasa | 1 recipe: 3.6 g groundnut oil per 100 g of base | ×1.6, assumed | water + 20% boil-off, assumed | yes |
| Ponk | Breakfast and street snacks | none | does not apply | water + 0% boil-off | yes |
| Ponk bhel | Breakfast and street snacks | none | does not apply | water + 0% boil-off | yes |
| Bhakhri pizza | Breakfast and street snacks | none | does not apply | moisture 42%, assumed | yes |
| Surti anda ghotala | Breakfast and street snacks | 1 recipe: 4.3 g butter per 100 g of base | ×2, assumed | water + 16% boil-off, assumed | yes |
| Dahi cheeni | Breakfast and street snacks | none | does not apply | stated, 162 g | yes |
| Surti aloo puri | Breakfast and street snacks | none | does not apply | stated, 221 g | yes |
| Ponk vada | Farsan, fried | fried: total fat 14% (one published figure) | ×1.25, assumed (17.5%) | moisture 38%, assumed | yes |
| Kand puri | Farsan, fried | fried: total fat 27.33% (published figures) | highest figure, 32.33% | moisture 38%, assumed | yes |
| Sata | Sweets | fried: oil absorbed 8% (published figures) | highest figure, 12% | moisture 5%, assumed | yes |
| Dalia chikki | Sweets | none | does not apply | moisture 4%, assumed | yes |
| Anjeer pak | Sweets | none | does not apply | moisture 16%, assumed | yes |
| Katlu | Sweets | none | does not apply | moisture 4%, assumed | yes |
| Kachariyu | Sweets | none | does not apply | water + 0% boil-off |  |
| Masala khakhra | Nasto | 2 recipes: 19.9 g sunflower oil per 100 g of base | ×1.7, assumed | moisture 4%, assumed | yes |
| Vagharela mamra | Nasto | 2 recipes: 16.6 g groundnut oil per 100 g of base | ×1.5, assumed | water + 1% boil-off | yes |
| Amla murabba | Chutneys, pickles and sides | none | does not apply | moisture 33%, assumed | yes |
| Lagan nu achaar | Chutneys, pickles and sides | none | does not apply | moisture 32%, assumed | yes |
| Rangoon vaal nu shaak | Kathol | 2 recipes: 2.7 g groundnut oil per 100 g of base | ×2, assumed | water + 16% boil-off, assumed |  |
| Val ni dal | Kathol | 1 recipe: 4.8 g groundnut oil per 100 g of base | ×1.7, assumed | water + 18% boil-off, assumed | yes |
| Mag na dhokla | Farsan, steamed | 2 recipes: 5.3 g sunflower oil per 100 g of base | ×1.6, assumed | moisture 56%, assumed |  |
| Sandwich dhokla | Farsan, steamed | 2 recipes: 3.5 g sunflower oil per 100 g of base | ×1.8, assumed | moisture 57%, assumed | yes |
| Raab | Drinks | none | does not apply | water + 12% boil-off, assumed |  |
| Ukado | Drinks | none | does not apply | water + 40% boil-off, assumed | yes |
| Kaju karela nu shaak | Shaak, dry | 2 recipes: 8.8 g groundnut oil per 100 g of base | ×1.6, assumed | water + 22% boil-off, assumed | yes |
| Bharela marcha | Shaak, dry | 2 recipes: 9.8 g groundnut oil per 100 g of base | ×1.7, assumed | water + 16% boil-off, assumed | yes |
| Turiya patra | Shaak, dry | 1 recipe: 3.1 g groundnut oil per 100 g of base | ×1.8, assumed | stated, 862.7 g, assumed | yes |
| Ratalu nu shaak | Farali | 1 recipe: 13.8 g groundnut oil per 100 g of base | ×1.5, assumed | water + 14% boil-off, assumed | yes |
| Trevti dal | Dal and kadhi | 1 recipe: 3.4 g groundnut oil per 100 g of base | ×1.8, assumed | water + 12% boil-off, assumed | yes |
| Bathua raita | Raita, chokha and chutneys | none | does not apply | water + 3% boil-off, assumed | yes |
| Pineapple raita | Raita, chokha and chutneys | none | does not apply | water + 0% boil-off | yes |
| Onion raita | Raita, chokha and chutneys | none | does not apply | water + 0% boil-off | yes |
| Mint raita | Raita, chokha and chutneys | none | does not apply | water + 0% boil-off |  |
| Nimbu ka achar | Raita, chokha and chutneys | 2 recipes: 2.7 g sesame oil per 100 g of base | ×1.5, assumed | water + 12% boil-off, assumed | yes |
| Lehsun ka achar | Raita, chokha and chutneys | 2 recipes: 27.9 g mustard oil per 100 g of base | ×1.4, assumed | water + 12% boil-off, assumed | yes |
| Mixed pickle | Raita, chokha and chutneys | 2 recipes: 20.2 g mustard oil per 100 g of base | ×1.4, assumed | water + 12% boil-off, assumed | yes |
| Gajar ka achar | Raita, chokha and chutneys | 2 recipes: 14.3 g mustard oil per 100 g of base | ×1.6, assumed | water + 8% boil-off, assumed | yes |
| Mirchi ka achar | Raita, chokha and chutneys | 1 recipe: 25.4 g mustard oil per 100 g of base | ×1.4, assumed | water + 10% boil-off, assumed | yes |
| Dal bukhara | Dal, kadhi and pulses | 2 recipes: 3.6 g butter per 100 g of base | ×1.5, assumed | water + 20% boil-off, assumed | yes |
| Bhatt ki churkani | Dal, kadhi and pulses | 2 recipes: 2.6 g mustard oil per 100 g of base | ×1.7, assumed | water + 18% boil-off, assumed | yes |
| Urad dal | Dal, kadhi and pulses | 2 recipes: 1.2 g ghee per 100 g of base | ×2, assumed | water + 14% boil-off, assumed | yes |
| Rajma gogji | Dal, kadhi and pulses | 2 recipes: 1.5 g mustard oil per 100 g of base | ×1.8, assumed | water + 12% boil-off, assumed | yes |
| Dal pithi | Dal, kadhi and pulses | 2 recipes: 2.5 g ghee per 100 g of base | ×1.6, assumed | water + 10% boil-off, assumed | yes |
| Ker sangri | Sabzi, dry | 2 recipes: 12.2 g mustard oil per 100 g of base | ×1.6, assumed | moisture 62%, assumed | yes |
| Aloo ke gutke | Sabzi, dry | 2 recipes: 9.3 g mustard oil per 100 g of base | ×1.7, assumed | water + 10% boil-off, assumed |  |
| Gobi matar | Sabzi, dry | 2 recipes: 3.4 g sunflower oil per 100 g of base | ×2, assumed | water + 20% boil-off, assumed | yes |
| Tawa sabzi | Sabzi, dry | 2 recipes: 6.9 g sunflower oil per 100 g of base | ×1.5, assumed | water + 28% boil-off, assumed | yes |
| Kafuli | Sabzi with gravy | 2 recipes: 4 g mustard oil per 100 g of base | ×1.7, assumed | water + 18% boil-off, assumed | yes |
| Chana madra | Sabzi with gravy | 2 recipes: 3.4 g ghee per 100 g of base | ×1.6, assumed | water + 15% boil-off, assumed | yes |
| Haak saag | Sabzi with gravy | 2 recipes: 7.3 g mustard oil per 100 g of base | ×1.6, assumed | water + 22% boil-off, assumed | yes |
| Arbi masala | Sabzi with gravy | 2 recipes: 6.3 g mustard oil per 100 g of base | ×1.5, assumed | water + 18% boil-off, assumed | yes |
| Siddu | Breads | 2 recipes: 1.4 g ghee per 100 g of base | ×1.5, assumed | moisture 46%, assumed | yes |
| Babru | Breads | fried: total fat 17% (published figures) | highest figure, 22% | moisture 30%, assumed | yes |
| Bafla | Breads | 2 recipes: 12.1 g ghee per 100 g of base | ×1.8, assumed | moisture 36%, assumed | yes |
| Bakarkhani | Breads | 1 recipe: 3 g ghee per 100 g of base | ×2, assumed | moisture 18%, assumed | yes |
| Multigrain roti | Breads | none | does not apply | moisture 33%, assumed | yes |
| Soya keema paratha | Breads | 1 recipe: 8.6 g sunflower oil per 100 g of base | ×1.6, assumed | water + 28% boil-off, assumed | yes |
| Awadhi biryani | Rice | 2 recipes: 3.5 g ghee per 100 g of base | ×1.6, assumed | moisture 60%, assumed | yes |
| Khichda | Rice | 2 recipes: 2.6 g ghee per 100 g of base | ×1.5, assumed | moisture 72%, assumed | yes |
| Dal pitha | Breakfast, chaat and snacks | 2 recipes: 1.2 g mustard oil per 100 g of base | ×2, assumed | moisture 58%, assumed | yes |
| Dhuska | Breakfast, chaat and snacks | fried: total fat 15% (published figures) | highest figure, 20% | moisture 40%, assumed | yes |
| Matar chaat | Breakfast, chaat and snacks | none | does not apply | water + 8% boil-off, assumed | yes |
| Fruit chaat | Breakfast, chaat and snacks | none | does not apply | water + 0% boil-off | yes |
| Kanji vada | Breakfast, chaat and snacks | fried: oil absorbed 2.2% (published figures) | highest figure, 3.4% | water + 0% boil-off | yes |
| Dal moth | Breakfast, chaat and snacks | fried: total fat 34% (published figures) | highest figure, 37% | moisture 3%, assumed | yes |
| Garadu | Breakfast, chaat and snacks | fried: total fat 9% (published figures) | highest figure, 13% | moisture 50%, assumed | yes |
| Palak patta chaat | Breakfast, chaat and snacks | 2 recipes: 6.3 g sunflower oil per 100 g of base | ×1.6, assumed | water + 14% boil-off, assumed | yes |
| Paneer stuffed chilla | Breakfast, chaat and snacks | 2 recipes: 5.6 g sunflower oil per 100 g of base | ×1.7, assumed | water + 20% boil-off, assumed | yes |
| Paneer stuffed moong dal chilla | Breakfast, chaat and snacks | 1 recipe: 4.2 g sunflower oil per 100 g of base | ×1.7, assumed | water + 20% boil-off, assumed | yes |
| Sprouts chilla | Breakfast, chaat and snacks | 2 recipes: 5.8 g sunflower oil per 100 g of base | ×1.7, assumed | water + 22% boil-off, assumed | yes |
| Sattu ladoo | Sweets | none | does not apply | moisture 4%, assumed |  |
| Parwal ki mithai | Sweets | none | does not apply | moisture 42%, assumed | yes |
| Makhan malai | Sweets | none | does not apply | water + 43% boil-off | yes |
| Bal mithai | Sweets | none | does not apply | moisture 14%, assumed | yes |
| Singori | Sweets | none | does not apply | moisture 24%, assumed | yes |
| Mawa bati | Sweets | fried: oil absorbed 8% (published figures) | highest figure, 11% | moisture 27%, assumed | yes |
| Jhangora ki kheer | Sweets | none | does not apply | water + 22% boil-off, assumed | yes |
| Ganne ki kheer | Sweets | none | does not apply | water + 28% boil-off, assumed | yes |
| Galouti kebab | Eggs, chicken and mutton | fried: oil absorbed 6% (published figures) | highest figure, 10% | water + 25% boil-off, assumed | yes |
| Kakori kebab | Eggs, chicken and mutton | 2 recipes: 4.4 g ghee per 100 g of base | ×1.6, assumed | water + 26% boil-off, assumed | yes |
| Boti kebab | Eggs, chicken and mutton | 1 recipe: 8.6 g sunflower oil per 100 g of base | ×1.6, assumed | water + 30% boil-off, assumed | yes |
| Chapli kebab | Eggs, chicken and mutton | fried: oil absorbed 6% (published figures) | highest figure, 10% | water + 27% boil-off, assumed | yes |
| Burra kebab | Eggs, chicken and mutton | 2 recipes: 4.9 g mustard oil per 100 g of base | ×1.7, assumed | water + 28% boil-off, assumed | yes |
| Brain masala | Eggs, chicken and mutton | 2 recipes: 3.4 g sunflower oil per 100 g of base | ×1.8, assumed | water + 26% boil-off, assumed | yes |
| Gushtaba | Eggs, chicken and mutton | 2 recipes: 6.1 g ghee per 100 g of base | ×1.4, assumed | water + 22% boil-off, assumed | yes |
| Rista | Eggs, chicken and mutton | 2 recipes: 2.8 g mustard oil per 100 g of base | ×1.7, assumed | water + 22% boil-off, assumed |  |
| Tabak maaz | Eggs, chicken and mutton | fried: oil absorbed 4% (published figures) | highest figure, 7% | water + 40% boil-off, assumed | yes |
| Mutton yakhni | Eggs, chicken and mutton | 1 recipe: 10.1 g ghee per 100 g of base | ×1.5, assumed | water + 22% boil-off, assumed | yes |
| Paya | Eggs, chicken and mutton | 2 recipes: 1.6 g sunflower oil per 100 g of base | ×1.7, assumed | water + 30% boil-off, assumed | yes |
| Murgh musallam | Eggs, chicken and mutton | 1 recipe: 3.3 g sunflower oil per 100 g of base | ×2, assumed | water + 32% boil-off, assumed | yes |
| Chicken liver fry | Eggs, chicken and mutton | 2 recipes: 5.5 g sunflower oil per 100 g of base | ×1.7, assumed | water + 27% boil-off, assumed | yes |
| Noon chai | Drinks | none | does not apply | water + 25% boil-off, assumed | yes |
| Dal bafla | Plates | as in its parts | as in its parts | stated, 338.6 g | yes |
| Himachali dham | Plates | as in its parts | as in its parts | stated, 620 g | yes |
| Aloo pyaz paratha | Breads | 1 recipe: 6.8 g ghee per 100 g of base | ×1.8, assumed | moisture 46%, assumed | yes |
| Kashmiri naan | Breads | none | does not apply | moisture 27%, assumed | yes |
| Peshawari naan | Breads | none | does not apply | moisture 29%, assumed |  |
| Paneer malai tikka | Tandoor, chicken and fish | 2 recipes: 1.8 g butter per 100 g of base | ×2, assumed | water + 20% boil-off, assumed | yes |
| Hariyali chicken tikka | Tandoor, chicken and fish | 2 recipes: 5.8 g mustard oil per 100 g of base | ×1.7, assumed | water + 27% boil-off, assumed | yes |
| Tandoori mushroom | Tandoor, chicken and fish | 2 recipes: 5.4 g sunflower oil per 100 g of base | ×2, assumed | water + 32% boil-off, assumed | yes |
| Tandoori gobi | Tandoor, chicken and fish | 2 recipes: 2.9 g sunflower oil per 100 g of base | ×2, assumed | water + 32% boil-off, assumed | yes |
| Tandoori aloo | Tandoor, chicken and fish | 2 recipes: 2.2 g mustard oil per 100 g of base | ×2, assumed | water + 24% boil-off, assumed |  |
| Chicken angara | Tandoor, chicken and fish | 1 recipe: 8.4 g ghee per 100 g of base | ×1.6, assumed | water + 20% boil-off, assumed | yes |
| Chicken kali mirch | Tandoor, chicken and fish | 2 recipes: 4.3 g sunflower oil per 100 g of base | ×1.7, assumed | water + 20% boil-off, assumed | yes |
| Karahi gosht | Tandoor, chicken and fish | 2 recipes: 7.1 g ghee per 100 g of base | ×1.6, assumed | water + 32% boil-off, assumed | yes |
| Hariyali paneer tikka | Tandoor, chicken and fish | 2 recipes: 9.4 g mustard oil per 100 g of base | ×1.5, assumed | water + 18% boil-off, assumed |  |
| Tangdi kebab | Tandoor, chicken and fish | 2 recipes: 8 g sunflower oil per 100 g of base | ×1.9, assumed | water + 27% boil-off, assumed | yes |
| Chicken lababdar | Tandoor, chicken and fish | 1 recipe: 1.7 g sunflower oil per 100 g of base | ×2, assumed | water + 20% boil-off, assumed | yes |
| Paneer wrap | Tandoor, chicken and fish | 2 recipes: 2.3 g sunflower oil per 100 g of base | ×1.8, assumed | water + 16% boil-off, assumed | yes |
| Achari paneer | Paneer and sabzi | 2 recipes: 3.8 g mustard oil per 100 g of base | ×1.8, assumed | water + 18% boil-off, assumed | yes |
| Paneer kali mirch | Paneer and sabzi | 2 recipes: 6.5 g sunflower oil per 100 g of base | ×1.7, assumed | water + 18% boil-off, assumed |  |
| Cheese butter masala | Paneer and sabzi | none | does not apply | stated, 205 g | yes |
| Doi maach | Bengali | 2 recipes: 4.2 g mustard oil per 100 g of base | ×2, assumed | water + 15% boil-off, assumed | yes |
| Macher kalia | Bengali | 1 recipe: 7 g mustard oil per 100 g of base | ×1.6, assumed | water + 18% boil-off, assumed | yes |
| Kabiraji cutlet | Bengali | fried: total fat 18% (published figures) | highest figure, 24% | moisture 46%, assumed | yes |
| Bengali fish fry | Bengali | fried: total fat 12% (published figures) | highest figure, 16% | moisture 54%, assumed | yes |
| Jhinge posto | Bengali | 2 recipes: 6.2 g mustard oil per 100 g of base | ×2, assumed | water + 28% boil-off, assumed | yes |
| Mochar ghonto | Bengali | 1 recipe: 7 g mustard oil per 100 g of base | ×1.8, assumed | water + 25% boil-off, assumed | yes |
| Echorer dalna | Bengali | 2 recipes: 5.4 g mustard oil per 100 g of base | ×1.7, assumed | water + 24% boil-off, assumed | yes |
| Dhokar dalna | Bengali | 2 recipes: 9.2 g mustard oil per 100 g of base | ×1.5, assumed | water + 18% boil-off, assumed | yes |
| Labra | Bengali | 2 recipes: 10.2 g mustard oil per 100 g of base | ×1.4, assumed | water + 25% boil-off, assumed | yes |
| Chorchori | Bengali | 2 recipes: 7.3 g mustard oil per 100 g of base | ×1.7, assumed | water + 16% boil-off, assumed | yes |
| Basanti pulao | Bengali | 2 recipes: 7.2 g ghee per 100 g of base | ×1.5, assumed | moisture 53%, assumed |  |
| Chicken rezala | Bengali | 2 recipes: 8.8 g ghee per 100 g of base | ×1.5, assumed | water + 20% boil-off, assumed | yes |
| Mutton rezala | Bengali | 1 recipe: 8.4 g ghee per 100 g of base | ×1.5, assumed | water + 22% boil-off, assumed | yes |
| Chicken chaap | Bengali | 2 recipes: 8.5 g ghee per 100 g of base | ×1.6, assumed | water + 28% boil-off, assumed | yes |
| Mutton chaap | Bengali | 1 recipe: 5.8 g mustard oil per 100 g of base | ×1.6, assumed | water + 30% boil-off, assumed | yes |
| Mutton chop | Bengali | fried: total fat 16% (published figures) | highest figure, 21% | moisture 46%, assumed | yes |
| Dimer devil | Bengali | fried: total fat 18% (published figures) | highest figure, 23% | moisture 46%, assumed | yes |
| Radhaballabhi | Bengali | fried: total fat 16% (published figures) | highest figure, 21% | moisture 28%, assumed |  |
| Mango chutney (Bengali) | Bengali | 1 recipe: 2.8 g mustard oil per 100 g of base | ×1.8, assumed | water + 22% boil-off, assumed | yes |
| Aloo kabli | Bengali | none | does not apply | water + 0% boil-off | yes |
| Lau chingri | Bengali | 1 recipe: 6.7 g mustard oil per 100 g of base | ×1.7, assumed | water + 30% boil-off, assumed | yes |
| Chingri bhapa | Bengali | 2 recipes: 11 g mustard oil per 100 g of base | ×1.4, assumed | water + 8% boil-off, assumed | yes |
| Pabda machher tel jhol | Bengali | 1 recipe: 6 g mustard oil per 100 g of base | ×1.4, assumed | water + 20% boil-off, assumed | yes |
| Chitol machher muithya | Bengali | 1 recipe: 4 g mustard oil per 100 g of base | ×1.6, assumed | water + 22% boil-off, assumed | yes |
| Kosha murgi | Bengali | 2 recipes: 7.6 g mustard oil per 100 g of base | ×1.5, assumed | water + 32% boil-off, assumed | yes |
| Dimer dalna | Bengali | 2 recipes: 7.8 g mustard oil per 100 g of base | ×1.4, assumed | water + 18% boil-off, assumed | yes |
| Mete kosha | Bengali | 1 recipe: 11.9 g mustard oil per 100 g of base | ×1.3, assumed | water + 32% boil-off, assumed | yes |
| Posto bora | Bengali | 1 recipe: 12.4 g mustard oil per 100 g of base | ×1.8, assumed | water + 22% boil-off, assumed | yes |
| Musur dal bora | Bengali | fried: total fat 12% (published figures) | highest figure, 18% | moisture 40%, assumed | yes |
| Tomato khejur chutney | Bengali | 2 recipes: 7.3 g mustard oil per 100 g of base | ×1.3, assumed | water + 25% boil-off, assumed |  |
| Nolen gur sandesh | Mithai and sweets | none | does not apply | moisture 32%, assumed | yes |
| Kheer kadam | Mithai and sweets | none | does not apply | moisture 28%, assumed | yes |
| Sitabhog | Mithai and sweets | fried: total fat 13% (published figures) | highest figure, 16% | moisture 32%, assumed | yes |
| Mihidana | Mithai and sweets | fried: total fat 14% (published figures) | highest figure, 18% | moisture 20%, assumed | yes |
| Joynagar moa | Mithai and sweets | none | does not apply | moisture 14%, assumed | yes |
| Patishapta | Mithai and sweets | 2 recipes: 2.9 g ghee per 100 g of base | ×1.8, assumed | moisture 42%, assumed | yes |
| Puli pithe | Mithai and sweets | none | does not apply | water + 25% boil-off, assumed |  |
| Pista kulfi | Mithai and sweets | none | does not apply | moisture 57%, assumed |  |
| Mango kulfi | Mithai and sweets | none | does not apply | moisture 60%, assumed |  |
| Vanilla ice cream | Mithai and sweets | none | does not apply | water + 0% boil-off |  |
| Imli goli | Mithai and sweets | none | does not apply | moisture 20%, assumed | yes |
| Rasabali | Mithai and sweets | none | does not apply | water + 38% boil-off, assumed | yes |
| Til pitha | Mithai and sweets | none | does not apply | moisture 16%, assumed | yes |
| Pootharekulu | Mithai and sweets | none | does not apply | water + 0% boil-off | yes |
| Kakinada kaja | Mithai and sweets | fried: total fat 19% (published figures) | highest figure, 25% | moisture 16%, assumed | yes |
| Kayi kadubu | Mithai and sweets | none | does not apply | moisture 42%, assumed | yes |
| Kozhukattai | Mithai and sweets | none | does not apply | moisture 45%, assumed |  |
| Sajjappa | Mithai and sweets | fried: total fat 21% (published figures) | highest figure, 27% | moisture 22%, assumed |  |
| Belgaum kunda | Mithai and sweets | none | does not apply | moisture 26%, assumed |  |
| Osmania biscuit | Mithai and sweets | none | does not apply | moisture 4%, assumed |  |
| Paal payasam | Mithai and sweets | 2 recipes: 1.6 g ghee per 100 g of base | ×1.5, assumed | water + 28% boil-off, assumed | yes |
| Dodol | Mithai and sweets | none | does not apply | moisture 28%, assumed | yes |
| Patoleo | Mithai and sweets | none | does not apply | moisture 43%, assumed | yes |
| Lagan nu custard | Mithai and sweets | none | does not apply | water + 32% boil-off, assumed |  |
| Kharvas | Mithai and sweets | none | does not apply | water + 6% boil-off, assumed | yes |
| Santra barfi | Mithai and sweets | none | does not apply | moisture 22%, assumed | yes |
| Naralachi vadi | Mithai and sweets | none | does not apply | moisture 15%, assumed |  |
| Chanar jilipi | Mithai and sweets | fried: total fat 14% (published figures) | highest figure, 19% | moisture 30%, assumed | yes |
| Chhena gaja | Mithai and sweets | fried: total fat 22% (published figures) | highest figure, 27% | moisture 24%, assumed | yes |
| Chhena jhili | Mithai and sweets | fried: total fat 20% (published figures) | highest figure, 25% | moisture 36%, assumed | yes |
| Sharkara varatti | Mithai and sweets | fried: total fat 16% (published figures) | highest figure, 22% | moisture 5%, assumed |  |
| Ela ada | Mithai and sweets | none | does not apply | moisture 48%, assumed | yes |
| Oats ladoo | Mithai and sweets | none | does not apply | moisture 9%, assumed |  |
| Ragi ladoo | Mithai and sweets | none | does not apply | moisture 5%, assumed |  |
| Badam ladoo | Mithai and sweets | none | does not apply | moisture 8%, assumed |  |
| Gulkand ladoo | Mithai and sweets | none | does not apply | water + 0% boil-off | yes |
| Chocolate peda | Mithai and sweets | none | does not apply | moisture 15%, assumed |  |
| Mango peda | Mithai and sweets | none | does not apply | moisture 16%, assumed |  |
| Suji barfi | Mithai and sweets | none | does not apply | moisture 15%, assumed |  |
| Kaddu halwa | Mithai and sweets | 2 recipes: 6 g ghee per 100 g of base | ×1.5, assumed | moisture 55%, assumed |  |
| Papaya halwa | Mithai and sweets | 2 recipes: 6.5 g ghee per 100 g of base | ×1.5, assumed | moisture 52%, assumed | yes |
| Tirunelveli halwa | Mithai and sweets | 1 recipe: 21.5 g ghee per 100 g of base | ×1.3, assumed | moisture 22%, assumed | yes |
| Chana dal halwa | Mithai and sweets | 2 recipes: 12.6 g ghee per 100 g of base | ×1.4, assumed | moisture 32%, assumed |  |
| Anda halwa | Mithai and sweets | 1 recipe: 34.8 g ghee per 100 g of base | ×1.1, assumed | water + 25% boil-off, assumed | yes |
| Apple halwa | Mithai and sweets | 2 recipes: 11.3 g ghee per 100 g of base | ×1.6, assumed | moisture 50%, assumed |  |
| Singhara halwa | Mithai and sweets | 1 recipe: 19.2 g ghee per 100 g of base | ×1.5, assumed | moisture 42%, assumed | yes |
| Therattipal | Mithai and sweets | 2 recipes: 0.4 g ghee per 100 g of base | ×2, assumed | moisture 28%, assumed |  |
| Rasmalai cake | Mithai and sweets | none | does not apply | stated, 1328 g, assumed | yes |
| Gulab jamun cheesecake | Mithai and sweets | none | does not apply | stated, 1432.6 g, assumed | yes |
| Khajur satori | Mithai and sweets | 1 recipe: 3.7 g ghee per 100 g of base | ×2.2, assumed | water + 18% boil-off, assumed | yes |
| Adrak chai | Drinks | none | does not apply | water + 12% boil-off, assumed | yes |
| Elaichi chai | Drinks | none | does not apply | water + 12% boil-off, assumed | yes |
| Black tea | Drinks | none | does not apply | water + 0% boil-off | yes |
| Green tea | Drinks | none | does not apply | water + 0% boil-off | yes |
| Lemon tea | Drinks | none | does not apply | water + 5% boil-off, assumed | yes |
| Black coffee | Drinks | none | does not apply | water + 0% boil-off | yes |
| Coffee with milk | Drinks | none | does not apply | water + 6% boil-off, assumed | yes |
| Kesar milk | Drinks | none | does not apply | water + 6% boil-off, assumed |  |
| Masala milk | Drinks | none | does not apply | water + 12% boil-off, assumed |  |
| Bournvita milk | Drinks | none | does not apply | water + 0% boil-off | yes |
| Horlicks milk | Drinks | none | does not apply | water + 0% boil-off | yes |
| Strawberry shake | Drinks | none | does not apply | water + 0% boil-off | yes |
| Sitafal shake | Drinks | none | does not apply | water + 0% boil-off | yes |
| Oreo shake | Drinks | none | does not apply | water + 0% boil-off | yes |
| Mango juice | Drinks | none | does not apply | water + 0% boil-off |  |
| Orange juice | Drinks | none | does not apply | water + 0% boil-off | yes |
| Mosambi juice | Drinks | none | does not apply | water + 0% boil-off | yes |
| Pomegranate juice | Drinks | none | does not apply | water + 0% boil-off | yes |
| Bel sharbat | Drinks | none | does not apply | water + 0% boil-off | yes |
| Khus sharbat | Drinks | none | does not apply | water + 0% boil-off | yes |
| Amla juice | Drinks | none | does not apply | water + 0% boil-off | yes |
| Mango drink (bottled) | Drinks | none | does not apply | water + 0% boil-off |  |
| Thums Up | Drinks | none | does not apply | water + 0% boil-off |  |
| Limca | Drinks | none | does not apply | water + 0% boil-off |  |
| Sukku kaapi | Drinks | none | does not apply | water + 12% boil-off, assumed | yes |
| Irani chai | Drinks | none | does not apply | water + 32% boil-off, assumed |  |
| Papaya shake | Drinks | none | does not apply | water + 0% boil-off | yes |
| Avocado shake | Drinks | none | does not apply | water + 0% boil-off | yes |
| Anjeer shake | Drinks | none | does not apply | water + 0% boil-off | yes |
| Badam shake | Drinks | none | does not apply | water + 8% boil-off, assumed |  |
| Peanut butter shake | Drinks | none | does not apply | water + 0% boil-off | yes |
| Dry fruit shake | Drinks | none | does not apply | water + 0% boil-off | yes |
| Apple shake | Drinks | none | does not apply | water + 0% boil-off | yes |
| Cold coco | Drinks | none | does not apply | water + 6% boil-off, assumed | yes |
| Masala coke | Drinks | none | does not apply | water + 0% boil-off | yes |
| Carrot juice | Drinks | none | does not apply | water + 0% boil-off | yes |
| Pineapple juice | Drinks | none | does not apply | water + 0% boil-off | yes |
| Grape juice | Drinks | none | does not apply | water + 0% boil-off | yes |
| Apple juice | Drinks | none | does not apply | water + 0% boil-off | yes |
| ABC juice | Drinks | none | does not apply | water + 0% boil-off | yes |
| Guava juice | Drinks | none | does not apply | water + 0% boil-off | yes |
| Lauki juice | Drinks | none | does not apply | water + 0% boil-off | yes |
| Karela juice | Drinks | none | does not apply | water + 0% boil-off | yes |
| Jamun juice | Drinks | none | does not apply | water + 0% boil-off | yes |
| Imli sharbat | Drinks | none | does not apply | water + 0% boil-off | yes |
| Ragi ambli | Drinks | none | does not apply | water + 6% boil-off, assumed | yes |
| Barley water | Drinks | none | does not apply | water + 20% boil-off, assumed | yes |
| Jeera water | Drinks | none | does not apply | water + 0% boil-off | yes |
| Falsa sharbat | Drinks | none | does not apply | water + 0% boil-off | yes |
| Whey protein shake | Drinks | none | does not apply | water + 0% boil-off | yes |
| Mango | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Papaya | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Chikoo | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Sitafal | Fruit and plain foods | none | does not apply | water + 0% boil-off | yes |
| Guava | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Jamun | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Litchi | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Ber | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Amla | Fruit and plain foods | none | does not apply | water + 0% boil-off | yes |
| Star fruit | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Jackfruit (ripe) | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Pomegranate | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Watermelon | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Pineapple | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Grapes | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Strawberries | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Pear | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Peach | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Plum | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Kiwi | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Fresh fig | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Almonds | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Cashews | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Pistachios | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Walnuts | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Peanuts (roasted) | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Raisins | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Dates | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Dried figs | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Mixed dry fruits | Fruit and plain foods | none | does not apply | water + 0% boil-off | yes |
| Fresh coconut | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Paneer (plain) | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Tofu | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Sprouted moong | Fruit and plain foods | none | does not apply | water + 0% boil-off | yes |
| Popcorn (plain) | Fruit and plain foods | none | does not apply | water + 0% boil-off | yes |
| Mishri | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Cheese slice | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Boiled egg | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Milk (whole) | Fruit and plain foods | none | does not apply | water + 0% boil-off | yes |
| Sweet corn (boiled) | Fruit and plain foods | none | does not apply | water + 0% boil-off | yes |
| Honey | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Sugar | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| White bread | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Brown bread | Fruit and plain foods | none | does not apply | water + 0% boil-off | yes |
| Cucumber | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Brown rice | Fruit and plain foods | none | does not apply | water + 0% boil-off |  |
| Boiled chicken | Fruit and plain foods | none | does not apply | water + 0% boil-off | yes |
| Parle-G | Packaged snacks | none | does not apply | moisture 2%, assumed | yes |
| Marie biscuit | Packaged snacks | none | does not apply | moisture 2%, assumed | yes |
| Good Day biscuit | Packaged snacks | none | does not apply | moisture 2%, assumed | yes |
| Bourbon biscuit | Packaged snacks | none | does not apply | moisture 1.5%, assumed | yes |
| Hide & Seek | Packaged snacks | none | does not apply | moisture 1.5%, assumed | yes |
| Monaco biscuit | Packaged snacks | none | does not apply | moisture 2.5%, assumed | yes |
| Krackjack | Packaged snacks | none | does not apply | moisture 2.5%, assumed | yes |
| Jeera biscuit | Packaged snacks | none | does not apply | moisture 2%, assumed | yes |
| Lay’s Magic Masala | Packaged snacks | none | does not apply | moisture 1.8%, assumed | yes |
| Kurkure | Packaged snacks | none | does not apply | moisture 2%, assumed | yes |
| Bingo Mad Angles | Packaged snacks | none | does not apply | moisture 2%, assumed | yes |
| Amla candy | Packaged snacks | none | does not apply | moisture 13%, assumed | yes |
| Dairy Milk | Packaged snacks | none | does not apply | moisture 1.5%, assumed | yes |
| Poppins | Packaged snacks | none | does not apply | moisture 1.3%, assumed | yes |
| Cream roll | Packaged snacks | none | does not apply | moisture 20%, assumed | yes |
| Churan goli | Packaged snacks | none | does not apply | moisture 3%, assumed | yes |
| Toast with butter | Street food and chaat | none | does not apply | water + 0% boil-off | yes |
| French fries | Street food and chaat | none | does not apply | water + 0% boil-off |  |
| Ragda | Street food and chaat | none | does not apply | water + 14% boil-off, assumed | yes |
| Cheese Maggi | Street food and chaat | 2 recipes: 2.8 g sunflower oil per 100 g of base | ×1.6, assumed | water + 20% boil-off, assumed |  |
| Egg Maggi | Street food and chaat | 2 recipes: 1.8 g sunflower oil per 100 g of base | ×1.7, assumed | water + 20% boil-off, assumed | yes |
| Paneer tikka sandwich | Street food and chaat | none | does not apply | stated, 178.6 g, assumed | yes |
| Grilled sandwich | Street food and chaat | none | does not apply | stated, 259.2 g, assumed | yes |
| Chicken shawarma | Street food and chaat | 1 recipe: 1.4 g sunflower oil per 100 g of base | ×1.7, assumed | water + 18% boil-off, assumed | yes |
| Paneer pizza | Street food and chaat | none | does not apply | water + 12% boil-off, assumed | yes |
| Bhutta | Street food and chaat | none | does not apply | stated, 95.3 g, assumed | yes |
| Shakarkandi chaat | Street food and chaat | 2 recipes: 2.8 g ghee per 100 g of base | ×2, assumed | water + 15% boil-off, assumed | yes |
| Mixed vegetable pakora | Street food and chaat | fried: total fat 22.3% (published figures) | highest figure, 29% | moisture 36%, assumed | yes |
| Tofu bhurji | Street food and chaat | 2 recipes: 4.4 g sunflower oil per 100 g of base | ×2, assumed | water + 18% boil-off, assumed | yes |
| Poha cutlet | Street food and chaat | fried: total fat 13% (published figures) | highest figure, 18% | moisture 47%, assumed | yes |
| Paneer burger | Street food and chaat | 2 recipes: 2.6 g sunflower oil per 100 g of base | ×1.9, assumed | water + 10% boil-off, assumed | yes |
| Bombay toast | Street food and chaat | 2 recipes: 5.8 g butter per 100 g of base | ×1.7, assumed | water + 12% boil-off, assumed |  |
| Chole tikki | Street food and chaat | none | does not apply | stated, 317 g | yes |
| Kachori chaat | Street food and chaat | none | does not apply | stated, 260 g | yes |
| Meetha paan | Street food and chaat | none | does not apply | stated, 82.3 g | yes |
| Ice gola | Street food and chaat | none | does not apply | water + 0% boil-off | yes |
| Paneer frankie | Street food and chaat | 2 recipes: 5.7 g sunflower oil per 100 g of base | ×1.6, assumed | water + 20% boil-off, assumed | yes |
| Cheese frankie | Street food and chaat | none | does not apply | stated, 208 g | yes |
| Crispy fried chicken | Street food and chaat | fried: total fat 14% (published figures) | highest figure, 19% | moisture 48%, assumed | yes |
| Veg pizza (homemade) | Street food and chaat | none | does not apply | water + 16% boil-off, assumed | yes |
| Bread pizza cups | Street food and chaat | 1 recipe: 1.9 g sunflower oil per 100 g of base | ×2, assumed | water + 16% boil-off, assumed | yes |
| Corn sandwich | Street food and chaat | 2 recipes: 9.6 g butter per 100 g of base | ×1.6, assumed | water + 14% boil-off, assumed | yes |
| Veg club sandwich | Street food and chaat | 1 recipe: 3.7 g butter per 100 g of base | ×1.5, assumed | water + 10% boil-off, assumed | yes |
| Chicken club sandwich | Street food and chaat | 1 recipe: 5.4 g butter per 100 g of base | ×1.5, assumed | water + 14% boil-off, assumed | yes |
| Egg chaat | Street food and chaat | none | does not apply | water + 0% boil-off | yes |
| Falafel | Street food and chaat | fried: total fat 14% (published figures) | highest figure, 19% | moisture 38%, assumed | yes |
| Paneer cutlet | Street food and chaat | 2 recipes: 14.2 g sunflower oil per 100 g of base | ×1.5, assumed | water + 20% boil-off, assumed | yes |
| Sweet potato tikki | Street food and chaat | 2 recipes: 6.5 g sunflower oil per 100 g of base | ×1.6, assumed | water + 18% boil-off, assumed | yes |
| Potato wedges | Street food and chaat | 2 recipes: 6 g sunflower oil per 100 g of base | ×2.2, assumed | water + 32% boil-off, assumed | yes |
| Garlic bread | Street food and chaat | none | does not apply | water + 14% boil-off, assumed | yes |
| Chicken burger (homemade) | Street food and chaat | 2 recipes: 4.2 g sunflower oil per 100 g of base | ×1.7, assumed | water + 16% boil-off, assumed | yes |
| Grilled dosa sandwich | Street food and chaat | 1 recipe: 1.9 g sunflower oil per 100 g of base | ×2, assumed | water + 20% boil-off, assumed | yes |
| Choris pao | Street food and chaat | none | does not apply | water + 18% boil-off, assumed | yes |
| Chicken baida roti | Street food and chaat | 1 recipe: 8.6 g sunflower oil per 100 g of base | ×1.7, assumed | water + 20% boil-off, assumed | yes |
| Mutton kathi roll | Street food and chaat | none | does not apply | stated, 218 g | yes |
| Kheema ghotala | Street food and chaat | 1 recipe: 4.3 g butter per 100 g of base | ×2, assumed | stated, 230 g, assumed | yes |
| Soyabean curry | Curries from across India | none | does not apply | water + 10% boil-off, assumed | yes |
| Gutti vankaya | Curries from across India | 2 recipes: 5.7 g sunflower oil per 100 g of base | ×1.7, assumed | water + 24% boil-off, assumed | yes |
| Bendakaya pulusu | Curries from across India | 2 recipes: 4.7 g sunflower oil per 100 g of base | ×1.8, assumed | water + 22% boil-off, assumed | yes |
| Mutton chukka | Curries from across India | 2 recipes: 10.4 g sunflower oil per 100 g of base | ×1.6, assumed | water + 38% boil-off, assumed | yes |
| Kerala beef fry | Curries from across India | 2 recipes: 4.7 g coconut oil per 100 g of base | ×1.6, assumed | water + 40% boil-off, assumed |  |
| Beef curry | Curries from across India | 1 recipe: 3.6 g sunflower oil per 100 g of base | ×1.7, assumed | water + 24% boil-off, assumed | yes |
| Meen pollichathu | Curries from across India | 2 recipes: 5.4 g coconut oil per 100 g of base | ×1.7, assumed | water + 24% boil-off, assumed | yes |
| Nethili fry | Curries from across India | fried: total fat 17% (published figures) | highest figure, 23% | moisture 46%, assumed | yes |
| Natu kodi pulusu | Curries from across India | 2 recipes: 3.2 g groundnut oil per 100 g of base | ×1.7, assumed | water + 25% boil-off, assumed | yes |
| Chepala pulusu | Curries from across India | 2 recipes: 6.1 g sesame oil per 100 g of base | ×1.6, assumed | water + 22% boil-off, assumed | yes |
| Fish curry | Curries from across India | 2 recipes: 4.8 g mustard oil per 100 g of base | ×1.7, assumed | water + 18% boil-off, assumed | yes |
| Royyala vepudu | Curries from across India | 2 recipes: 5 g sunflower oil per 100 g of base | ×2, assumed | water + 30% boil-off, assumed | yes |
| Mutton kuzhambu | Curries from across India | 2 recipes: 3.4 g sesame oil per 100 g of base | ×1.7, assumed | water + 25% boil-off, assumed | yes |
| Kozhi varuval | Curries from across India | 1 recipe: 7.5 g sunflower oil per 100 g of base | ×1.6, assumed | water + 34% boil-off, assumed | yes |
| Ennegayi | Curries from across India | 2 recipes: 6.1 g groundnut oil per 100 g of base | ×1.7, assumed | water + 25% boil-off, assumed |  |
| Kori gassi | Curries from across India | 2 recipes: 3.6 g coconut oil per 100 g of base | ×1.6, assumed | water + 20% boil-off, assumed | yes |
| Kori rotti | Curries from across India | none | does not apply | stated, 315 g | yes |
| Pandi curry | Curries from across India | 2 recipes: 0.5 g sunflower oil per 100 g of base | ×2, assumed | water + 30% boil-off, assumed | yes |
| Kappa puzhukku | Curries from across India | 1 recipe: 2.6 g coconut oil per 100 g of base | ×1.7, assumed | water + 6% boil-off | yes |
| Pork vindaloo | Curries from across India | 1 recipe: 2.7 g sunflower oil per 100 g of base | ×2, assumed | water + 30% boil-off, assumed | yes |
| Sorpotel | Curries from across India | 2 recipes: 1.4 g sunflower oil per 100 g of base | ×2, assumed | water + 32% boil-off, assumed | yes |
| Prawn balchao | Curries from across India | 2 recipes: 9.4 g sunflower oil per 100 g of base | ×1.6, assumed | water + 38% boil-off, assumed | yes |
| Ros omelette | Curries from across India | none | does not apply | water + 0% boil-off | yes |
| Patra ni machhi | Curries from across India | none | does not apply | water + 14% boil-off, assumed | yes |
| Salli boti | Curries from across India | 2 recipes: 5.1 g sunflower oil per 100 g of base | ×1.6, assumed | water + 38% boil-off, assumed | yes |
| Salli per eedu | Curries from across India | 1 recipe: 8 g ghee per 100 g of base | ×1.7, assumed | water + 36% boil-off, assumed | yes |
| Bihari chicken curry | Curries from across India | 2 recipes: 10 g mustard oil per 100 g of base | ×1.25, assumed | water + 25% boil-off, assumed | yes |
| Champaran mutton | Curries from across India | 1 recipe: 4.4 g mustard oil per 100 g of base | ×2.2, assumed | water + 30% boil-off, assumed | yes |
| Kerala duck roast | Curries from across India | 2 recipes: 2.3 g coconut oil per 100 g of base | ×1.7, assumed | water + 25% boil-off, assumed | yes |
| Tofu curry | Curries from across India | 2 recipes: 5.5 g sunflower oil per 100 g of base | ×1.7, assumed | water + 17% boil-off, assumed |  |
| Palak tofu | Curries from across India | 2 recipes: 3.4 g sunflower oil per 100 g of base | ×1.7, assumed | water + 20% boil-off, assumed | yes |
| Gongura chicken | Curries from across India | 2 recipes: 4 g sunflower oil per 100 g of base | ×1.6, assumed | water + 20% boil-off, assumed | yes |
| Gongura mutton | Curries from across India | 1 recipe: 1.3 g sunflower oil per 100 g of base | ×2, assumed | water + 25% boil-off, assumed | yes |
| Kerala chicken stew | Curries from across India | 2 recipes: 1.5 g coconut oil per 100 g of base | ×1.8, assumed | water + 15% boil-off, assumed | yes |
| Kerala mutton stew | Curries from across India | 2 recipes: 1.1 g coconut oil per 100 g of base | ×1.8, assumed | water + 18% boil-off, assumed |  |
| Prawn roast | Curries from across India | 1 recipe: 12.3 g coconut oil per 100 g of base | ×1.3, assumed | water + 25% boil-off, assumed | yes |
| Prawn ghee roast | Curries from across India | 2 recipes: 12 g ghee per 100 g of base | ×1.4, assumed | water + 25% boil-off, assumed | yes |
| Squid fry | Curries from across India | 1 recipe: 3.7 g sunflower oil per 100 g of base | ×1.6, assumed | water + 32% boil-off, assumed | yes |
| Squid ghee roast | Curries from across India | 1 recipe: 8.3 g ghee per 100 g of base | ×1.5, assumed | water + 32% boil-off, assumed | yes |
| Sura puttu | Curries from across India | 2 recipes: 4.5 g sunflower oil per 100 g of base | ×1.7, assumed | water + 22% boil-off, assumed | yes |
| Rava fish fry | Curries from across India | 2 recipes: 9.1 g sunflower oil per 100 g of base | ×1.5, assumed | water + 20% boil-off, assumed | yes |
| Goan prawn curry | Curries from across India | 2 recipes: 1.9 g coconut oil per 100 g of base | ×1.9, assumed | water + 15% boil-off, assumed | yes |
| Tisrya sukka | Curries from across India | 2 recipes: 7.4 g sunflower oil per 100 g of base | ×1.6, assumed | water + 20% boil-off, assumed | yes |
| Pakhala | Odia, Assamese and Northeast | 2 recipes: 0.6 g mustard oil per 100 g of base | ×2, assumed | water + 0% boil-off | yes |
| Santula | Odia, Assamese and Northeast | 2 recipes: 1.9 g mustard oil per 100 g of base | ×2, assumed | water + 15% boil-off, assumed | yes |
| Macha besara | Odia, Assamese and Northeast | 2 recipes: 5.6 g mustard oil per 100 g of base | ×1.6, assumed | water + 15% boil-off, assumed | yes |
| Dahibara aloodum | Odia, Assamese and Northeast | none | does not apply | water + 0% boil-off | yes |
| Masor tenga | Odia, Assamese and Northeast | 2 recipes: 2.3 g mustard oil per 100 g of base | ×2, assumed | water + 15% boil-off, assumed | yes |
| Khar | Odia, Assamese and Northeast | 2 recipes: 4.9 g mustard oil per 100 g of base | ×2, assumed | water + 22% boil-off, assumed | yes |
| Pork with bamboo shoot | Odia, Assamese and Northeast | none | does not apply | water + 38% boil-off, assumed | yes |
| Smoked pork (Naga) | Odia, Assamese and Northeast | none | does not apply | water + 45% boil-off, assumed | yes |
| Jadoh | Odia, Assamese and Northeast | 2 recipes: 2.3 g mustard oil per 100 g of base | ×2, assumed | moisture 58%, assumed | yes |
| Eromba | Odia, Assamese and Northeast | none | does not apply | water + 6% boil-off, assumed | yes |
| Singju | Odia, Assamese and Northeast | none | does not apply | water + 0% boil-off | yes |
| Galho | Odia, Assamese and Northeast | none | does not apply | water + 14% boil-off, assumed | yes |
| Sel roti | Odia, Assamese and Northeast | fried: total fat 20% (published figures) | highest figure, 25% | moisture 24%, assumed |  |
| Gundruk soup | Odia, Assamese and Northeast | 2 recipes: 3 g mustard oil per 100 g of base | ×2, assumed | water + 12% boil-off, assumed | yes |
| Phagshapa | Odia, Assamese and Northeast | 2 recipes: 0.8 g mustard oil per 100 g of base | ×2, assumed | water + 30% boil-off, assumed | yes |
| Aloo pitika | Odia, Assamese and Northeast | 2 recipes: 2.4 g mustard oil per 100 g of base | ×2, assumed | water + 3% boil-off, assumed | yes |
| Chicken thukpa | Odia, Assamese and Northeast | 1 recipe: 3 g sunflower oil per 100 g of base | ×1.5, assumed | water + 12% boil-off, assumed | yes |
| Sha phaley | Odia, Assamese and Northeast | fried: total fat 15% (published figures) | highest figure, 20% | moisture 38%, assumed |  |
| Kanika | Odia, Assamese and Northeast | none | does not apply | water + 14% boil-off, assumed |  |
| Mudhi mansa | Odia, Assamese and Northeast | none | does not apply | stated, 255 g | yes |
| Chamthong | Odia, Assamese and Northeast | none | does not apply | water + 12% boil-off, assumed | yes |
| Thatte idli | South Indian tiffin | none | does not apply | moisture 57%, assumed |  |
| Ragi idli | South Indian tiffin | none | does not apply | moisture 57%, assumed |  |
| Mini idli sambar | South Indian tiffin | none | does not apply | stated, 266 g | yes |
| Rasam vada | South Indian tiffin | none | does not apply | stated, 255 g | yes |
| Onion dosa | South Indian tiffin | none | does not apply | stated, 131.1 g, assumed | yes |
| Onion rava dosa | South Indian tiffin | 2 recipes: 5.6 g sunflower oil per 100 g of base | ×1.7, assumed | moisture 44%, assumed | yes |
| Jackfruit chips | South Indian tiffin | fried: total fat 36% (published figures) | highest figure, 41% | moisture 3%, assumed | yes |
| Seedai | South Indian tiffin | fried: total fat 26% (published figures) | highest figure, 32% | moisture 4%, assumed | yes |
| Achappam | South Indian tiffin | fried: total fat 28% (published figures) | highest figure, 35% | moisture 4%, assumed | yes |
| Kuzhalappam | South Indian tiffin | fried: total fat 24% (published figures) | highest figure, 30% | moisture 5%, assumed | yes |
| Kotte kadubu | South Indian tiffin | none | does not apply | moisture 57%, assumed | yes |
| Ammini kozhukattai | South Indian tiffin | 1 recipe: 4.9 g coconut oil per 100 g of base | ×1.7, assumed | moisture 54%, assumed | yes |
| Sarva pindi | South Indian tiffin | 1 recipe: 7 g sunflower oil per 100 g of base | ×1.7, assumed | moisture 33%, assumed | yes |
| Jini dosa | South Indian tiffin | none | does not apply | stated, 209 g, assumed | yes |
| Pizza dosa | South Indian tiffin | none | does not apply | stated, 175.8 g, assumed | yes |
| Cone dosa | South Indian tiffin | none | does not apply | stated, 67 g | yes |
| Mirchi bajji | South Indian tiffin | fried: total fat 16% (published figures) | highest figure, 22% | moisture 52%, assumed | yes |
| Egg dosa | South Indian tiffin | 1 recipe: 8.6 g sunflower oil per 100 g of base | ×1.6, assumed | water + 18% boil-off, assumed | yes |
| Chicken keema dosa | South Indian tiffin | 1 recipe: 4.7 g sunflower oil per 100 g of base | ×1.6, assumed | water + 25% boil-off, assumed | yes |
| Podi dosa | South Indian tiffin | 1 recipe: 5.3 g sesame oil per 100 g of base | ×2, assumed | stated, 95 g | yes |
| Wheat dosa | South Indian tiffin | 2 recipes: 6.3 g sunflower oil per 100 g of base | ×1.7, assumed | as eaten -25.3%, assumed | yes |
| Sakinalu | South Indian tiffin | fried: total fat 18% (published figures) | highest figure, 24% | moisture 4% |  |
| Pulissery | Sambar, rasam and sides | 1 recipe: 2.5 g coconut oil per 100 g of base | ×2, assumed | water + 8% boil-off, assumed | yes |
| Kaalan | Sambar, rasam and sides | 2 recipes: 1.7 g coconut oil per 100 g of base | ×2, assumed | water + 25% boil-off, assumed |  |
| Kosambari | Sambar, rasam and sides | 2 recipes: 3.2 g sunflower oil per 100 g of base | ×2, assumed | water + 0% boil-off | yes |
| Gongura pachadi | Sambar, rasam and sides | 2 recipes: 30.8 g sesame oil per 100 g of base | ×1.4, assumed | water + 30% boil-off, assumed | yes |
| Gongura pappu | Sambar, rasam and sides | 2 recipes: 2.2 g sunflower oil per 100 g of base | ×1.8, assumed | water + 13% boil-off, assumed | yes |
| Dondakaya fry | Sambar, rasam and sides | 2 recipes: 8.3 g sunflower oil per 100 g of base | ×1.8, assumed | water + 35% boil-off, assumed |  |
| Allam pachadi | Sambar, rasam and sides | 2 recipes: 18.6 g sunflower oil per 100 g of base | ×1.6, assumed | water + 14% boil-off, assumed | yes |
| Pachi pulusu | Sambar, rasam and sides | 2 recipes: 0.7 g sunflower oil per 100 g of base | ×2, assumed | water + 0% boil-off | yes |
| Pepper rasam | Sambar, rasam and sides | 2 recipes: 2.2 g sunflower oil per 100 g of base | ×2, assumed | water + 14% boil-off, assumed | yes |
| Mudda pappu | Sambar, rasam and sides | none | does not apply | water + 6% boil-off, assumed | yes |
| Horse gram rasam | Sambar, rasam and sides | 2 recipes: 1.5 g sunflower oil per 100 g of base | ×1.8, assumed | water + 18% boil-off, assumed | yes |
| Keerai masiyal | Sambar, rasam and sides | 2 recipes: 4.7 g sunflower oil per 100 g of base | ×1.8, assumed | water + 18% boil-off, assumed | yes |
| Theeyal | Sambar, rasam and sides | 2 recipes: 7.5 g coconut oil per 100 g of base | ×1.5, assumed | water + 22% boil-off, assumed | yes |
| Injipuli | Sambar, rasam and sides | 2 recipes: 18.5 g sesame oil per 100 g of base | ×1.3, assumed | moisture 45%, assumed | yes |
| Vellarikka kichadi | Sambar, rasam and sides | 2 recipes: 1.7 g coconut oil per 100 g of base | ×1.6, assumed | water + 8% boil-off, assumed | yes |
| Beetroot pachadi | Sambar, rasam and sides | 1 recipe: 1.2 g coconut oil per 100 g of base | ×1.8, assumed | water + 8% boil-off, assumed | yes |
| Pineapple gojju | Sambar, rasam and sides | 1 recipe: 2.5 g coconut oil per 100 g of base | ×1.6, assumed | water + 20% boil-off, assumed | yes |
| Tomato gojju | Sambar, rasam and sides | 1 recipe: 2.1 g sunflower oil per 100 g of base | ×1.8, assumed | water + 25% boil-off, assumed | yes |
| Ambur biryani | Biryani and pulao | 1 recipe: 5 g sunflower oil per 100 g of base | ×1.6, assumed | moisture 62%, assumed | yes |
| Thalassery biryani | Biryani and pulao | 2 recipes: 3.5 g ghee per 100 g of base | ×1.6, assumed | moisture 62%, assumed | yes |
| Dindigul biryani | Biryani and pulao | 1 recipe: 6.2 g ghee per 100 g of base | ×1.5, assumed | moisture 60%, assumed | yes |
| Tawa pulao | Biryani and pulao | 2 recipes: 4.6 g butter per 100 g of base | ×1.7, assumed | water + 22% boil-off, assumed |  |
| Donne biryani | Biryani and pulao | 1 recipe: 2.2 g sunflower oil per 100 g of base | ×2, assumed | water + 14% boil-off, assumed | yes |
| Kappa biryani | Biryani and pulao | 1 recipe: 2.1 g coconut oil per 100 g of base | ×1.8, assumed | water + 18% boil-off, assumed | yes |
| Egg pulao | Biryani and pulao | 2 recipes: 2.4 g sunflower oil per 100 g of base | ×1.7, assumed | water + 14% boil-off, assumed | yes |
| Berry pulao | Biryani and pulao | 1 recipe: 1.9 g ghee per 100 g of base | ×2, assumed | water + 13% boil-off, assumed | yes |
| Rice kanji | South Indian rice | none | does not apply | water + 0% boil-off | yes |
| Egg noodles | Indo-Chinese | 2 recipes: 3.7 g sunflower oil per 100 g of base | ×1.7, assumed | water + 8% boil-off, assumed | yes |
| Egg fried rice | Indo-Chinese | 2 recipes: 3.5 g sunflower oil per 100 g of base | ×1.7, assumed | water + 10% boil-off, assumed | yes |
| Burnt garlic fried rice | Indo-Chinese | 2 recipes: 3.7 g sesame oil per 100 g of base | ×1.6, assumed | water + 10% boil-off, assumed |  |
| Singapore noodles | Indo-Chinese | 2 recipes: 2.7 g sunflower oil per 100 g of base | ×1.7, assumed | water + 8% boil-off, assumed | yes |
| Chicken spring roll | Indo-Chinese | fried: total fat 11.4% (published figures) | highest figure, 15% | moisture 50%, assumed | yes |
| Lemon coriander soup | Indo-Chinese | 2 recipes: 0.9 g sunflower oil per 100 g of base | ×2, assumed | water + 14% boil-off, assumed | yes |
| Dragon chicken | Indo-Chinese | 2 recipes: 5.8 g sunflower oil per 100 g of base | ×1.6, assumed | water + 22% boil-off, assumed | yes |
| Dragon paneer | Indo-Chinese | 2 recipes: 7.9 g sunflower oil per 100 g of base | ×1.6, assumed | water + 14% boil-off, assumed | yes |
| Afghani momos | Indo-Chinese | none | does not apply | stated, 284.2 g, assumed | yes |
| Tomato soup | Indo-Chinese | 2 recipes: 2.1 g butter per 100 g of base | ×1.8, assumed | water + 18% boil-off, assumed | yes |
| Soya manchurian | Indo-Chinese | 2 recipes: 6.3 g sunflower oil per 100 g of base | ×1.6, assumed | water + 20% boil-off, assumed | yes |
| Chilli potato | Indo-Chinese | 2 recipes: 10.6 g sunflower oil per 100 g of base | ×1.7, assumed | water + 28% boil-off, assumed | yes |
| Fried wonton | Indo-Chinese | fried: total fat 14% (published figures) | highest figure, 19% | moisture 40%, assumed | yes |
| Honey chilli cauliflower | Indo-Chinese | 2 recipes: 7.6 g sunflower oil per 100 g of base | ×1.6, assumed | water + 22% boil-off, assumed | yes |
| Schezwan chicken | Indo-Chinese | 1 recipe: 7.5 g sunflower oil per 100 g of base | ×1.4, assumed | water + 20% boil-off, assumed | yes |
| Kung pao chicken | Indo-Chinese | 2 recipes: 13.8 g groundnut oil per 100 g of base | ×1.2, assumed | water + 22% boil-off, assumed | yes |
| Honey garlic chicken | Indo-Chinese | 2 recipes: 11 g sunflower oil per 100 g of base | ×1.6, assumed | water + 22% boil-off, assumed | yes |
| Lemon chicken | Indo-Chinese | 2 recipes: 7.7 g sunflower oil per 100 g of base | ×1.5, assumed | water + 22% boil-off, assumed | yes |
| Crispy vegetables | Indo-Chinese | fried: total fat 13% (published figures) | highest figure, 18% | moisture 50%, assumed | yes |
| Mushroom fried rice | Indo-Chinese | 2 recipes: 3.2 g sesame oil per 100 g of base | ×1.8, assumed | water + 12% boil-off, assumed | yes |
| Paneer fried rice | Indo-Chinese | 2 recipes: 2.6 g sunflower oil per 100 g of base | ×1.8, assumed | water + 14% boil-off, assumed | yes |
| Paneer noodles | Indo-Chinese | 1 recipe: 3.1 g sesame oil per 100 g of base | ×1.8, assumed | water + 12% boil-off, assumed | yes |
| Wonton soup | Indo-Chinese | 1 recipe: 0.7 g sesame oil per 100 g of base | ×1.8, assumed | water + 15% boil-off, assumed | yes |
| Veg clear soup | Indo-Chinese | 1 recipe: 1.5 g sunflower oil per 100 g of base | ×1.6, assumed | water + 15% boil-off, assumed | yes |
| Chicken clear soup | Indo-Chinese | none | does not apply | water + 15% boil-off, assumed | yes |
| Chicken sweet corn soup | Indo-Chinese | 2 recipes: 0.1 g sesame oil per 100 g of base | ×3, assumed | water + 12% boil-off, assumed | yes |
| Paneer bhaji | Maharashtrian | 2 recipes: 2.8 g butter per 100 g of base | ×1.8, assumed | water + 22% boil-off, assumed | yes |
| Jain bhaji | Maharashtrian | 1 recipe: 4.7 g butter per 100 g of base | ×1.8, assumed | water + 20% boil-off, assumed | yes |
| Katachi amti | Maharashtrian | 2 recipes: 2.9 g sunflower oil per 100 g of base | ×1.8, assumed | water + 14% boil-off, assumed | yes |
| Aluchi bhaji | Maharashtrian | 2 recipes: 2.6 g sunflower oil per 100 g of base | ×1.8, assumed | water + 20% boil-off, assumed |  |
| Pandhra rassa | Maharashtrian | 1 recipe: 1.4 g ghee per 100 g of base | ×1.8, assumed | water + 15% boil-off, assumed | yes |
| Tambda rassa | Maharashtrian | 2 recipes: 4.8 g groundnut oil per 100 g of base | ×1.8, assumed | water + 22% boil-off, assumed | yes |
| Malvani chicken | Maharashtrian | 2 recipes: 4.5 g sunflower oil per 100 g of base | ×1.6, assumed | water + 20% boil-off, assumed | yes |
| Vade (Malvani) | Maharashtrian | fried: total fat 16% (published figures) | highest figure, 21% | moisture 27%, assumed | yes |
| Kombdi vade | Maharashtrian | none | does not apply | stated, 348 g | yes |
| Bombil fry | Maharashtrian | fried: total fat 13% (published figures) | highest figure, 18% | moisture 54%, assumed | yes |
| Pomfret fry | Maharashtrian | 2 recipes: 10.5 g sunflower oil per 100 g of base | ×1.7, assumed | water + 24% boil-off, assumed | yes |
| Prawn koliwada | Maharashtrian | fried: total fat 13% (published figures) | highest figure, 18% | moisture 50%, assumed | yes |
| Saoji chicken | Maharashtrian | 1 recipe: 5.5 g sunflower oil per 100 g of base | ×1.7, assumed | water + 20% boil-off, assumed | yes |
| Tarri poha | Maharashtrian | 1 recipe: 3.1 g sunflower oil per 100 g of base | ×1.8, assumed | water + 14% boil-off, assumed | yes |
| Patodi | Maharashtrian | 1 recipe: 3.5 g sunflower oil per 100 g of base | ×2, assumed | water + 12% boil-off, assumed | yes |
| Patwadi rassa | Maharashtrian | 1 recipe: 4 g sunflower oil per 100 g of base | ×1.8, assumed | water + 18% boil-off, assumed | yes |
| Kakdi koshimbir | Maharashtrian | 2 recipes: 1.7 g ghee per 100 g of base | ×2, assumed | water + 0% boil-off | yes |
| Metkut | Maharashtrian | none | does not apply | moisture 5%, assumed | yes |
| Metkut bhaat | Maharashtrian | none | does not apply | stated, 202 g | yes |
| Dadpe pohe | Maharashtrian | 2 recipes: 3.9 g sunflower oil per 100 g of base | ×1.8, assumed | water + 0% boil-off |  |
| Ghavan | Maharashtrian | 2 recipes: 4.7 g sunflower oil per 100 g of base | ×1.7, assumed | moisture 55%, assumed | yes |
| Amboli | Maharashtrian | 1 recipe: 3.1 g sunflower oil per 100 g of base | ×1.7, assumed | moisture 52%, assumed | yes |
| Narali bhaat | Maharashtrian | 2 recipes: 5.3 g ghee per 100 g of base | ×1.6, assumed | moisture 42%, assumed |  |
| Sabudana thalipeeth | Maharashtrian | 2 recipes: 5.9 g ghee per 100 g of base | ×1.7, assumed | water + 18% boil-off, assumed | yes |
| Tandalachi ukad | Maharashtrian | 2 recipes: 4.4 g sunflower oil per 100 g of base | ×1.8, assumed | water + 12% boil-off, assumed | yes |
| Tandalachi bhakri | Maharashtrian | none | does not apply | moisture 38%, assumed | yes |
| Varan | Maharashtrian | 1 recipe: 1.4 g ghee per 100 g of base | ×2.2, assumed | water + 10% boil-off, assumed | yes |
| Palak pithla | Maharashtrian | none | does not apply | stated, 204.3 g, assumed | yes |
| Oats porridge with milk | Oats, eggs and salads | none | does not apply | water + 0% boil-off | yes |
| Masala oats | Oats, eggs and salads | 2 recipes: 1.3 g sunflower oil per 100 g of base | ×1.7, assumed | water + 8% boil-off, assumed |  |
| Oats upma | Oats, eggs and salads | 2 recipes: 4.4 g sunflower oil per 100 g of base | ×1.7, assumed | water + 15% boil-off, assumed | yes |
| Oats chilla | Oats, eggs and salads | 2 recipes: 4.6 g sunflower oil per 100 g of base | ×1.7, assumed | water + 25% boil-off, assumed |  |
| Oats dosa | Oats, eggs and salads | 2 recipes: 8.8 g sunflower oil per 100 g of base | ×1.7, assumed | as eaten -47.8%, assumed | yes |
| Oats idli | Oats, eggs and salads | 2 recipes: 2.6 g sunflower oil per 100 g of base | ×1.7, assumed | water + 5% boil-off, assumed |  |
| Overnight oats | Oats, eggs and salads | none | does not apply | water + 0% boil-off | yes |
| Chia pudding | Oats, eggs and salads | none | does not apply | water + 0% boil-off | yes |
| Granola | Oats, eggs and salads | none | does not apply | moisture 6% | yes |
| Muesli with milk | Oats, eggs and salads | none | does not apply | water + 0% boil-off | yes |
| Cornflakes with milk | Oats, eggs and salads | none | does not apply | water + 0% boil-off | yes |
| Quinoa pulao | Oats, eggs and salads | 2 recipes: 2.6 g sunflower oil per 100 g of base | ×1.7, assumed | water + 15% boil-off, assumed |  |
| Quinoa upma | Oats, eggs and salads | 2 recipes: 1.8 g sunflower oil per 100 g of base | ×1.7, assumed | water + 15% boil-off, assumed |  |
| Millet upma | Oats, eggs and salads | 2 recipes: 4.4 g sunflower oil per 100 g of base | ×1.7, assumed | water + 13% boil-off, assumed | yes |
| Millet pongal | Oats, eggs and salads | 2 recipes: 2.5 g sunflower oil per 100 g of base | ×1.7, assumed | water + 8% boil-off, assumed | yes |
| Fried egg | Oats, eggs and salads | 1 recipe: 5.4 g sunflower oil per 100 g of base | ×1.7, assumed | water + 8% boil-off, assumed | yes |
| Cheese omelette | Oats, eggs and salads | 2 recipes: 2.4 g sunflower oil per 100 g of base | ×1.7, assumed | water + 12% boil-off, assumed | yes |
| Egg white omelette | Oats, eggs and salads | 2 recipes: 3.7 g sunflower oil per 100 g of base | ×1.7, assumed | water + 15% boil-off, assumed | yes |
| Peanut butter toast | Oats, eggs and salads | none | does not apply | water + 0% boil-off | yes |
| Peanut butter banana sandwich | Oats, eggs and salads | none | does not apply | water + 0% boil-off |  |
| Avocado toast | Oats, eggs and salads | none | does not apply | water + 0% boil-off | yes |
| Malai toast | Oats, eggs and salads | none | does not apply | water + 0% boil-off | yes |
| Jam toast | Oats, eggs and salads | none | does not apply | water + 0% boil-off |  |
| Rajma salad | Oats, eggs and salads | none | does not apply | water + 0% boil-off | yes |
| Chickpea salad | Oats, eggs and salads | none | does not apply | water + 0% boil-off | yes |
| Chicken salad | Oats, eggs and salads | none | does not apply | water + 12% boil-off, assumed | yes |
| Grilled chicken | Oats, eggs and salads | 1 recipe: 6.3 g sunflower oil per 100 g of base | ×1.7, assumed | water + 27% boil-off, assumed | yes |
| Grilled fish | Oats, eggs and salads | 2 recipes: 1.5 g sunflower oil per 100 g of base | ×1.7, assumed | water + 22% boil-off, assumed | yes |
| Tuna sandwich | Oats, eggs and salads | none | does not apply | water + 0% boil-off | yes |
| Bun parotta | Breads | 1 recipe: 10.5 g sunflower oil per 100 g of base | ×1.5, assumed | water + 14% boil-off, assumed | yes |
| Egg parotta | Breads | 1 recipe: 6.2 g sunflower oil per 100 g of base | ×1.6, assumed | water + 22% boil-off, assumed | yes |
| Paneer pav bhaji | Plates | as in its parts | as in its parts | stated, 394 g | yes |
| Jain pav bhaji | Plates | as in its parts | as in its parts | stated, 394 g | yes |
| Cheese pav bhaji | Plates | as in its parts | as in its parts | stated, 421 g | yes |
| Chow chow bath | Plates | as in its parts | as in its parts | stated, 280 g | yes |
| Onam sadya | Plates | as in its parts | as in its parts | stated, 731 g | yes |
| Upma pesarattu | Plates | as in its parts | as in its parts | stated, 212 g | yes |
| Neer dosa with chicken curry | Plates | as in its parts | as in its parts | stated, 298 g | yes |
| Kappa meen curry | Plates | as in its parts | as in its parts | stated, 441 g | yes |
| Idli chutney | Plates | as in its parts | as in its parts | stated, 140.8 g | yes |
| Samosa pav | Plates | as in its parts | as in its parts | stated, 113.3 g | yes |
| Bhajji pav | Plates | as in its parts | as in its parts | stated, 113 g | yes |
| Cheese vada pav | Plates | as in its parts | as in its parts | stated, 131.6 g | yes |
| Litti chicken | Plates | as in its parts | as in its parts | stated, 390 g | yes |
| Litti mutton | Plates | as in its parts | as in its parts | stated, 390 g | yes |
| Aloo paratha dahi | Plates | as in its parts | as in its parts | stated, 274 g | yes |
| Bhaji (for pav bhaji) | Maharashtrian | 2 recipes: 2 g butter per 100 g of base | ×2, assumed | as eaten -21%, assumed | yes |
| Mosambi (fruit) | Fruit and plain foods | none | does not apply | water + 0% boil-off | yes |

### As built (1374 dishes)

Per 100 g as eaten at the normal level, and the first serving at each oil level (kcal).

| Dish | kcal | Protein | Carbs | Fat | Serving | Light | Normal | Heavy |
|---|---|---|---|---|---|---|---|---|
| Bhinda nu shaak | 116 | 2.7 | 10.3 | 8.4 | 1 katori (200 ml) 135 g | 111 | 156 | 246 |
| Bharela bhinda | 306 | 7.9 | 14.6 | 25.9 | 1 katori (200 ml) 135 g | 368 | 413 | 505 |
| Ringan nu shaak | 123 | 2.1 | 8.1 | 10.1 | 1 katori (200 ml) 150 g | 131 | 184 | 293 |
| Ringan bateta nu shaak | 93 | 1.6 | 11.6 | 5.2 | 1 katori (200 ml) 132 g | 97 | 123 | 178 |
| Bharela ringan | 213 | 4.9 | 13.5 | 16.6 | 1 katori (200 ml) 110 g | 202 | 234 | 297 |
| Ringan no olo | 93 | 1.5 | 8.9 | 6.4 | 1 katori (200 ml) 195 g | 145 | 182 | 256 |
| Bateta nu sukhu shaak | 115 | 2.0 | 16.6 | 5.0 | 1 katori (200 ml) 130 g | 127 | 150 | 196 |
| Flower nu shaak | 74 | 2.1 | 6.8 | 5.0 | 1 katori (200 ml) 105 g | 57 | 78 | 119 |
| Flower bateta nu shaak | 114 | 2.2 | 9.6 | 8.1 | 1 katori (200 ml) 115 g | 95 | 131 | 203 |
| Kobi nu shaak | 41 | 1.5 | 6.4 | 1.6 | 1 katori (200 ml) 125 g | 44 | 51 | 66 |
| Kobi vatana nu shaak | 87 | 2.2 | 8.5 | 5.5 | 1 katori (200 ml) 128 g | 83 | 112 | 170 |
| Tindora nu shaak | 115 | 1.7 | 7.2 | 9.7 | 1 katori (200 ml) 120 g | 90 | 138 | 234 |
| Guvar nu shaak | 89 | 1.9 | 9.2 | 5.8 | 1 katori (200 ml) 105 g | 69 | 93 | 142 |
| Valor nu shaak | 126 | 2.5 | 10.7 | 8.7 | 1 katori (200 ml) 73 g | 67 | 92 | 144 |
| Fansi nu shaak | 120 | 2.3 | 8.3 | 9.6 | 1 katori (200 ml) 104 g | 87 | 125 | 201 |
| Chora ni sing nu shaak | 113 | 2.5 | 8.0 | 8.4 | 1 katori (200 ml) 87 g | 68 | 98 | 158 |
| Parval nu shaak | 135 | 1.6 | 6.3 | 12.4 | 1 katori (200 ml) 148 g | 123 | 200 | 354 |
| Dudhi nu shaak | 42 | 0.7 | 3.9 | 3.0 | 1 katori (200 ml) 170 g | 51 | 71 | 114 |
| Dudhi chana dal nu shaak | 118 | 4.0 | 14.8 | 5.2 | 1 katori (200 ml) 170 g | 169 | 200 | 260 |
| Turiya or galka nu shaak | 75 | 1.5 | 5.7 | 5.8 | 1 katori (200 ml) 148 g | 76 | 110 | 182 |
| Karela nu shaak | 149 | 2.8 | 14.0 | 10.3 | 1 katori (200 ml) 103 g | 126 | 154 | 211 |
| Bharela karela | 164 | 3.4 | 11.9 | 12.6 | 1 stuffed karela 127 g | 177 | 208 | 270 |
| Kankoda nu shaak | 105 | 1.6 | 7.4 | 8.4 | 1 katori (200 ml) 103 g | 73 | 108 | 178 |
| Kacha kela nu shaak | 212 | 1.4 | 33.8 | 8.2 | 1 katori (200 ml) 114 g | 202 | 242 | 321 |
| Methi bateta nu shaak | 102 | 1.8 | 13.4 | 4.9 | 1 katori (200 ml) 132 g | 107 | 134 | 187 |
| Mix vegetable shaak | 90 | 2.5 | 11.0 | 4.7 | 1 katori (200 ml) 154 g | 111 | 138 | 194 |
| Bharelu shaak | 128 | 2.5 | 12.1 | 8.5 | 1 katori (200 ml) 108 g | 115 | 138 | 182 |
| Undhiyu | 197 | 4.3 | 19.8 | 11.9 | 1 katori (200 ml) 175 g | 282 | 345 | 473 |
| Kobi gajar no sambharo | 81 | 1.7 | 9.4 | 4.8 | 1 katori (200 ml) 127 g | 78 | 103 | 154 |
| Bateta nu rasawalu shaak | 49 | 0.9 | 6.8 | 2.2 | 1 katori (200 ml) 205 g | 81 | 100 | 136 |
| Vatana bateta nu shaak | 55 | 1.7 | 7.9 | 2.2 | 1 katori (200 ml) 205 g | 97 | 113 | 148 |
| Sev tameta nu shaak | 190 | 3.2 | 12.9 | 14.6 | 1 katori (200 ml) 200 g | 307 | 380 | 527 |
| Lasaniya bataka | 89 | 1.5 | 10.8 | 4.9 | 1 katori (200 ml) 160 g | 112 | 143 | 206 |
| Tuvar na lilva nu shaak | 117 | 3.5 | 12.4 | 6.4 | 1 katori (200 ml) 170 g | 157 | 199 | 281 |
| Saragva nu shaak | 83 | 1.8 | 4.7 | 6.6 | 1 katori (200 ml) 205 g | 119 | 170 | 273 |
| Gathiya nu shaak | 99 | 2.4 | 7.5 | 6.9 | 1 katori (200 ml) 200 g | 182 | 197 | 227 |
| Kaju gathiya nu shaak | 142 | 3.0 | 8.8 | 11.1 | 1 katori (200 ml) 200 g | 259 | 283 | 330 |
| Sev dungri nu shaak | 174 | 2.8 | 8.5 | 15.0 | 1 katori (200 ml) 200 g | 259 | 347 | 521 |
| Dahi tikhari | 109 | 3.6 | 6.5 | 8.0 | 1 katori (200 ml) 204 g | 179 | 222 | 309 |
| Dhokli nu shaak | 67 | 2.7 | 6.7 | 3.3 | 1 katori (200 ml) 205 g | 118 | 138 | 179 |
| Valor muthiya nu shaak | 152 | 3.8 | 13.6 | 9.6 | 1 katori (200 ml) 180 g | 207 | 273 | 353 |
| Tuver totha | 103 | 3.3 | 14.1 | 4.2 | 1 katori (200 ml) 212 g | 188 | 219 | 281 |
| Mag, sukha | 118 | 6.5 | 18.3 | 2.5 | 1 katori (200 ml) 168 g | 183 | 198 | 227 |
| Mag, rasawala | 97 | 4.5 | 12.8 | 3.4 | 1 katori (200 ml) 205 g | 171 | 199 | 255 |
| Fangavela mag | 91 | 3.2 | 8.2 | 6.1 | 1 katori (200 ml) 104 g | 73 | 94 | 136 |
| Mag ni chhuti dal | 210 | 11.2 | 30.6 | 5.5 | 1 katori (200 ml) 150 g | 284 | 315 | 377 |
| Chora nu shaak | 113 | 4.7 | 14.8 | 4.3 | 1 katori (200 ml) 212 g | 204 | 240 | 310 |
| Vaal nu shaak | 121 | 5.2 | 15.4 | 4.8 | 1 katori (200 ml) 212 g | 217 | 257 | 336 |
| Desi chana nu shaak | 152 | 5.8 | 20.5 | 5.8 | 1 katori (200 ml) 212 g | 285 | 323 | 397 |
| Matki nu shaak | 154 | 7.3 | 20.2 | 5.6 | 1 katori (200 ml) 148 g | 197 | 228 | 291 |
| Gujarati dal | 79 | 3.4 | 11.7 | 2.3 | 1 katori (200 ml) 205 g | 150 | 161 | 181 |
| Mag ni dal | 94 | 4.4 | 12.7 | 3.3 | 1 katori (200 ml) 205 g | 167 | 194 | 246 |
| Adad ni dal | 73 | 4.3 | 10.7 | 1.8 | 1 katori (200 ml) 210 g | 141 | 154 | 181 |
| Osaman | 44 | 1.9 | 6.5 | 1.3 | 1 katori (200 ml) 205 g | – | 90 | – |
| Dal dhokli | 103 | 3.5 | 15.2 | 3.7 | 1 katori (200 ml) 210 g | 207 | 217 | 233 |
| Gujarati kadhi | 55 | 1.5 | 6.2 | 2.8 | 1 katori (200 ml) 205 g | 97 | 114 | 146 |
| Bhinda ni kadhi | 59 | 1.9 | 4.6 | 4.0 | 1 katori (200 ml) 205 g | 97 | 122 | 169 |
| Rotli | 260 | 9.2 | 50.2 | 4.4 | 1 rotli 26 g | – | 67 | – |
| Bhakhri | 329 | 8.1 | 44.1 | 15.1 | 1 bhakhri 49 g | – | 161 | – |
| Bajra no rotlo | 273 | 7.7 | 53.6 | 3.0 | 1 rotlo 56 g | – | 151 | – |
| Jowar no rotlo or bhakhri | 255 | 6.0 | 54.4 | 2.4 | 1 jowar rotlo 43 g | – | 110 | – |
| Makai no rotlo | 225 | 4.4 | 45.7 | 3.3 | 1 makai rotlo 74 g | – | 167 | – |
| Thepla | 322 | 8.0 | 40.4 | 16.2 | 1 thepla 42 g | 120 | 135 | 166 |
| Dhebra | 327 | 7.0 | 40.8 | 15.9 | 1 dhebra 50 g | 142 | 164 | 208 |
| Puri | 342 | 8.5 | 46.3 | 15.6 | 1 puri 21 g | 68 | 71 | 85 |
| Paratha, plain | 337 | 7.1 | 39.2 | 18.4 | 1 paratha 70 g | 205 | 237 | 299 |
| Bhaat | 130 | 2.7 | 28.2 | 0.3 | 1 katori (200 ml) 133 g | – | 173 | – |
| Vaghareli bhaat | 170 | 2.6 | 24.8 | 6.7 | 1 katori (200 ml) 135 g | 193 | 230 | 303 |
| Vegetable pulav | 129 | 2.7 | 22.5 | 3.1 | 1 katori (200 ml) 135 g | 159 | 175 | 202 |
| Khichdi | 107 | 3.2 | 17.7 | 2.5 | 1 katori (200 ml) 165 g | 162 | 176 | 205 |
| Vaghareli khichdi | 115 | 3.6 | 15.0 | 4.8 | 1 katori (200 ml) 165 g | 163 | 190 | 246 |
| Khaman | 177 | 7.0 | 23.3 | 6.1 | 1 piece 38 g | 63 | 66 | 73 |
| Vatidal khaman | 191 | 7.0 | 21.3 | 9.2 | 1 plate 154 g | 273 | 295 | 340 |
| White dhokla | 223 | 5.9 | 28.2 | 9.7 | 1 plate 154 g | 305 | 342 | 418 |
| Rava dhokla | 163 | 5.2 | 23.3 | 5.2 | 1 plate 157 g | 239 | 255 | 286 |
| Khandvi | 144 | 4.7 | 10.7 | 9.3 | 1 plate 160 g | 186 | 230 | 317 |
| Handvo | 231 | 6.4 | 31.2 | 9.2 | 1 piece 176 g | 354 | 406 | 511 |
| Methi muthiya, steamed and tempered | 227 | 5.8 | 31.9 | 9.0 | 1 serving 176 g | 374 | 398 | 444 |
| Dudhi muthiya, steamed and tempered | 202 | 5.8 | 28.8 | 7.6 | 1 serving 173 g | 331 | 349 | 386 |
| Patra | 194 | 6.2 | 27.6 | 6.9 | 1 piece 29 g | 51 | 57 | 67 |
| Locho | 90 | 4.5 | 14.1 | 2.0 | 1 plate 170 g | 151 | 153 | 159 |
| Khichu | 115 | 1.5 | 18.2 | 3.9 | 1 serving 177 g | 176 | 203 | 256 |
| Fafda | 574 | 15.3 | 39.6 | 39.6 | 1 serving 23 g | 118 | 130 | 142 |
| Bhavnagari gathiya | 598 | 13.4 | 34.7 | 45.5 | 1 snack serving (28 g) 28 g | 153 | 168 | 190 |
| Vanela gathiya | 567 | 14.5 | 38.1 | 40.0 | 1 serving (50 g) 50 g | 250 | 284 | 324 |
| Sev | 585 | 14.6 | 37.9 | 42.0 | 1 serving 48 g | 264 | 278 | 293 |
| Chakri | 518 | 5.6 | 62.0 | 27.7 | 1 chakri 31 g | 155 | 161 | 170 |
| Samosa | 385 | 4.9 | 34.6 | 25.4 | 1 large samosa 81 g | 242 | 311 | 354 |
| Patti samosa | 406 | 5.4 | 39.8 | 25.4 | 1 patti samosa 44 g | 141 | 178 | 201 |
| Lilva kachori | 515 | 6.8 | 35.7 | 39.3 | 1 lilva kachori 49 g | 207 | 254 | 313 |
| Dry kachori | 498 | 9.7 | 54.5 | 28.1 | 1 dry kachori 27 g | 125 | 134 | 141 |
| Methi na gota | 378 | 8.1 | 25.8 | 27.3 | 1 gota 31 g | 101 | 119 | 139 |
| Bateta vada | 400 | 7.6 | 32.2 | 27.4 | 1 bateta vada 33 g | 112 | 132 | 163 |
| Kanda bhajiya | 390 | 7.4 | 30.0 | 27.3 | 1 kanda bhajiya 20 g | 68 | 79 | 93 |
| Bateta na bhajiya | 385 | 6.5 | 29.2 | 27.3 | 1 small plate 99 g | 326 | 382 | 448 |
| Marcha na bhajiya | 350 | 5.7 | 23.2 | 27.3 | 1 marcha bhajiya 57 g | 167 | 199 | 236 |
| Dal vada | 381 | 9.6 | 26.3 | 27.3 | 1 serving 133 g | 430 | 505 | 592 |
| Methi muthiya, fried | 425 | 9.3 | 38.5 | 27.3 | 1 small muthiya 17 g | 64 | 74 | 85 |
| Bajri na vada | 446 | 7.5 | 44.9 | 27.3 | 1 vada 11 g | 44 | 51 | 58 |
| Chevdo | 477 | 10.3 | 61.6 | 22.0 | 1 katori (200 ml) 71 g | 312 | 340 | 397 |
| Makai no chevdo | 528 | 9.3 | 54.9 | 32.4 | 1 serving 22 g | 97 | 114 | 148 |
| Khakhra | 450 | 11.2 | 61.2 | 20.4 | 1 khakhra 18 g | 74 | 79 | 85 |
| Farsi puri | 569 | 7.3 | 50.3 | 37.6 | 1 farsi puri 29 g | 146 | 162 | 185 |
| Mathiya | 464 | 17.0 | 53.4 | 21.6 | 1 mathiya 10 g | 44 | 46 | 55 |
| Chorafali | 496 | 18.4 | 46.1 | 27.0 | 1 serving (30 g) 30 g | 123 | 149 | 177 |
| Sev mamra | 497 | 9.7 | 59.7 | 24.9 | 1 katori (200 ml) 54 g | 251 | 268 | 301 |
| Bhakharwadi | 509 | 9.0 | 55.0 | 29.3 | 1 bhakharwadi 13 g | 60 | 65 | 74 |
| Batata poha | 214 | 4.0 | 31.7 | 8.0 | 1 plate 194 g | 370 | 414 | 505 |
| Sev usal | 86 | 3.8 | 11.0 | 3.3 | 1 katori (200 ml) 205 g | 158 | 176 | 213 |
| Dabeli | 278 | 5.3 | 31.7 | 15.5 | 1 dabeli 165 g | 408 | 458 | 561 |
| Ragda pattice | 127 | 4.9 | 20.3 | 3.1 | 1 plate (2 pattice with ragda) 322 g | 377 | 408 | 475 |
| Besan pudla | 187 | 5.6 | 15.3 | 11.7 | 1 pudla 72 g | 109 | 135 | 186 |
| Sev khamani | 226 | 7.3 | 26.7 | 10.7 | 1 small plate 131 g | 253 | 295 | 380 |
| Vaghareli rotli | 86 | 2.8 | 11.6 | 3.6 | 1 katori (200 ml) 205 g | 159 | 176 | 214 |
| Sabudana khichdi | 289 | 3.9 | 38.2 | 14.1 | 1 katori (200 ml) 132 g | 336 | 381 | 472 |
| Sabudana vada | 332 | 5.0 | 39.6 | 18.0 | 1 vada 38 g | 99 | 127 | 170 |
| Farali pattice | 321 | 3.6 | 34.3 | 20.0 | 1 serving 93 g | 252 | 297 | 387 |
| Moraiyo | 107 | 2.7 | 12.7 | 5.2 | 1 katori (200 ml) 170 g | 161 | 182 | 225 |
| Rajgira ni puri | 336 | 8.9 | 46.6 | 13.4 | 1 puri 22 g | 70 | 74 | 85 |
| Farali bateta nu shaak | 156 | 3.8 | 15.8 | 9.3 | 1 katori (200 ml) 132 g | 182 | 206 | 255 |
| Suran nu shaak | 157 | 2.1 | 21.3 | 7.4 | 1 katori (200 ml) 140 g | 180 | 220 | 298 |
| Farali chevdo | 534 | 14.3 | 42.1 | 37.3 | 1 katori (200 ml) 50 g | 245 | 267 | 287 |
| Bateta ni wafer | 537 | 5.7 | 52.5 | 35.0 | 1 handful (1 oz, about 22 wafers) 28 g | 142 | 150 | 160 |
| Kela ni wafer | 527 | 2.0 | 58.4 | 32.4 | 1 handful (1 oz) 28 g | 116 | 148 | 179 |
| Shrikhand | 166 | 5.9 | 22.4 | 6.2 | 1 serving 148 g | – | 245 | – |
| Amrakhand | 131 | 4.5 | 17.3 | 5.5 | 1 serving 166 g | – | 218 | – |
| Basundi | 144 | 5.6 | 17.6 | 5.9 | 1 katori (200 ml) 212 g | – | 306 | – |
| Doodh pak | 175 | 5.5 | 23.6 | 6.8 | 1 katori (200 ml) 212 g | 362 | 372 | 391 |
| Kansar | 369 | 5.6 | 46.0 | 18.8 | 1 serving 137 g | 452 | 506 | 614 |
| Lapsi | 263 | 3.6 | 39.1 | 11.4 | 1 serving 103 g | 227 | 270 | 312 |
| Sukhdi | 586 | 5.0 | 47.9 | 42.9 | 1 piece 13 g | 51 | 75 | 99 |
| Mohanthal | 488 | 9.0 | 51.6 | 27.4 | 1 piece 50 g | 198 | 245 | 291 |
| Ghughra | 485 | 9.3 | 52.9 | 26.4 | 1 piece 33 g | 157 | 159 | 172 |
| Churma na ladoo | 503 | 6.8 | 53.7 | 30.6 | 1 ladoo 54 g | 223 | 269 | 306 |
| Besan na ladoo | 496 | 10.5 | 60.9 | 23.7 | 1 ladoo 32 g | 130 | 158 | 185 |
| Magas | 538 | 11.1 | 51.7 | 32.2 | 1 piece 75 g | 321 | 404 | 486 |
| Chikki | 498 | 12.6 | 58.5 | 26.8 | 1 piece 25 g | – | 124 | – |
| Adadiya pak | 507 | 10.1 | 48.7 | 31.5 | 1 piece 36 g | 151 | 185 | 297 |
| Sooji no sheero | 284 | 4.1 | 28.3 | 17.4 | 1 serving 146 g | 320 | 414 | 475 |
| Ghau no sheero | 279 | 2.1 | 36.0 | 14.8 | 1 serving 142 g | 304 | 395 | 556 |
| Vedmi | 311 | 7.0 | 47.2 | 11.4 | 1 vedmi 83 g | 242 | 258 | 292 |
| Aamras | 57 | 0.7 | 14.2 | 0.3 | 1 katori (200 ml) 212 g | – | 120 | – |
| Jalebi | 388 | 3.5 | 65.5 | 12.7 | 1 medium jalebi 30 g | 105 | 116 | 120 |
| Penda | 459 | 15.2 | 46.4 | 24.2 | 1 penda 17 g | 76 | 79 | 82 |
| Kopra pak | 446 | 5.0 | 56.2 | 24.3 | 1 piece 43 g | 186 | 192 | 197 |
| Dudhi no halvo | 199 | 3.6 | 19.4 | 12.4 | 1 serving 125 g | 208 | 249 | 290 |
| Ghari | 568 | 9.6 | 38.7 | 42.0 | 1 ghari 86 g | 390 | 488 | 659 |
| Shakkarpara (sweet) | 534 | 5.5 | 60.0 | 30.3 | 1 snack serving (28 g) 28 g | 123 | 149 | 194 |
| Lili chutney | 90 | 2.9 | 11.5 | 4.5 | 1 chamchi (teaspoon) 5 g | – | 4 | – |
| Khajur ambli ni chutney | 167 | 0.9 | 43.4 | 0.3 | 1 chamchi (teaspoon) 6 g | – | 11 | – |
| Lasan ni chutney | 193 | 7.2 | 33.5 | 6.3 | 1 chamchi (teaspoon) 7 g | – | 13 | – |
| Fafda ni kadhi | 70 | 1.7 | 8.2 | 3.6 | 1 serving (with fafda) 132 g | 78 | 92 | 123 |
| Papaiya no sambharo | 117 | 0.7 | 11.3 | 8.4 | 1 serving (with fafda) 52 g | 42 | 61 | 97 |
| Kachumber | 21 | 0.9 | 4.9 | 0.2 | 1 serving 123 g | – | 26 | – |
| Kakdi raita | 45 | 2.5 | 4.4 | 2.1 | 1 katori (200 ml) 200 g | – | 89 | – |
| Boondi raita | 91 | 3.9 | 7.1 | 5.3 | 1 katori (200 ml) 200 g | – | 182 | – |
| Dahi | 61 | 3.5 | 4.7 | 3.3 | 1 katori (200 ml) 204 g | – | 124 | – |
| Chhundo | 267 | 0.6 | 66.4 | 1.3 | 1 chamchi (teaspoon) 7 g | 18 | 18 | 18 |
| Methia keri | 295 | 5.3 | 21.1 | 23.3 | 1 chamchi (teaspoon) 5 g | 10 | 15 | 23 |
| Gol keri | 308 | 2.2 | 58.3 | 9.1 | 1 chamchi (teaspoon) 7 g | 19 | 21 | 25 |
| Rai na marcha | 142 | 3.1 | 10.2 | 11.0 | 1 chamchi (teaspoon) 5 g | 5 | 7 | 11 |
| Papad, roasted | 371 | 25.6 | 59.9 | 3.3 | 1 papad 9 g | – | 33 | – |
| Papad, fried | 472 | 21.0 | 49.1 | 21.6 | 1 papad 11 g | 49 | 52 | 61 |
| Khichiya papad, roasted | 414 | 6.2 | 79.0 | 7.4 | 1 serving (about 1 khichiya) 11 g | – | 45 | – |
| Chhaas | 21 | 1.1 | 1.8 | 1.1 | 1 glass 266 g | – | 55 | – |
| Masala chai | 50 | 2.1 | 5.4 | 2.2 | 1 cup 240 g | – | 120 | – |
| Limbu sharbat | 21 | 0.0 | 5.5 | 0.0 | 1 glass (8 fl oz) 247 g | – | 52 | – |
| Variyali sharbat | 29 | 0.2 | 7.1 | 0.2 | 1 glass (8 fl oz) 247 g | – | 71 | – |
| Keri no baflo | 35 | 0.1 | 9.0 | 0.1 | 1 glass (10 fl oz) 288 g | – | 102 | – |
| Aloo gobi | 84 | 1.6 | 9.8 | 4.7 | 1 katori (200 ml) 120 g | 77 | 100 | 148 |
| Jeera aloo | 139 | 1.8 | 14.9 | 8.5 | 1 katori (200 ml) 130 g | 135 | 180 | 272 |
| Aloo shimla mirch | 105 | 1.4 | 10.2 | 7.0 | 1 katori (200 ml) 120 g | 90 | 126 | 197 |
| Palak aloo | 94 | 2.3 | 10.2 | 5.6 | 1 katori (200 ml) 140 g | 99 | 132 | 197 |
| Gajar matar | 96 | 2.4 | 11.5 | 5.0 | 1 katori (200 ml) 133 g | 101 | 128 | 183 |
| Bhindi do pyaza | 101 | 1.9 | 9.8 | 6.8 | 1 katori (200 ml) 135 g | 97 | 136 | 213 |
| Kaddu ki sabzi | 84 | 1.0 | 9.5 | 5.3 | 1 katori (200 ml) 170 g | 104 | 143 | 217 |
| Tinde ki sabzi | 57 | 1.1 | 3.4 | 4.8 | 1 katori (200 ml) 150 g | 55 | 85 | 145 |
| Arbi ki sabzi | 195 | 1.5 | 23.8 | 10.9 | 1 katori (200 ml) 110 g | 164 | 214 | 317 |
| Kathal ki sabzi | 169 | 1.9 | 18.6 | 10.8 | 1 katori (200 ml) 130 g | 163 | 219 | 333 |
| Mooli ki bhujia | 77 | 0.9 | 6.1 | 5.8 | 1 katori (200 ml) 125 g | 66 | 96 | 159 |
| Bharwa shimla mirch | 96 | 1.4 | 10.0 | 6.2 | 1 stuffed capsicum (small, 75–80 g raw) 112 g | 91 | 108 | 141 |
| Aloo matar | 60 | 1.5 | 8.0 | 2.7 | 1 katori (200 ml) 205 g | 102 | 122 | 157 |
| Aloo tamatar ki sabzi | 51 | 0.9 | 6.1 | 2.9 | 1 katori (200 ml) 205 g | 81 | 104 | 152 |
| Dum aloo | 68 | 1.2 | 6.8 | 4.2 | 1 katori (200 ml) 205 g | 110 | 139 | 198 |
| Lauki kofta | 98 | 1.7 | 6.9 | 7.4 | 1 serving 336 g | 255 | 328 | 413 |
| Nimona | 66 | 1.8 | 7.1 | 3.6 | 1 katori (200 ml) 205 g | 105 | 135 | 196 |
| Gatte ki sabzi | 184 | 5.9 | 14.2 | 11.7 | 1 katori (200 ml) 205 g | 339 | 377 | 452 |
| Matar mushroom | 58 | 1.9 | 5.2 | 3.8 | 1 katori (200 ml) 205 g | 87 | 119 | 180 |
| Soya chunk curry | 99 | 5.6 | 6.8 | 6.1 | 1 katori (200 ml) 205 g | 154 | 203 | 304 |
| Arhar dal | 99 | 4.1 | 14.3 | 3.0 | 1 katori (200 ml) 205 g | 179 | 202 | 250 |
| Dal fry | 69 | 3.3 | 11.4 | 1.4 | 1 katori (200 ml) 205 g | 130 | 141 | 159 |
| Masoor dal | 96 | 5.4 | 13.1 | 2.9 | 1 katori (200 ml) 205 g | 174 | 198 | 244 |
| Chana dal | 105 | 3.8 | 13.0 | 4.6 | 1 katori (200 ml) 210 g | 188 | 221 | 287 |
| Panchmel dal | 100 | 4.7 | 13.6 | 3.4 | 1 katori (200 ml) 210 g | 187 | 211 | 262 |
| Kadhi pakora | 124 | 2.9 | 8.8 | 8.7 | 1 katori (200 ml) 205 g | 237 | 253 | 289 |
| Sookhe kale chane | 196 | 8.3 | 25.8 | 7.2 | 1 katori (200 ml) 137 g | 239 | 269 | 325 |
| Ghugni | 110 | 4.5 | 13.5 | 4.8 | 1 katori (200 ml) 212 g | 200 | 234 | 303 |
| Aloo paratha | 240 | 5.7 | 33.7 | 10.3 | 1 aloo paratha (8–9 in) 82 g | 174 | 197 | 244 |
| Gobhi paratha | 217 | 5.7 | 30.2 | 9.4 | 1 gobhi paratha (6–8 in) 82 g | 152 | 177 | 225 |
| Mooli paratha | 315 | 7.9 | 43.4 | 13.8 | 1 mooli paratha (6–8 in) 52 g | 140 | 163 | 210 |
| Pyaz paratha | 274 | 7.1 | 40.0 | 11.2 | 1 pyaz paratha (6 in) 61 g | 145 | 166 | 210 |
| Sattu paratha | 303 | 9.5 | 37.9 | 13.4 | 1 sattu paratha 102 g | 278 | 308 | 368 |
| Missi roti | 263 | 11.2 | 48.0 | 4.1 | 1 missi roti (5–6 in) 46 g | – | 120 | – |
| Baati | 546 | 7.5 | 38.2 | 41.4 | 1 baati 35 g | 162 | 191 | 249 |
| Litti | 324 | 8.9 | 35.9 | 16.9 | 1 litti 91 g | 250 | 293 | 380 |
| Bedmi poori | 339 | 10.8 | 43.8 | 15.0 | 1 poori 62 g | 189 | 210 | 241 |
| Khasta kachori | 569 | 9.2 | 45.8 | 39.3 | 1 khasta kachori 50 g | 236 | 283 | 344 |
| Jeera rice | 162 | 2.7 | 27.0 | 4.4 | 1 katori (200 ml) 135 g | 194 | 218 | 267 |
| Matar pulao | 147 | 3.0 | 23.9 | 4.2 | 1 katori (200 ml) 135 g | 175 | 199 | 247 |
| Tehri | 112 | 2.4 | 20.2 | 2.3 | 1 katori (200 ml) 135 g | 139 | 151 | 177 |
| Aloo tikki | 298 | 3.9 | 29.8 | 18.8 | 1 aloo tikki 64 g | 146 | 190 | 257 |
| Bread pakora | 469 | 7.6 | 32.3 | 34.9 | 1 bread pakora (half a stuffed sandwich) 96 g | 351 | 448 | 653 |
| Papdi chaat | 178 | 4.5 | 25.2 | 7.0 | 1 serving (about 6 papdi) 209 g | – | 372 | – |
| Dahi vada | 141 | 6.0 | 16.4 | 6.2 | 1 dahi vada 119 g | 145 | 167 | 193 |
| Chana chaat | 106 | 5.5 | 18.4 | 1.6 | 1 katori (200 ml) 140 g | – | 148 | – |
| Indori poha | 230 | 4.0 | 32.8 | 9.2 | 1 plate 233 g | 474 | 534 | 654 |
| Bhutte ka kees | 117 | 3.5 | 15.3 | 5.8 | 1 katori (200 ml) 180 g | 182 | 210 | 268 |
| Moong dal chilla | 203 | 9.3 | 25.1 | 7.9 | 1 chilla 66 g | 113 | 134 | 177 |
| Namkeen daliya | 63 | 2.0 | 11.9 | 1.2 | 1 katori (200 ml) 190 g | 112 | 120 | 137 |
| Dahi chura | 131 | 3.2 | 25.1 | 2.0 | 1 bowl 217 g | – | 284 | – |
| Mathri | 560 | 7.5 | 51.7 | 36.1 | 1 mathri 15 g | 73 | 84 | 100 |
| Namak pare | 548 | 7.6 | 54.1 | 33.3 | 1 serving 68 g | 304 | 373 | 473 |
| Kheer | 154 | 4.9 | 21.0 | 5.8 | 1 katori (200 ml) 211 g | 320 | 324 | 333 |
| Sewaiyan kheer | 142 | 4.3 | 21.0 | 4.7 | 1 katori (200 ml) 210 g | 287 | 299 | 321 |
| Makhana kheer | 175 | 5.2 | 22.7 | 7.5 | 1 katori (200 ml) 210 g | 349 | 368 | 403 |
| Rabri | 209 | 8.7 | 22.0 | 9.9 | 1 katori (200 ml) 212 g | – | 443 | – |
| Meetha daliya | 135 | 3.5 | 19.5 | 5.3 | 1 katori (200 ml) 200 g | 248 | 269 | 308 |
| Gajar ka halwa | 309 | 5.7 | 39.1 | 15.2 | 1 serving 119 g | 323 | 367 | 475 |
| Moong dal halwa | 377 | 8.0 | 42.4 | 20.2 | 1 serving 165 g | 491 | 621 | 719 |
| Atte ke ladoo | 486 | 6.9 | 64.5 | 24.2 | 1 ladoo 29 g | 116 | 142 | 168 |
| Churma | 499 | 6.1 | 50.6 | 31.6 | 1 serving 60 g | 249 | 297 | 345 |
| Malpua | 346 | 4.5 | 49.9 | 15.0 | 1 malpua 30 g | 95 | 105 | 121 |
| Thekua | 497 | 6.9 | 61.0 | 27.1 | 1 thekua 32 g | 137 | 157 | 185 |
| Lauki raita | 52 | 2.7 | 4.7 | 2.7 | 1 katori (200 ml) 200 g | 102 | 104 | 111 |
| Aloo raita | 80 | 3.0 | 7.8 | 4.3 | 1 katori (200 ml) 200 g | 144 | 160 | 193 |
| Baingan chokha | 70 | 1.4 | 8.4 | 4.0 | 1 katori (200 ml) 195 g | 104 | 136 | 200 |
| Aloo chokha | 72 | 1.5 | 14.0 | 1.3 | 1 katori (200 ml) 175 g | 116 | 125 | 144 |
| Aam ka achar | 312 | 2.4 | 13.7 | 29.1 | 1 chamchi (teaspoon) 5 g | 10 | 16 | 28 |
| Sattu sharbat | 25 | 0.6 | 5.5 | 0.2 | 1 glass 440 g | – | 112 | – |
| Aam panna | 33 | 0.1 | 8.5 | 0.0 | 1 glass 299 g | – | 99 | – |
| Jaljeera | 6 | 0.1 | 1.5 | 0.1 | 1 glass 279 g | – | 18 | – |
| Shikanji | 17 | 0.1 | 4.4 | 0.1 | 1 glass (as A pours it) 341 g | – | 58 | – |
| Thandai | 92 | 3.6 | 9.6 | 4.6 | 1 glass 283 g | – | 261 | – |
| Badam doodh | 108 | 3.9 | 11.9 | 5.3 | 1 glass 213 g | – | 230 | – |
| Anda curry | 114 | 4.9 | 4.6 | 8.7 | 2 eggs with their gravy 311 g | 281 | 354 | 499 |
| Anda bhurji | 148 | 7.0 | 4.8 | 11.4 | Bhurji of 2 eggs 201 g | 254 | 298 | 389 |
| Masala omelette | 183 | 8.8 | 2.8 | 15.2 | 1 omelette (2 eggs) 156 g | 235 | 286 | 387 |
| Chicken curry | 118 | 10.4 | 2.9 | 7.3 | 1 katori (200 ml), without bones 158 g | 149 | 187 | 265 |
| Mutton curry | 137 | 12.1 | 5.1 | 7.7 | 1 katori (200 ml), without bones 177 g | 200 | 243 | 330 |
| Keema matar | 119 | 13.0 | 4.9 | 5.2 | 1 katori (200 ml) 200 g | 207 | 239 | 304 |
| Sarson da saag | 57 | 2.0 | 6.4 | 3.2 | 1 katori (200 ml) 200 g | 88 | 114 | 163 |
| Palak paneer | 140 | 6.6 | 4.7 | 11.0 | 1 katori (200 ml) 205 g | 261 | 287 | 340 |
| Shahi paneer | 145 | 5.5 | 4.3 | 12.0 | 1 katori (200 ml) 205 g | 274 | 297 | 344 |
| Paneer butter masala | 138 | 5.3 | 5.4 | 11.0 | 1 katori (200 ml) 205 g | 264 | 283 | 320 |
| Kadai paneer | 148 | 6.1 | 6.2 | 11.5 | 1 katori (200 ml) 170 g | 229 | 252 | 300 |
| Matar paneer | 133 | 5.2 | 6.0 | 10.1 | 1 katori (200 ml) 205 g | 255 | 272 | 306 |
| Paneer bhurji | 231 | 9.8 | 5.7 | 19.2 | 1 serving (¼ of a 200 g paneer batch) 100 g | 200 | 231 | 294 |
| Paneer tikka masala | 136 | 5.6 | 6.4 | 10.2 | 1 katori (200 ml) 205 g | 260 | 279 | 322 |
| Paneer pakora | 323 | 15.0 | 18.5 | 21.0 | 1 piece 35 g | 97 | 113 | 135 |
| Malai kofta | 169 | 4.3 | 9.0 | 13.4 | 1 katori 206 g | 294 | 348 | 422 |
| Methi malai matar | 147 | 3.1 | 7.6 | 12.2 | 1 katori (200 ml) 205 g | 276 | 302 | 353 |
| Punjabi mix veg | 71 | 1.6 | 7.1 | 4.5 | 1 katori (200 ml) 205 g | 112 | 145 | 210 |
| Navratan korma | 101 | 2.4 | 9.2 | 6.6 | 1 katori (200 ml) 205 g | 188 | 206 | 241 |
| Aloo wadiyan | 81 | 2.6 | 11.8 | 2.9 | 1 katori 195 g | 134 | 158 | 203 |
| Shalgam di sabzi | 61 | 1.1 | 6.7 | 3.7 | 1 katori (200 ml) 194 g | 89 | 118 | 180 |
| Chole | 96 | 3.8 | 12.9 | 3.6 | 1 katori (200 ml) 212 g | 179 | 203 | 248 |
| Pindi chole | 213 | 8.0 | 25.0 | 9.7 | 1 katori (200 ml) 137 g | 248 | 291 | 379 |
| Rajma | 86 | 4.1 | 11.8 | 2.9 | 1 katori (200 ml) 212 g | 165 | 183 | 218 |
| Dal makhani | 97 | 3.8 | 10.4 | 4.8 | 1 katori (200 ml) 210 g | 185 | 204 | 242 |
| Maa chole di dal | 102 | 4.5 | 12.4 | 4.1 | 1 katori (200 ml) 210 g | 192 | 214 | 258 |
| Sabut masoor di dal | 83 | 3.8 | 9.3 | 3.7 | 1 katori (200 ml) 205 g | 142 | 170 | 228 |
| Naan | 305 | 7.6 | 50.1 | 7.8 | 1 naan (restaurant size, 10–12 in long) 93 g | – | 283 | – |
| Garlic naan | 328 | 7.0 | 45.8 | 12.8 | 1 garlic naan (restaurant size, 10–12 in long) 105 g | 317 | 344 | 397 |
| Tandoori roti | 267 | 8.9 | 46.3 | 6.9 | 1 tandoori roti (5–6 in) 54 g | – | 144 | – |
| Kulcha | 299 | 7.4 | 50.8 | 7.0 | 1 kulcha 50 g | – | 149 | – |
| Amritsari kulcha | 241 | 4.0 | 29.8 | 11.6 | 1 Amritsari kulcha 106 g | 218 | 255 | 329 |
| Bhatura | 340 | 6.8 | 44.4 | 14.8 | 1 bhatura 74 g | 216 | 251 | 289 |
| Lachha paratha | 356 | 6.8 | 36.7 | 21.6 | 1 lachha paratha (6 in) 67 g | 208 | 239 | 301 |
| Paneer paratha | 330 | 12.9 | 33.1 | 17.4 | 1 paneer paratha 71 g | 221 | 235 | 262 |
| Tandoori chicken | 216 | 21.5 | 3.3 | 12.8 | 1 leg quarter, without bones 151 g | 287 | 326 | 404 |
| Chicken tikka | 192 | 21.9 | 3.1 | 10.0 | 1 serving (a starter plate) 128 g | 231 | 246 | 279 |
| Butter chicken | 130 | 10.1 | 4.5 | 8.2 | 1 katori (200 ml) 202 g | 249 | 262 | 289 |
| Chicken tikka masala | 136 | 10.6 | 4.0 | 8.7 | 1 katori (200 ml) 202 g | 245 | 275 | 333 |
| Kadai chicken | 111 | 10.1 | 5.3 | 5.7 | 1 katori (200 ml) 202 g | 193 | 224 | 284 |
| Seekh kebab | 249 | 16.5 | 4.7 | 18.1 | 1 small kebab (3–4 in) 30 g | 71 | 75 | 81 |
| Paneer tikka | 199 | 9.4 | 7.1 | 15.2 | 1 large skewer 174 g | 308 | 347 | 423 |
| Amritsari fish | 259 | 19.3 | 5.9 | 17.9 | 1 serving 140 g | 310 | 362 | 433 |
| Pinni | 524 | 7.6 | 55.6 | 32.0 | 1 pinni 40 g | 166 | 210 | 254 |
| Panjiri | 503 | 7.7 | 59.8 | 27.8 | ¼ cup 38 g | 152 | 189 | 226 |
| Phirni | 193 | 5.9 | 27.9 | 6.7 | 1 katori (200 ml) 211 g | – | 407 | – |
| Kada prasad | 437 | 2.4 | 41.4 | 29.9 | 1 serving 116 g | 353 | 506 | 583 |
| Meethe chawal | 271 | 3.1 | 43.0 | 10.0 | 1 katori (200 ml) 134 g | 323 | 363 | 444 |
| Kulfi | 257 | 7.4 | 22.5 | 15.8 | 1 kulfi 97 g | – | 249 | – |
| Lassi | 90 | 2.7 | 11.6 | 3.8 | 1 glass 346 g | – | 312 | – |
| Namkeen lassi | 45 | 2.5 | 3.5 | 2.4 | 1 glass 332 g | – | 149 | – |
| Mango lassi | 81 | 2.2 | 13.7 | 2.3 | 1 glass 319 g | – | 258 | – |
| Gajar gobhi shalgam achar | 159 | 1.2 | 17.8 | 9.8 | 1 chamchi (teaspoon) 5 g | 6 | 8 | 12 |
| Sirke wale pyaz | 41 | 0.6 | 8.5 | 0.1 | 1 serving (about 4 onions) 42 g | – | 17 | – |
| Pudina chutney | 72 | 4.3 | 6.8 | 3.5 | 1 chamchi (teaspoon) 5 g | – | 4 | – |
| Idli | 184 | 5.8 | 38.2 | 0.6 | 1 idli 34 g | – | 62 | – |
| Rava idli | 191 | 5.7 | 25.5 | 7.2 | 1 rava idli 57 g | 96 | 108 | 132 |
| Plain dosa | 309 | 7.0 | 46.3 | 10.4 | 1 dosa 46 g | 121 | 141 | 159 |
| Masala dosa | 231 | 5.1 | 34.0 | 8.4 | 1 masala dosa 76 g | 156 | 175 | 194 |
| Mysore masala dosa | 217 | 5.0 | 31.2 | 8.2 | 1 Mysore masala dosa 89 g | 172 | 193 | 234 |
| Ghee roast dosa | 332 | 6.8 | 42.0 | 14.9 | 1 ghee roast dosa 46 g | 124 | 153 | 213 |
| Rava dosa | 312 | 5.9 | 46.5 | 11.1 | 1 rava dosa 35 g | 93 | 109 | 140 |
| Neer dosa | 222 | 3.4 | 38.3 | 5.7 | 1 neer dosa 24 g | 49 | 54 | 66 |
| Onion uttapam | 223 | 6.0 | 40.5 | 3.9 | 1 uttapam 130 g | 271 | 290 | 328 |
| Pesarattu | 287 | 12.7 | 41.2 | 8.5 | 1 pesarattu 92 g | 233 | 265 | 328 |
| Adai | 264 | 8.1 | 40.1 | 8.1 | 1 adai 109 g | 254 | 286 | 350 |
| Medu vada | 218 | 10.6 | 26.2 | 8.6 | 1 vada 35 g | 70 | 76 | 84 |
| Masala vada | 295 | 8.8 | 28.8 | 17.0 | 1 vada 25 g | 65 | 74 | 86 |
| Mysore bonda | 238 | 8.6 | 22.1 | 13.6 | 1 piece 22 g | 47 | 53 | 61 |
| Rava upma | 116 | 3.2 | 15.9 | 4.4 | 1 katori (200 ml) 144 g | 150 | 167 | 203 |
| Ven pongal | 107 | 3.1 | 14.1 | 4.3 | 1 katori (200 ml) 165 g | 152 | 176 | 225 |
| Appam | 163 | 2.9 | 33.2 | 1.8 | 1 appam 52 g | – | 84 | – |
| Idiyappam | 112 | 1.8 | 24.0 | 0.6 | 1 idiyappam (one nest) 36 g | – | 40 | – |
| Puttu | 247 | 3.7 | 45.4 | 5.4 | 1 puttu (one log from the maker) 146 g | – | 360 | – |
| Kuzhi paniyaram | 278 | 4.8 | 29.3 | 16.0 | 1 paniyaram 18 g | 39 | 49 | 70 |
| Bisi bele bath | 94 | 2.6 | 15.1 | 2.8 | 1 katori (200 ml) 165 g | 144 | 154 | 172 |
| Curd rice | 88 | 2.6 | 12.7 | 3.0 | 1 katori (200 ml) 165 g | 137 | 146 | 162 |
| Lemon rice | 182 | 3.8 | 25.9 | 7.0 | 1 katori (200 ml) 135 g | 220 | 245 | 296 |
| Puliyogare | 218 | 4.5 | 30.3 | 9.2 | 1 katori (200 ml) 135 g | 262 | 295 | 361 |
| Coconut rice | 210 | 3.6 | 25.7 | 10.5 | 1 katori (200 ml) 135 g | 260 | 283 | 329 |
| Tomato rice | 132 | 2.5 | 22.3 | 3.6 | 1 katori (200 ml) 135 g | 161 | 179 | 214 |
| Vangi bath | 143 | 3.1 | 23.3 | 4.3 | 1 katori (200 ml) 135 g | 175 | 193 | 233 |
| Sambar | 56 | 2.3 | 9.3 | 1.3 | 1 katori (200 ml) 205 g | 107 | 114 | 125 |
| Tomato rasam | 40 | 0.7 | 4.3 | 2.5 | 1 katori (200 ml) 200 g | 61 | 80 | 121 |
| Mor kuzhambu | 54 | 1.6 | 3.9 | 3.8 | 1 katori (200 ml) 205 g | 97 | 110 | 136 |
| Vatha kuzhambu | 65 | 0.4 | 2.4 | 6.3 | 1 katori (200 ml) 205 g | 79 | 134 | 241 |
| Kootu | 83 | 3.6 | 11.2 | 3.0 | 1 katori (200 ml) 210 g | 165 | 174 | 195 |
| Kadala curry | 106 | 4.1 | 13.8 | 4.3 | 1 katori (200 ml) 212 g | 208 | 225 | 260 |
| Coconut chutney | 207 | 4.4 | 15.3 | 15.3 | 1 chamchi (teaspoon) 5 g | 9 | 10 | 13 |
| Tomato chutney | 106 | 2.1 | 9.2 | 7.4 | 1 chamchi (teaspoon) 6 g | 5 | 6 | 10 |
| Peanut chutney | 222 | 7.1 | 10.0 | 18.4 | 1 chamchi (teaspoon) 5 g | 10 | 11 | 14 |
| Idli podi | 423 | 20.3 | 50.6 | 17.4 | 1 chamchi (teaspoon) podi 4 g | – | 15 | – |
| Avial | 89 | 1.6 | 12.7 | 3.9 | 1 katori (200 ml) 154 g | 127 | 137 | 158 |
| Beans poriyal | 92 | 2.5 | 8.8 | 6.1 | 1 katori (200 ml) 104 g | 75 | 96 | 137 |
| Cabbage thoran | 133 | 2.2 | 10.4 | 10.0 | 1 katori (200 ml) 125 g | 137 | 166 | 223 |
| Kerala vegetable stew | 132 | 1.8 | 7.0 | 11.6 | 1 katori (200 ml) 205 g | 254 | 270 | 306 |
| Malabar parotta | 365 | 5.1 | 39.4 | 20.6 | 1 parotta 63 g | 204 | 228 | 275 |
| Luchi | 432 | 7.4 | 54.5 | 20.0 | 1 piece 35 g | 136 | 151 | 172 |
| Pav | 310 | 10.9 | 52.0 | 6.5 | 1 pav 42 g | – | 130 | – |
| Thalipeeth | 329 | 7.5 | 39.5 | 16.8 | 1 thalipeeth 79 g | 211 | 258 | 353 |
| Maharashtrian puran poli | 312 | 7.4 | 46.2 | 11.8 | 1 puran poli 86 g | 251 | 268 | 301 |
| Kanda poha | 195 | 3.8 | 34.1 | 4.7 | 1 plate 158 g | 287 | 309 | 355 |
| Pav bhaji | 134 | 3.6 | 18.1 | 5.6 | 1 plate (bhaji, 2 pav, butter) 396 g | – | 530 | – |
| Misal | 78 | 2.1 | 7.1 | 4.9 | 1 plate (misal only) 475 g | 319 | 372 | 482 |
| Amti | 79 | 2.8 | 11.1 | 2.9 | 1 katori (200 ml) 205 g | 139 | 162 | 207 |
| Pithla | 63 | 2.0 | 6.1 | 3.5 | 1 katori (200 ml) 203 g | 102 | 128 | 178 |
| Bharli vangi | 141 | 2.7 | 8.0 | 11.9 | 1 katori (200 ml) 200 g | 236 | 282 | 378 |
| Masale bhaat | 141 | 2.6 | 19.9 | 5.8 | 1 katori (200 ml) 133 g | 172 | 188 | 220 |
| Kothimbir vadi | 307 | 9.9 | 26.1 | 18.6 | 1 serving 99 g | 261 | 304 | 390 |
| Ukadiche modak | 225 | 1.8 | 39.1 | 7.3 | 1 modak 50 g | – | 113 | – |
| Kolhapuri chicken | 156 | 10.6 | 5.1 | 10.7 | 1 katori (200 ml) of bone-in curry, without bones 165 g | 230 | 258 | 314 |
| Aloo posto | 189 | 2.9 | 15.7 | 13.4 | 1 katori (200 ml) 140 g | 205 | 265 | 385 |
| Shukto | 93 | 1.4 | 10.5 | 5.4 | 1 katori (200 ml) 190 g | 144 | 177 | 244 |
| Begun bhaja | 264 | 1.5 | 13.5 | 23.5 | 1 slice (2 cm thick) 61 g | 98 | 160 | 284 |
| Cholar dal | 115 | 4.0 | 15.2 | 4.7 | 1 katori (200 ml) 210 g | 223 | 241 | 278 |
| Bhoger khichuri | 90 | 2.7 | 13.7 | 2.9 | 1 katori (200 ml) 196 g | 164 | 176 | 200 |
| Machher jhol | 97 | 6.5 | 4.4 | 6.1 | 1 katori (200 ml), without bones 183 g | 145 | 178 | 240 |
| Shorshe maach | 254 | 11.7 | 5.0 | 21.3 | 1 piece of hilsa with its mustard sauce, without bones 89 g | 192 | 225 | 293 |
| Chingri malaikari | 153 | 8.2 | 5.9 | 11.2 | 1 katori (200 ml) 206 g | 280 | 315 | 385 |
| Kosha mangsho | 163 | 12.5 | 9.3 | 8.5 | 1 katori (200 ml), without bones 178 g | 249 | 290 | 374 |
| Chicken biryani | 153 | 7.2 | 18.4 | 5.3 | 1 katori (200 ml), without bones 122 g | 175 | 186 | 209 |
| Mutton biryani | 146 | 5.8 | 18.1 | 5.4 | 1 katori (200 ml), without bones 127 g | 163 | 185 | 230 |
| Veg biryani | 128 | 2.4 | 18.8 | 4.8 | 1 katori (200 ml) 134 g | 158 | 171 | 197 |
| Egg biryani | 133 | 3.9 | 17.9 | 4.9 | 1 katori (200 ml) 134 g | 163 | 178 | 207 |
| Kashmiri pulao | 171 | 3.1 | 24.2 | 7.2 | 1 katori (200 ml) 135 g | 206 | 231 | 285 |
| Chicken korma | 151 | 12.8 | 4.7 | 8.9 | 1 katori (200 ml) 202 g | 258 | 304 | 396 |
| Mutton korma | 149 | 10.3 | 4.4 | 10.0 | 1 katori (200 ml) of bone-in curry, without bones 179 g | 220 | 267 | 364 |
| Rogan josh | 164 | 14.6 | 2.5 | 10.6 | 1 katori (200 ml) of bone-in curry, without bones 172 g | 238 | 283 | 371 |
| Nihari | 113 | 7.1 | 4.9 | 7.4 | 1 katori (200 ml) of bone-in curry, without bones 189 g | 181 | 214 | 285 |
| Haleem | 99 | 9.2 | 7.3 | 3.7 | 1 katori 200 g | 180 | 198 | 232 |
| Shami kebab | 281 | 13.8 | 13.6 | 19.1 | 1 kebab 85 g | 223 | 239 | 270 |
| Chicken chettinad | 121 | 8.5 | 6.2 | 7.4 | 1 katori (200 ml) of bone-in curry, without bones 168 g | 173 | 204 | 267 |
| Chicken 65 | 161 | 22.1 | 6.2 | 4.8 | 1 serving 150 g | 229 | 242 | 259 |
| Kerala fish curry | 152 | 10.3 | 5.1 | 10.3 | 1 katori (200 ml) of bone-in curry, without bones 191 g | 253 | 289 | 361 |
| Goan fish curry | 108 | 7.0 | 2.9 | 7.8 | 1 katori (200 ml) 206 g | 201 | 222 | 267 |
| Fish fry | 301 | 18.6 | 3.1 | 23.4 | 1 serving (125 g of seer steak as bought) 115 g | 258 | 347 | 525 |
| Egg roast | 164 | 7.1 | 7.8 | 11.9 | 1 egg with its masala 108 g | 142 | 176 | 242 |
| Chicken vindaloo | 126 | 10.8 | 5.9 | 6.6 | 1 katori (200 ml) of bone-in curry, without bones 157 g | 164 | 197 | 267 |
| Chicken xacuti | 185 | 10.6 | 7.3 | 13.2 | 1 katori (200 ml) of bone-in curry, without bones 161 g | 271 | 297 | 350 |
| Chicken jalfrezi | 131 | 11.1 | 4.6 | 7.7 | 1 katori (200 ml) 202 g | 217 | 264 | 359 |
| Chicken madras | 132 | 11.2 | 5.5 | 7.5 | 1 katori (200 ml) 202 g | 243 | 266 | 308 |
| Dhansak | 92 | 6.5 | 8.2 | 3.9 | 1 katori (200 ml) 202 g | 163 | 185 | 231 |
| Mirchi ka salan | 149 | 2.3 | 6.7 | 13.4 | 1 katori (200 ml) 200 g | 224 | 298 | 446 |
| Bagara baingan | 120 | 2.0 | 6.5 | 10.4 | 1 katori (200 ml) 170 g | 153 | 203 | 303 |
| Sindhi kadhi | 54 | 0.9 | 3.8 | 4.1 | 1 katori (200 ml) 205 g | 82 | 110 | 170 |
| Veg hakka noodles | 142 | 3.9 | 21.0 | 4.9 | 1 katori (200 ml) 113 g | 139 | 161 | 205 |
| Chicken hakka noodles | 159 | 9.7 | 17.8 | 5.3 | 1 katori (200 ml) 113 g | 160 | 180 | 222 |
| Veg fried rice | 139 | 2.5 | 21.7 | 4.7 | 1 katori (200 ml) 114 g | 137 | 159 | 203 |
| Chicken fried rice | 159 | 6.8 | 15.7 | 7.5 | 1 katori (200 ml) 114 g | 150 | 181 | 243 |
| Schezwan fried rice | 130 | 2.3 | 21.2 | 4.0 | 1 katori (200 ml) 114 g | 129 | 148 | 185 |
| Chilli paneer | 230 | 8.5 | 11.4 | 16.9 | 1 serving (a third of the batch) 165 g | 326 | 378 | 481 |
| Chilli chicken | 163 | 14.0 | 10.8 | 7.0 | 1 serving 183 g | 258 | 299 | 381 |
| Veg manchurian | 97 | 1.2 | 10.0 | 6.1 | 1 katori 230 g | 197 | 223 | 258 |
| Gobi manchurian | 124 | 2.3 | 15.2 | 6.3 | 1 plate 246 g | 239 | 305 | 434 |
| Veg spring rolls | 240 | 4.5 | 30.3 | 11.4 | 1 roll 40 g | 87 | 96 | 108 |
| Honey chilli potato | 166 | 2.4 | 28.5 | 5.2 | 1 plate 270 g | 420 | 447 | 479 |
| Veg momos | 156 | 3.9 | 26.7 | 3.8 | 1 momo 29 g | – | 45 | – |
| Chicken momos | 174 | 9.3 | 22.1 | 5.1 | 1 momo 22 g | – | 39 | – |
| Hot and sour soup | 27 | 0.6 | 3.1 | 1.6 | 1 katori (200 ml) 194 g | 40 | 53 | 77 |
| Manchow soup | 30 | 0.4 | 3.1 | 1.8 | 1 katori (200 ml) 194 g | 42 | 57 | 88 |
| Sweet corn soup | 32 | 0.8 | 5.3 | 1.2 | 1 katori (200 ml) 194 g | 55 | 62 | 77 |
| Thukpa | 69 | 1.9 | 10.3 | 2.3 | 1 bowl 368 g | 222 | 254 | 324 |
| Pani puri | 94 | 2.2 | 17.5 | 1.9 | 1 pani puri with its pani 39 g | – | 37 | – |
| Bhel puri | 248 | 5.6 | 32.5 | 11.3 | 1 plate (serving) 174 g | – | 430 | – |
| Sev puri | 168 | 3.3 | 26.0 | 6.3 | 1 sev puri 39 g | – | 66 | – |
| Dahi puri | 123 | 3.3 | 19.2 | 4.1 | 1 dahi puri 51 g | – | 62 | – |
| Jhalmuri | 192 | 5.1 | 22.1 | 10.2 | 1 serving 98 g | 176 | 188 | 210 |
| Samosa chaat | 169 | 3.6 | 20.6 | 8.5 | 1 plate (1 samosa) 318 g | – | 538 | – |
| Aloo chaat | 178 | 2.5 | 20.6 | 10.1 | 1 plate 102 g | 144 | 181 | 257 |
| Raj kachori | 157 | 5.5 | 24.6 | 4.2 | 1 piece 145 g | 216 | 227 | 241 |
| Chicken kathi roll | 213 | 9.9 | 17.4 | 11.6 | 1 large roll 304 g | 612 | 648 | 726 |
| Paneer kathi roll | 243 | 7.9 | 16.9 | 16.8 | 1 roll 234 g | 544 | 570 | 626 |
| Bombay sandwich | 107 | 2.6 | 15.2 | 4.4 | 1 sandwich 343 g | 318 | 367 | 469 |
| Dal pakwan | 178 | 6.0 | 27.0 | 5.6 | 1 plate 288 g | 482 | 512 | 549 |
| Gulab jamun | 350 | 7.2 | 53.6 | 12.4 | 1 piece 34 g | 110 | 118 | 130 |
| Rasgulla | 250 | 6.2 | 39.1 | 8.1 | 1 rasgulla (home size) 24 g | – | 59 | – |
| Rasmalai | 202 | 8.4 | 19.2 | 10.4 | 1 bowl (about 2 pieces with milk) 135 g | – | 271 | – |
| Sandesh | 377 | 15.4 | 34.1 | 20.2 | 1 sandesh 24 g | – | 91 | – |
| Cham cham | 293 | 7.7 | 37.0 | 13.6 | 1 cham cham 65 g | – | 191 | – |
| Mishti doi | 179 | 5.3 | 27.8 | 5.5 | 1 bowl 156 g | – | 278 | – |
| Kaju katli | 443 | 9.2 | 50.1 | 25.3 | 1 piece 20 g | 85 | 88 | 90 |
| Milk barfi | 438 | 12.3 | 47.1 | 22.9 | 1 piece 22 g | – | 95 | – |
| Kalakand | 431 | 16.6 | 46.3 | 20.5 | 1 piece 30 g | – | 130 | – |
| Milk cake | 417 | 12.4 | 51.2 | 18.6 | 1 piece 35 g | 135 | 144 | 153 |
| Mysore pak | 578 | 4.7 | 51.3 | 39.7 | 1 piece 34 g | 137 | 196 | 254 |
| Soan papdi | 476 | 4.3 | 72.5 | 19.2 | 1 piece 26 g | 101 | 122 | 143 |
| Motichoor ladoo | 416 | 4.8 | 54.9 | 20.1 | 1 ladoo 43 g | 138 | 179 | 213 |
| Coconut ladoo | 483 | 7.8 | 44.6 | 32.7 | 1 ladoo 28 g | 130 | 133 | 136 |
| Rava ladoo | 478 | 6.2 | 69.7 | 19.9 | 1 ladoo 36 g | 146 | 171 | 196 |
| Balushahi | 466 | 5.5 | 62.8 | 21.4 | 1 piece 35 g | 147 | 163 | 185 |
| Ghevar | 577 | 3.3 | 43.2 | 43.5 | 1 piece 128 g | 597 | 738 | 925 |
| Petha | 296 | 0.5 | 76.1 | 0.3 | 1 piece 25 g | – | 74 | – |
| Double ka meetha | 303 | 7.5 | 33.5 | 15.9 | 1 serving 142 g | 383 | 430 | 476 |
| Shahi tukda | 252 | 6.9 | 32.7 | 10.6 | 1 piece 128 g | 297 | 321 | 368 |
| Qubani ka meetha | 139 | 1.9 | 33.8 | 1.1 | 1 serving 113 g | – | 156 | – |
| Payasam | 129 | 3.7 | 21.4 | 3.3 | 1 katori 208 g | – | 268 | – |
| Sakkarai pongal | 156 | 2.8 | 26.1 | 4.7 | 1 katori (200 ml) 165 g | 230 | 257 | 313 |
| Filter coffee | 55 | 2.2 | 6.6 | 2.2 | 1 cup 156 g | – | 86 | – |
| Rose milk | 83 | 2.8 | 11.9 | 2.9 | 1 glass 280 g | – | 232 | – |
| Falooda | 115 | 3.5 | 14.5 | 5.0 | 1 glass 400 g | – | 460 | – |
| Sol kadhi | 73 | 0.8 | 2.1 | 7.4 | 1 glass 199 g | – | 146 | – |
| Kokum sharbat | 47 | 0.0 | 12.1 | 0.0 | 1 glass 249 g | – | 117 | – |
| Kahwa | 13 | 0.4 | 1.9 | 0.5 | 1 cup 304 g | – | 39 | – |
| Jigarthanda | 120 | 3.2 | 15.1 | 5.3 | 1 glass 410 g | – | 492 | – |
| Rasiya muthiya | 130 | 2.9 | 18.8 | 4.8 | 1 katori (200 ml) 210 g | 236 | 272 | 343 |
| Vagharelo rotlo | 171 | 4.5 | 25.9 | 5.7 | 1 plate 349 g | 544 | 598 | 702 |
| Sukha bhel | 208 | 7.4 | 29.6 | 7.4 | 1 plate 150 g | – | 313 | – |
| Bhungla bateta | 187 | 3.9 | 18.8 | 11.7 | 1 plate 200 g | 307 | 374 | 507 |
| Rajgira na ladoo | 384 | 6.7 | 84.3 | 3.4 | 1 ladoo 15 g | – | 58 | – |
| Rajgira no sheero | 353 | 5.0 | 36.5 | 21.5 | 1 katori 150 g | 419 | 530 | 619 |
| Shakkariya no sheero | 280 | 2.7 | 35.6 | 14.6 | 1 katori 140 g | 319 | 392 | 465 |
| Nylon sev | 573 | 14.3 | 38.6 | 40.4 | 1 tablespoon 4 g | 20 | 23 | 25 |
| Aloo bhujia | 571 | 11.6 | 42.9 | 39.6 | 1 small bowl (30 g) 30 g | 164 | 171 | 192 |
| Bikaneri bhujia | 559 | 14.5 | 38.8 | 39.6 | 1 small bowl (30 g) 30 g | 149 | 168 | 194 |
| Mixture | 549 | 13.7 | 43.6 | 36.2 | 1 small bowl (30 g) 30 g | 152 | 165 | 196 |
| Bombay mix | 514 | 15.2 | 46.1 | 31.0 | 1 small bowl (30 g) 30 g | 135 | 154 | 174 |
| Masala peanuts | 542 | 22.9 | 29.7 | 40.5 | 1 handful (28 g) 28 g | 146 | 152 | 162 |
| Khari sing | 577 | 24.0 | 20.9 | 48.8 | 1 handful (28 g) 28 g | – | 161 | – |
| Roasted chana | 384 | 20.8 | 64.0 | 6.1 | 1 handful (28 g) 28 g | – | 107 | – |
| Chana jor garam | 469 | 16.9 | 52.0 | 22.9 | 1 small bowl (30 g) 30 g | 125 | 141 | 156 |
| Chana dal namkeen | 461 | 17.9 | 55.4 | 20.0 | 1 small bowl (30 g) 30 g | 126 | 138 | 155 |
| Moong dal namkeen | 463 | 20.3 | 53.3 | 20.0 | 1 small bowl (30 g) 30 g | 123 | 139 | 157 |
| Masala makhana | 435 | 14.0 | 59.0 | 16.6 | 1 cup 20 g | 74 | 87 | 113 |
| Tikha gathiya | 577 | 14.6 | 38.0 | 41.0 | 1 small bowl (30 g) 30 g | 164 | 173 | 203 |
| Papdi gathiya | 544 | 16.4 | 42.5 | 34.5 | 1 small bowl (30 g) 30 g | 159 | 163 | 188 |
| Ratlami sev | 570 | 14.1 | 38.1 | 41.0 | 1 small bowl (30 g) 30 g | 147 | 171 | 182 |
| Fulvadi | 544 | 13.2 | 43.0 | 37.2 | 1 small bowl (30 g) 30 g | 135 | 163 | 209 |
| Lilo chevdo | 402 | 6.9 | 40.4 | 25.0 | 1 katori 70 g | 243 | 281 | 338 |
| Nankhatai | 543 | 6.5 | 57.8 | 31.7 | 1 piece 24 g | – | 133 | – |
| Tal na ladoo | 503 | 10.8 | 51.7 | 31.2 | 1 ladoo 20 g | 97 | 101 | 105 |
| Tal ni chikki | 491 | 8.6 | 58.5 | 27.5 | 1 piece 15 g | 71 | 74 | 76 |
| Shing na ladoo | 518 | 16.4 | 42.9 | 34.8 | 1 ladoo 25 g | 127 | 130 | 132 |
| Gundar pak | 533 | 6.6 | 47.1 | 36.8 | 1 piece 35 g | 150 | 187 | 205 |
| Gond na ladoo | 502 | 7.3 | 57.8 | 28.7 | 1 ladoo 38 g | 157 | 191 | 207 |
| Methi na ladoo | 539 | 6.8 | 49.5 | 36.4 | 1 ladoo 45 g | 185 | 242 | 260 |
| Khajur pak | 401 | 8.3 | 56.0 | 19.7 | 1 piece 20 g | 78 | 80 | 82 |
| Dry fruit ladoo | 411 | 9.8 | 53.7 | 21.3 | 1 ladoo 25 g | 102 | 103 | 105 |
| Thabdi penda | 381 | 10.2 | 63.0 | 10.6 | 1 penda 25 g | – | 95 | – |
| Gol ni rotli | 324 | 5.0 | 66.0 | 6.0 | 1 paratha 63 g | 191 | 205 | 223 |
| Ghee rotli | 311 | 8.5 | 46.3 | 11.9 | 1 rotli 28 g | – | 87 | – |
| Dal bhaat | 101 | 3.1 | 18.9 | 1.4 | 1 plate 363 g | – | 367 | – |
| Kadhi bhaat | 88 | 2.0 | 15.8 | 1.7 | 1 plate 363 g | – | 319 | – |
| Khichdi kadhi | 84 | 2.4 | 12.6 | 2.6 | 1 plate 455 g | – | 381 | – |
| Rotli shaak | 147 | 4.7 | 24.1 | 4.6 | 1 plate (3 rotli) 231 g | – | 340 | – |
| Dal bhaat rotli shaak | 120 | 3.9 | 21.2 | 2.7 | 1 plate (3 rotli) 535 g | – | 644 | – |
| Puri shaak | 133 | 3.1 | 18.2 | 6.1 | 1 plate (4 puri) 288 g | – | 384 | – |
| Shrikhand puri | 229 | 6.8 | 31.0 | 9.6 | 1 plate (4 puri) 231 g | – | 529 | – |
| Ras puri | 137 | 2.9 | 23.2 | 4.6 | 1 plate (4 puri) 295 g | – | 404 | – |
| Undhiyu puri | 244 | 5.7 | 28.3 | 13.1 | 1 plate (4 puri) 258 g | – | 628 | – |
| Olo rotlo | 159 | 3.8 | 25.1 | 5.2 | 1 plate (2 small rotla) 306 g | – | 485 | – |
| Fafda jalebi | 481 | 9.4 | 52.6 | 26.1 | 1 plate (60 g fafda, 2 jalebi) 120 g | – | 577 | – |
| Gujarati thali | 101 | 3.7 | 16.1 | 2.8 | 1 thali, eaten once through 996 g | – | 1010 | – |
| Methi paratha | 308 | 8.7 | 44.6 | 12.3 | 1 paratha 68 g | 189 | 209 | 249 |
| Palak paratha | 288 | 8.5 | 40.4 | 12.1 | 1 paratha 57 g | 143 | 163 | 203 |
| Dal paratha | 288 | 9.5 | 41.8 | 10.5 | 1 paratha 77 g | 200 | 220 | 261 |
| Ajwain paratha | 314 | 8.6 | 46.8 | 12.0 | 1 paratha 46 g | 125 | 145 | 186 |
| Cheese paratha | 326 | 11.7 | 33.0 | 17.6 | 1 paratha 73 g | 219 | 239 | 279 |
| Mix veg paratha | 272 | 7.2 | 37.1 | 12.0 | 1 paratha 48 g | 111 | 131 | 172 |
| Matar paratha | 283 | 8.9 | 39.5 | 11.3 | 1 paratha 57 g | 141 | 162 | 202 |
| Egg paratha | 207 | 11.0 | 17.9 | 10.6 | 1 egg paratha (2 eggs) 176 g | 332 | 363 | 412 |
| Mughlai paratha | 320 | 8.1 | 33.5 | 17.9 | 1 paratha 106 g | 315 | 340 | 401 |
| Palak puri | 306 | 9.9 | 48.8 | 9.9 | 1 puri 21 g | 61 | 64 | 78 |
| Masala puri | 340 | 8.9 | 46.7 | 14.7 | 1 puri 21 g | 69 | 71 | 86 |
| Kuttu ki puri | 303 | 7.9 | 46.0 | 11.6 | 1 puri 32 g | 92 | 97 | 118 |
| Pyaz kachori | 404 | 5.6 | 38.9 | 25.4 | 1 kachori 60 g | 205 | 240 | 275 |
| Matar kachori | 396 | 7.4 | 36.0 | 25.4 | 1 kachori 45 g | 152 | 178 | 204 |
| Aloo kachori | 393 | 5.5 | 37.2 | 25.4 | 1 kachori 59 g | 180 | 230 | 260 |
| Ram ladoo | 319 | 9.3 | 25.9 | 20.7 | 1 piece 29 g | 61 | 92 | 115 |
| Lachha tokri chaat | 183 | 4.3 | 22.6 | 8.9 | 1 basket 143 g | 222 | 261 | 309 |
| Dal chawal | 112 | 3.5 | 20.4 | 1.8 | 1 plate 363 g | – | 407 | – |
| Kadhi chawal | 126 | 2.8 | 17.2 | 5.1 | 1 plate 363 g | – | 459 | – |
| Dal roti | 143 | 5.5 | 24.2 | 3.4 | 1 plate (3 roti) 282 g | – | 404 | – |
| Puri bhaji | 172 | 3.9 | 24.3 | 7.4 | 1 plate (4 puri) 253 g | – | 434 | – |
| Bedmi aloo | 159 | 4.6 | 20.3 | 7.4 | 1 plate (2 bedmi poori) 329 g | – | 525 | – |
| Kachori sabzi | 258 | 4.2 | 22.0 | 17.4 | 1 plate 250 g | – | 646 | – |
| Dal baati churma | 289 | 5.7 | 26.4 | 18.5 | 1 plate (3 baati) 375 g | – | 1083 | – |
| Dal baati | 249 | 5.7 | 21.8 | 16.0 | 1 plate (3 baati) 315 g | – | 784 | – |
| Litti chokha | 197 | 5.2 | 23.1 | 10.0 | 1 plate (2 litti) 361 g | – | 713 | – |
| Poha jalebi | 270 | 3.9 | 41.1 | 10.1 | 1 plate (2 jalebi) 234 g | – | 633 | – |
| Rabri jalebi | 276 | 6.8 | 38.3 | 10.9 | 1 plate (2 jalebi) 160 g | – | 442 | – |
| Cheese naan | 329 | 10.3 | 38.9 | 14.4 | 1 naan 150 g | – | 494 | – |
| Onion kulcha | 280 | 8.1 | 48.9 | 6.4 | 1 kulcha 62 g | – | 174 | – |
| Paneer kulcha | 306 | 10.5 | 32.4 | 14.8 | 1 kulcha 140 g | 411 | 428 | 464 |
| Keema naan | 326 | 9.8 | 34.4 | 16.4 | 1 naan 137 g | 428 | 446 | 482 |
| Paneer lababdar | 172 | 7.3 | 5.9 | 13.7 | 1 katori (200 ml) 210 g | 325 | 361 | 429 |
| Paneer do pyaza | 178 | 6.7 | 8.5 | 13.5 | 1 katori (200 ml) 210 g | 337 | 373 | 432 |
| Paneer pasanda | 192 | 6.9 | 10.9 | 13.8 | 1 katori (200 ml) 210 g | 365 | 404 | 468 |
| Paneer handi | 189 | 7.5 | 5.1 | 15.8 | 1 katori (200 ml) 210 g | 346 | 397 | 501 |
| Kaju masala | 193 | 4.3 | 10.8 | 16.0 | 1 katori (200 ml) 200 g | 335 | 387 | 457 |
| Veg kolhapuri | 105 | 2.7 | 9.7 | 6.9 | 1 katori (200 ml) 210 g | 197 | 220 | 267 |
| Veg kofta | 136 | 4.1 | 8.7 | 9.8 | 1 katori with 2 koftas 220 g | 249 | 298 | 367 |
| Mushroom masala | 99 | 2.8 | 7.9 | 7.1 | 1 katori (200 ml) 200 g | 149 | 198 | 293 |
| Corn palak | 135 | 2.6 | 10.1 | 10.4 | 1 katori (200 ml) 200 g | 204 | 270 | 361 |
| Corn masala | 133 | 2.2 | 9.0 | 10.8 | 1 katori (200 ml) 200 g | 207 | 265 | 378 |
| Veg makhanwala | 91 | 2.0 | 8.1 | 6.2 | 1 katori (200 ml) 210 g | 153 | 191 | 242 |
| Veg jalfrezi | 99 | 2.6 | 9.2 | 6.4 | 1 katori (200 ml) 200 g | 163 | 199 | 273 |
| Soya chaap masala | 121 | 5.9 | 9.6 | 7.3 | 1 katori (200 ml) 220 g | 211 | 266 | 332 |
| Soya keema | 92 | 6.7 | 8.4 | 4.2 | 1 katori (200 ml) 180 g | 136 | 166 | 225 |
| Aloo beans | 99 | 2.1 | 12.3 | 5.3 | 1 katori (200 ml) 150 g | 115 | 148 | 211 |
| Tandoori soya chaap | 152 | 11.5 | 15.8 | 5.9 | 1 stick 108 g | 141 | 165 | 211 |
| Chicken handi | 122 | 11.7 | 4.9 | 6.3 | 1 katori (200 ml) 220 g | 245 | 269 | 319 |
| Methi chicken | 141 | 13.9 | 4.7 | 7.4 | 1 katori (200 ml) 210 g | 251 | 295 | 366 |
| Saag chicken | 128 | 13.6 | 4.1 | 6.5 | 1 katori (200 ml) 220 g | 250 | 282 | 350 |
| Chicken malai tikka | 224 | 21.7 | 5.4 | 12.7 | 1 piece 28 g | 60 | 63 | 68 |
| Chicken seekh kebab | 197 | 18.4 | 6.2 | 11.3 | 1 kebab 55 g | 102 | 108 | 120 |
| Fish tikka | 148 | 21.6 | 2.6 | 5.9 | 1 piece 35 g | 46 | 52 | 60 |
| Tandoori prawns | 129 | 15.1 | 2.9 | 6.1 | 1 plate 150 g | 164 | 193 | 238 |
| Dhaba chicken | 131 | 9.4 | 5.5 | 8.1 | 1 katori (200 ml) 220 g | 225 | 287 | 376 |
| Chicken bhuna | 131 | 11.2 | 7.0 | 6.8 | 1 katori (200 ml) 210 g | 231 | 275 | 342 |
| Chicken do pyaza | 155 | 15.6 | 3.9 | 8.5 | 1 katori (200 ml) 210 g | 281 | 326 | 402 |
| Achari chicken | 147 | 17.0 | 4.6 | 6.6 | 1 katori (200 ml) 210 g | 270 | 309 | 373 |
| Chana palak | 107 | 4.6 | 14.2 | 4.2 | 1 katori (200 ml) 210 g | 198 | 225 | 281 |
| Dal palak | 92 | 4.5 | 13.4 | 2.6 | 1 katori (200 ml) 205 g | 168 | 188 | 231 |
| Methi dal | 83 | 3.5 | 11.7 | 2.8 | 1 katori (200 ml) 205 g | 148 | 170 | 217 |
| Butter naan | 325 | 7.3 | 47.7 | 11.3 | 1 naan 98 g | – | 317 | – |
| Butter roti | 303 | 8.3 | 42.6 | 12.9 | 1 roti 59 g | – | 178 | – |
| Chole bhature | 196 | 5.1 | 25.8 | 8.2 | 1 plate (2 bhature) 360 g | – | 704 | – |
| Chole kulche | 161 | 5.0 | 25.0 | 4.7 | 1 plate (2 kulche) 312 g | – | 501 | – |
| Chole chawal | 110 | 3.4 | 19.4 | 2.2 | 1 plate 370 g | – | 408 | – |
| Rajma chawal | 105 | 3.5 | 18.8 | 1.8 | 1 plate 370 g | – | 389 | – |
| Makki di roti sarson da saag | 145 | 2.9 | 22.5 | 5.4 | 1 plate (2 roti) 358 g | – | 519 | – |
| Samosa chole | 246 | 4.4 | 24.2 | 14.9 | 1 plate (2 samosas) 312 g | – | 765 | – |
| Punjabi thali | 150 | 4.8 | 19.3 | 6.3 | 1 thali, eaten once through 746 g | – | 1116 | – |
| Rumali roti | 283 | 8.5 | 52.0 | 5.0 | 1 rumali roti 47 g | – | 132 | – |
| Koki | 343 | 8.8 | 47.2 | 15.3 | 1 koki 67 g | 200 | 230 | 271 |
| Sheermal | 396 | 7.8 | 48.5 | 18.6 | 1 sheermal 65 g | – | 257 | – |
| Pathiri | 233 | 3.5 | 47.3 | 2.7 | 1 pathiri 21 g | 46 | 48 | 51 |
| Ragi mudde | 119 | 3.4 | 23.4 | 1.3 | 1 ball 200 g | – | 238 | – |
| Ragi roti | 279 | 6.7 | 46.7 | 7.3 | 1 roti 48 g | 125 | 135 | 156 |
| Akki roti | 260 | 3.7 | 45.0 | 7.2 | 1 roti 80 g | 191 | 208 | 242 |
| Schezwan noodles | 125 | 3.6 | 20.8 | 3.2 | 1 plate 280 g | 318 | 351 | 419 |
| Chilli garlic noodles | 161 | 4.7 | 26.4 | 4.0 | 1 plate 280 g | 407 | 450 | 533 |
| Triple schezwan rice | 124 | 2.4 | 18.4 | 4.6 | 1 plate 521 g | 547 | 644 | 785 |
| Paneer Manchurian | 208 | 7.2 | 9.4 | 16.0 | 1 plate 220 g | 383 | 457 | 561 |
| Chicken Manchurian | 179 | 17.6 | 5.2 | 9.4 | 1 plate 220 g | 326 | 394 | 476 |
| American chopsuey | 215 | 3.4 | 23.5 | 12.1 | 1 plate 300 g | 561 | 644 | 763 |
| Chilli mushroom | 139 | 2.7 | 16.1 | 7.7 | 1 plate 200 g | 213 | 278 | 369 |
| Chilli baby corn | 182 | 2.8 | 21.6 | 10.3 | 1 plate 200 g | 279 | 364 | 481 |
| Crispy corn | 299 | 3.9 | 35.5 | 17.0 | 1 plate 150 g | 386 | 448 | 551 |
| Chinese bhel | 282 | 5.1 | 28.6 | 17.0 | 1 plate 180 g | 419 | 508 | 633 |
| Paneer 65 | 343 | 10.8 | 21.4 | 24.0 | 1 plate 180 g | 547 | 617 | 705 |
| Gobi 65 | 238 | 3.9 | 21.9 | 16.0 | 1 plate 150 g | 297 | 357 | 459 |
| Schezwan chutney | 368 | 2.9 | 24.0 | 30.7 | 1 tablespoon 16 g | 38 | 59 | 80 |
| Chicken lollipop | 301 | 19.1 | 10.1 | 20.0 | 1 lollipop (meat, no bone) 35 g | 94 | 105 | 131 |
| Fried momos | 339 | 5.9 | 40.4 | 17.5 | 1 momo 25 g | 71 | 85 | 108 |
| Tandoori momos | 187 | 4.8 | 27.3 | 6.7 | 1 momo 40 g | 65 | 74 | 92 |
| Paneer pulao | 216 | 6.7 | 23.4 | 10.4 | 1 plate 260 g | 509 | 560 | 634 |
| Chicken pulao | 180 | 10.1 | 19.1 | 6.7 | 1 plate 300 g | 471 | 540 | 635 |
| Mutton pulao | 170 | 9.8 | 22.1 | 4.6 | 1 plate 300 g | 467 | 511 | 570 |
| Pudina rice | 167 | 3.7 | 28.3 | 4.4 | 1 plate 240 g | 368 | 401 | 450 |
| Corn pulao | 162 | 3.1 | 27.8 | 4.5 | 1 plate 240 g | 349 | 389 | 457 |
| Methi pulao | 168 | 2.9 | 25.6 | 6.0 | 1 plate 240 g | 343 | 403 | 485 |
| Palak rice | 143 | 3.4 | 24.1 | 4.0 | 1 plate 240 g | 316 | 343 | 385 |
| Palak khichdi | 89 | 3.0 | 14.0 | 2.5 | 1 katori (200 ml) 200 g | 158 | 177 | 207 |
| Bajra khichdi | 91 | 3.7 | 14.0 | 2.5 | 1 katori (200 ml) 200 g | 166 | 182 | 217 |
| Mushroom biryani | 165 | 3.5 | 21.4 | 7.7 | 1 plate 300 g | 426 | 496 | 594 |
| Prawn biryani | 144 | 6.4 | 23.3 | 2.6 | 1 plate 300 g | 406 | 433 | 486 |
| Fish biryani | 158 | 9.5 | 20.2 | 4.2 | 1 plate 300 g | 431 | 473 | 528 |
| Paneer biryani | 198 | 5.7 | 25.3 | 8.2 | 1 plate 300 g | 543 | 592 | 652 |
| Kolkata biryani | 186 | 7.9 | 25.0 | 5.9 | 1 plate 400 g | 671 | 746 | 823 |
| Soya biryani | 179 | 5.0 | 24.4 | 7.2 | 1 plate 300 g | 502 | 538 | 587 |
| Ghee rice | 208 | 3.3 | 29.7 | 8.5 | 1 katori (200 ml) 160 g | 287 | 333 | 379 |
| Capsicum rice | 159 | 3.0 | 26.7 | 4.5 | 1 plate 240 g | 344 | 381 | 438 |
| Coconut milk rice | 213 | 3.7 | 26.2 | 11.0 | 1 plate 240 g | 506 | 512 | 523 |
| Raw mango rice | 186 | 3.8 | 26.6 | 7.4 | 1 plate 240 g | 403 | 445 | 508 |
| Haldi doodh | 78 | 3.3 | 8.9 | 3.3 | 1 glass 220 g | – | 171 | – |
| Cold coffee | 87 | 2.8 | 12.8 | 2.8 | 1 glass (250 ml) 250 g | – | 216 | – |
| Mango shake | 71 | 1.7 | 13.7 | 1.6 | 1 glass (250 ml) 250 g | – | 179 | – |
| Banana shake | 78 | 2.3 | 13.7 | 2.1 | 1 glass (250 ml) 250 g | – | 196 | – |
| Chikoo shake | 81 | 2.3 | 12.8 | 2.5 | 1 glass (250 ml) 250 g | – | 202 | – |
| Dates shake | 103 | 3.0 | 17.1 | 3.2 | 1 glass (250 ml) 250 g | – | 258 | – |
| Rose lassi | 88 | 2.5 | 14.5 | 2.4 | 1 glass (250 ml) 250 g | – | 219 | – |
| Piyush | 102 | 3.7 | 13.2 | 4.0 | 1 glass (250 ml) 250 g | – | 254 | – |
| Mohabbat ka sharbat | 81 | 1.8 | 15.4 | 1.7 | 1 glass (250 ml) 250 g | – | 203 | – |
| Rooh afza milk | 81 | 2.7 | 11.5 | 2.8 | 1 glass (250 ml) 250 g | – | 202 | – |
| Rooh afza sharbat | 29 | 0.0 | 7.5 | 0.0 | 1 glass (250 ml) 250 g | – | 72 | – |
| Fresh lime soda | 23 | 0.1 | 6.2 | 0.1 | 1 glass (250 ml) 250 g | – | 57 | – |
| Ragi malt | 70 | 0.9 | 14.5 | 1.2 | 1 glass (250 ml) 240 g | – | 167 | – |
| Hot chocolate | 123 | 3.3 | 12.8 | 7.2 | 1 cup 220 g | – | 270 | – |
| Watermelon juice | 22 | 0.4 | 5.5 | 0.1 | 1 glass (250 ml) 250 g | – | 54 | – |
| Sugarcane juice | 47 | 0.0 | 12.1 | 0.0 | 1 glass (250 ml) 250 g | – | 117 | – |
| Coconut water | 19 | 0.7 | 3.7 | 0.2 | 1 glass (240 ml) 240 g | – | 46 | – |
| Imarti | 370 | 8.5 | 57.6 | 12.7 | 1 imarti 35 g | 116 | 130 | 142 |
| Boondi ladoo | 442 | 6.4 | 55.2 | 22.5 | 1 ladoo 35 g | 125 | 155 | 172 |
| Sweet boondi | 421 | 6.6 | 54.5 | 20.0 | 1 katori (200 ml) 100 g | 363 | 420 | 500 |
| Moong dal ladoo | 438 | 13.3 | 64.9 | 15.0 | 1 ladoo 33 g | 122 | 143 | 159 |
| Sunnundalu | 448 | 16.2 | 59.2 | 17.4 | 1 ladoo 33 g | 123 | 147 | 166 |
| Malai ladoo | 375 | 17.5 | 26.1 | 22.7 | 1 ladoo 38 g | – | 143 | – |
| Besan barfi | 516 | 8.6 | 53.0 | 30.3 | 1 piece 30 g | 119 | 155 | 173 |
| Pista barfi | 451 | 13.4 | 43.1 | 26.7 | 1 piece 30 g | – | 135 | – |
| Badam barfi | 461 | 13.9 | 41.1 | 28.4 | 1 piece 30 g | – | 138 | – |
| Badam katli | 459 | 8.3 | 55.5 | 25.1 | 1 piece 15 g | – | 69 | – |
| Chocolate barfi | 432 | 11.9 | 48.3 | 22.2 | 1 piece 30 g | – | 130 | – |
| Mango barfi | 390 | 9.8 | 49.7 | 18.3 | 1 piece 30 g | – | 117 | – |
| Moong dal barfi | 483 | 8.8 | 54.4 | 26.6 | 1 piece 30 g | 113 | 145 | 161 |
| Kaju pista roll | 470 | 10.9 | 51.4 | 27.1 | 1 roll 20 g | – | 94 | – |
| Kala jamun | 371 | 8.5 | 49.7 | 16.0 | 1 kala jamun 45 g | 155 | 167 | 188 |
| Bread gulab jamun | 325 | 4.7 | 49.8 | 12.4 | 1 piece 42 g | 120 | 136 | 156 |
| Rajbhog | 235 | 7.7 | 28.2 | 10.5 | 1 rajbhog 60 g | – | 141 | – |
| Chhena poda | 368 | 14.8 | 31.7 | 20.7 | 1 slice 54 g | – | 199 | – |
| Karachi halwa | 421 | 1.0 | 69.9 | 16.0 | 1 piece 25 g | 90 | 105 | 115 |
| Badam halwa | 461 | 6.9 | 36.2 | 33.8 | 1 small serving 60 g | 228 | 276 | 306 |
| Beetroot halwa | 243 | 6.5 | 21.6 | 15.3 | 1 katori (200 ml) 150 g | 329 | 364 | 397 |
| Besan halwa | 350 | 6.0 | 29.8 | 23.3 | 1 katori (200 ml) 150 g | 396 | 525 | 629 |
| Banana halwa | 315 | 1.4 | 60.9 | 8.8 | 1 piece 35 g | 98 | 110 | 122 |
| Dates halwa | 401 | 1.9 | 47.4 | 24.7 | 1 piece 35 g | 104 | 140 | 169 |
| Bread halwa | 305 | 4.9 | 35.8 | 16.2 | 1 katori (200 ml) 150 g | 380 | 458 | 520 |
| Ashoka halwa | 312 | 4.9 | 41.6 | 14.8 | 1 katori (200 ml) 150 g | 379 | 467 | 539 |
| Rava kesari | 251 | 2.5 | 39.7 | 9.6 | 1 katori (200 ml) 150 g | 323 | 376 | 431 |
| Pineapple sheera | 238 | 2.4 | 31.4 | 11.9 | 1 katori (200 ml) 150 g | 282 | 357 | 418 |
| Khaja | 504 | 5.2 | 58.1 | 28.0 | 1 piece 25 g | 114 | 126 | 146 |
| Chandrakala | 471 | 9.1 | 52.3 | 25.2 | 1 piece 40 g | 181 | 188 | 204 |
| Lavang latika | 445 | 9.6 | 54.4 | 21.3 | 1 piece 25 g | 108 | 113 | 123 |
| Adhirasam | 401 | 3.2 | 70.4 | 12.0 | 1 adhirasam 28 g | 99 | 112 | 131 |
| Narkel naru | 403 | 1.6 | 64.0 | 17.6 | 1 naru 28 g | 110 | 113 | 115 |
| Fruit custard | 98 | 2.5 | 17.6 | 2.3 | 1 katori (200 ml) 200 g | – | 195 | – |
| Fruit cream | 161 | 2.0 | 20.1 | 9.1 | 1 katori (200 ml) 150 g | – | 241 | – |
| Sitaphal basundi | 153 | 5.4 | 21.7 | 5.6 | 1 katori (200 ml) 160 g | – | 245 | – |
| Carrot kheer | 156 | 3.9 | 18.4 | 7.8 | 1 katori (200 ml) 190 g | 269 | 296 | 316 |
| Sabudana kheer | 127 | 2.9 | 21.1 | 3.6 | 1 katori (200 ml) 195 g | – | 247 | – |
| Ada pradhaman | 241 | 2.3 | 30.4 | 13.2 | 1 katori (200 ml) 200 g | 463 | 483 | 497 |
| Moong dal payasam | 204 | 4.1 | 31.8 | 7.7 | 1 katori (200 ml) 200 g | 401 | 408 | 415 |
| Paneer kheer | 148 | 5.7 | 15.8 | 7.2 | 1 katori (200 ml) 195 g | – | 288 | – |
| Lauki kheer | 124 | 3.4 | 17.5 | 4.8 | 1 katori (200 ml) 190 g | 225 | 235 | 243 |
| Badam kheer | 142 | 5.1 | 15.2 | 7.2 | 1 katori (200 ml) 195 g | – | 277 | – |
| Dharwad peda | 431 | 14.2 | 55.0 | 17.7 | 1 peda 25 g | – | 108 | – |
| Mathura peda | 456 | 11.8 | 53.4 | 22.4 | 1 peda 25 g | – | 114 | – |
| Mawa modak | 449 | 12.9 | 46.1 | 24.1 | 1 modak 30 g | – | 135 | – |
| Fried modak | 422 | 5.1 | 53.4 | 22.2 | 1 modak 32 g | 127 | 135 | 153 |
| Mawa cake | 407 | 8.4 | 48.0 | 20.8 | 1 slice 80 g | – | 326 | – |
| Bebinca | 393 | 4.8 | 46.2 | 22.0 | 1 slice 60 g | – | 236 | – |
| Aam papad | 304 | 2.7 | 72.0 | 3.3 | 1 piece 15 g | – | 46 | – |
| Revdi | 439 | 5.0 | 78.2 | 14.0 | 1 revdi 5 g | – | 22 | – |
| Mukhwas | 430 | 14.0 | 49.9 | 25.3 | 1 teaspoon 4 g | – | 17 | – |
| Gulkand | 363 | 0.0 | 93.9 | 0.0 | 1 tablespoon 20 g | – | 73 | – |
| Tilachi poli | 371 | 9.0 | 52.9 | 15.7 | 1 poli 75 g | 263 | 278 | 293 |
| Matki usal | 107 | 4.1 | 13.6 | 4.5 | 1 katori (200 ml) 200 g | 182 | 214 | 276 |
| Chawli usal | 103 | 2.8 | 9.2 | 6.6 | 1 katori (200 ml) 200 g | 172 | 206 | 274 |
| Zunka | 201 | 5.9 | 17.3 | 12.3 | 1 katori (200 ml) 130 g | 202 | 262 | 321 |
| Shev bhaji | 155 | 2.2 | 8.0 | 13.3 | 1 katori (200 ml) 220 g | 282 | 340 | 424 |
| Thecha | 266 | 10.4 | 17.3 | 19.7 | 1 tablespoon 15 g | 37 | 40 | 46 |
| Kashmiri dum aloo | 113 | 1.6 | 12.3 | 6.7 | 1 katori (200 ml) 200 g | 171 | 226 | 304 |
| Lauki yakhni | 46 | 1.8 | 4.5 | 2.6 | 1 katori (200 ml) 200 g | 82 | 93 | 115 |
| Veg korma | 91 | 2.2 | 9.0 | 5.6 | 1 katori (200 ml) 210 g | 162 | 190 | 251 |
| Dalma | 81 | 2.7 | 14.7 | 1.5 | 1 katori (200 ml) 210 g | 162 | 170 | 189 |
| Sai bhaji | 117 | 5.1 | 15.2 | 4.9 | 1 katori (200 ml) 210 g | 209 | 245 | 318 |
| Papad ki sabzi | 93 | 3.9 | 9.2 | 4.8 | 1 katori (200 ml) 200 g | 159 | 187 | 240 |
| Egg masala | 160 | 5.7 | 5.9 | 13.0 | 1 katori (200 ml) 220 g | 275 | 352 | 477 |
| Akuri | 165 | 8.7 | 4.4 | 12.5 | 1 serving (2 eggs) 130 g | 184 | 214 | 261 |
| Egg fry | 255 | 11.3 | 3.9 | 21.8 | 1 serving (2 eggs) 119 g | 234 | 304 | 417 |
| Pepper chicken | 182 | 17.3 | 7.0 | 9.6 | 1 katori (200 ml) 180 g | 275 | 327 | 432 |
| Andhra chicken curry | 137 | 9.3 | 5.2 | 9.0 | 1 katori (200 ml) 210 g | 221 | 287 | 380 |
| Andhra chicken fry | 148 | 17.5 | 8.3 | 5.1 | 1 katori (200 ml) 170 g | 235 | 251 | 321 |
| Chicken ghee roast | 227 | 18.0 | 6.6 | 14.3 | 1 katori (200 ml) 180 g | 319 | 409 | 479 |
| Chicken sukka | 228 | 17.4 | 8.4 | 14.1 | 1 katori (200 ml) 180 g | 344 | 410 | 488 |
| Chicken cafreal | 195 | 19.4 | 5.2 | 10.7 | 1 leg piece 130 g | 218 | 254 | 304 |
| Kerala chicken curry | 139 | 11.3 | 5.1 | 8.4 | 1 katori (200 ml) 215 g | 279 | 298 | 326 |
| Chicken changezi | 159 | 10.4 | 7.5 | 10.1 | 1 katori (200 ml) 210 g | 261 | 335 | 408 |
| Chicken keema | 151 | 9.7 | 5.6 | 10.5 | 1 katori (200 ml) 190 g | 238 | 287 | 366 |
| Keema masala | 271 | 13.1 | 3.6 | 22.7 | 1 katori (200 ml) 190 g | 474 | 516 | 575 |
| Laal maas | 141 | 12.0 | 4.9 | 8.1 | 1 katori (200 ml) 210 g | 237 | 295 | 375 |
| Bhuna gosht | 156 | 12.3 | 5.1 | 9.6 | 1 katori (200 ml) 190 g | 231 | 296 | 386 |
| Prawn masala | 108 | 8.8 | 4.9 | 6.0 | 1 katori (200 ml) 200 g | 170 | 215 | 286 |
| Fish molee | 154 | 9.1 | 5.0 | 11.5 | 1 katori (200 ml) 220 g | 304 | 338 | 378 |
| Crab curry | 143 | 5.4 | 6.5 | 11.1 | 1 katori (200 ml) 210 g | 250 | 299 | 360 |
| Potato roast | 190 | 2.4 | 18.7 | 12.3 | 1 katori (200 ml) 130 g | 178 | 246 | 354 |
| Paruppu usili | 152 | 5.7 | 18.5 | 7.1 | 1 katori (200 ml) 120 g | 154 | 182 | 241 |
| Tomato pachadi | 67 | 2.2 | 5.1 | 4.6 | 1 small bowl 100 g | 63 | 67 | 73 |
| Erissery | 85 | 2.8 | 9.3 | 4.6 | 1 katori (200 ml) 180 g | 140 | 153 | 178 |
| Olan | 148 | 2.8 | 8.8 | 12.4 | 1 katori (200 ml) 190 g | 266 | 281 | 310 |
| Parippu curry | 100 | 4.3 | 12.7 | 4.0 | 1 katori (200 ml) 200 g | 182 | 201 | 236 |
| Tomato pappu | 92 | 3.5 | 13.0 | 3.3 | 1 katori (200 ml) 205 g | 164 | 189 | 240 |
| Lemon rasam | 28 | 1.1 | 4.0 | 1.0 | 1 katori (200 ml) 200 g | 48 | 55 | 70 |
| Poondu kuzhambu | 78 | 1.6 | 9.3 | 4.5 | 1 katori (200 ml) 200 g | 125 | 155 | 219 |
| Poori masala | 88 | 1.7 | 13.5 | 3.3 | 1 katori (200 ml) 170 g | 127 | 150 | 198 |
| Chanar dalna | 163 | 5.9 | 6.7 | 13.0 | 1 katori (200 ml) 210 g | 286 | 343 | 427 |
| Beguni | 354 | 8.0 | 25.1 | 25.0 | 1 beguni 31 g | 86 | 110 | 139 |
| Aloo chop | 283 | 6.4 | 24.7 | 18.0 | 1 chop 52 g | 126 | 146 | 204 |
| Vegetable chop | 250 | 4.0 | 26.1 | 15.0 | 1 chop 54 g | 103 | 134 | 216 |
| Murukku | 522 | 7.5 | 59.6 | 28.0 | 1 small murukku 9 g | 44 | 47 | 68 |
| Thattai | 519 | 6.1 | 59.7 | 28.5 | 1 thattai 15 g | 69 | 78 | 87 |
| Ribbon pakoda | 513 | 10.0 | 55.8 | 28.0 | 1 small bowl (30 g) 30 g | 140 | 154 | 169 |
| Kodubale | 542 | 6.0 | 56.4 | 32.5 | 1 ring 7 g | 36 | 40 | 42 |
| Kara boondi | 542 | 14.2 | 40.9 | 37.0 | 1 small bowl (30 g) 30 g | 147 | 163 | 176 |
| Maddur vada | 439 | 6.6 | 46.2 | 25.4 | 1 vada 45 g | 174 | 198 | 224 |
| Goli baje | 306 | 6.1 | 36.8 | 14.8 | 1 piece 22 g | 57 | 67 | 79 |
| Mangalore buns | 342 | 6.5 | 48.1 | 14.8 | 1 bun 43 g | 127 | 147 | 170 |
| Punugulu | 298 | 5.1 | 35.9 | 14.8 | 1 piece 14 g | 35 | 42 | 51 |
| Pazham pori | 279 | 2.8 | 37.0 | 14.3 | 1 piece 46 g | 108 | 129 | 171 |
| Raw banana bajji | 312 | 4.6 | 33.2 | 18.0 | 1 bajji 22 g | 60 | 69 | 94 |
| Cheese dosa | 284 | 8.2 | 35.7 | 12.1 | 1 dosa 109 g | – | 310 | – |
| Paneer dosa | 281 | 8.9 | 30.1 | 13.9 | 1 dosa 127 g | 350 | 358 | 373 |
| Set dosa | 209 | 5.3 | 41.4 | 2.0 | 1 set dosa 65 g | 132 | 136 | 143 |
| Ragi dosa | 260 | 8.1 | 44.6 | 5.5 | 1 dosa 50 g | 121 | 130 | 147 |
| Podi idli | 225 | 6.4 | 37.4 | 5.4 | 1 plate 125 g | 260 | 282 | 322 |
| Kanchipuram idli | 186 | 6.4 | 33.3 | 3.0 | 1 idli 45 g | 80 | 84 | 91 |
| Idli upma | 175 | 5.1 | 31.5 | 3.2 | 1 plate 165 g | 270 | 288 | 323 |
| Semiya upma | 153 | 4.4 | 22.4 | 5.2 | 1 plate 208 g | 284 | 318 | 383 |
| Bread upma | 164 | 4.5 | 21.1 | 7.3 | 1 plate 188 g | 275 | 309 | 376 |
| Rava khichdi | 116 | 2.8 | 14.4 | 5.3 | 1 katori (200 ml) 170 g | 162 | 197 | 264 |
| Kothu parotta | 221 | 4.9 | 18.7 | 14.3 | 1 plate 269 g | 537 | 596 | 716 |
| Chickpea sundal | 198 | 9.5 | 29.5 | 5.3 | 1 katori (200 ml) 130 g | 247 | 257 | 277 |
| Unniyappam | 356 | 3.2 | 59.9 | 11.9 | 1 unniyappam 20 g | 62 | 72 | 85 |
| Vada curry | 103 | 3.5 | 12.8 | 4.7 | 1 katori (200 ml) 200 g | 182 | 206 | 245 |
| Masala idli | 176 | 4.3 | 27.5 | 5.4 | 1 plate (3 idlis) 174 g | 270 | 307 | 382 |
| Dahi kebab | 209 | 11.7 | 14.3 | 12.0 | 1 kebab 45 g | 77 | 94 | 134 |
| Sprouts salad | 32 | 1.9 | 7.3 | 0.2 | 1 katori (200 ml) 120 g | – | 39 | – |
| Bread omelette | 202 | 8.4 | 21.9 | 8.8 | 1 bread omelette (1 egg, 2 slices) 139 g | 255 | 280 | 320 |
| Egg sandwich | 268 | 9.1 | 14.3 | 19.2 | 1 sandwich (2 eggs) 197 g | – | 526 | – |
| Bun maska | 428 | 7.0 | 37.3 | 28.5 | 1 bun maska 93 g | 303 | 397 | 490 |
| Cheese chutney sandwich | 345 | 11.7 | 28.2 | 20.8 | 1 sandwich (2 slices) 105 g | – | 363 | – |
| Chutney sandwich | 195 | 4.8 | 25.4 | 8.5 | 1 sandwich (2 slices) 115 g | – | 224 | – |
| Veg mayo sandwich | 289 | 4.6 | 24.6 | 19.3 | 1 sandwich (2 slices) 121 g | – | 349 | – |
| Chicken sandwich | 253 | 9.7 | 18.4 | 15.4 | 1 sandwich (2 slices) 159 g | – | 402 | – |
| Bread pizza | 180 | 7.1 | 20.3 | 8.1 | 1 bread pizza (1 slice) 118 g | – | 212 | – |
| Masala pasta | 145 | 4.0 | 20.9 | 5.2 | 1 plate 250 g | 320 | 362 | 441 |
| White sauce pasta | 142 | 4.9 | 18.0 | 5.7 | 1 plate 270 g | – | 384 | – |
| Khow suey | 124 | 2.2 | 10.3 | 8.9 | 1 bowl 491 g | 543 | 607 | 678 |
| Tameta na bhajiya | 197 | 4.9 | 20.2 | 11.0 | 1 piece 35 g | 59 | 69 | 87 |
| Rusk | 439 | 12.9 | 69.1 | 12.5 | 1 rusk 11 g | – | 48 | – |
| Khari biscuit | 556 | 7.4 | 45.5 | 38.4 | 1 khari 12 g | – | 67 | – |
| Vada pav | 283 | 7.0 | 34.4 | 13.5 | 1 vada pav 112 g | 258 | 316 | 397 |
| Masala pav | 167 | 4.6 | 22.6 | 6.9 | 1 masala pav 123 g | 180 | 204 | 252 |
| Egg roll | 242 | 6.4 | 24.4 | 13.2 | 1 roll 188 g | 420 | 456 | 527 |
| Veg frankie | 168 | 4.7 | 26.1 | 5.9 | 1 roll 128 g | 189 | 215 | 268 |
| Bread roll | 374 | 5.1 | 32.6 | 25.4 | 1 roll 72 g | 208 | 269 | 307 |
| Veg cutlet | 265 | 4.6 | 28.7 | 15.0 | 1 cutlet 43 g | 89 | 113 | 178 |
| Hara bhara kabab | 208 | 5.6 | 25.1 | 10.0 | 1 kabab 35 g | 59 | 73 | 103 |
| Veg puff | 267 | 4.1 | 26.8 | 16.3 | 1 puff 110 g | 281 | 294 | 321 |
| Egg puff | 314 | 8.1 | 23.2 | 21.1 | 1 puff (half an egg) 70 g | 213 | 219 | 228 |
| Paneer puff | 403 | 9.4 | 26.6 | 29.1 | 1 puff 90 g | 351 | 363 | 385 |
| Chilli cheese toast | 293 | 12.3 | 26.9 | 15.1 | 1 slice 56 g | – | 165 | – |
| Masala toast sandwich | 168 | 3.7 | 21.4 | 7.8 | 1 sandwich (2 slices) 299 g | 435 | 501 | 636 |
| Cheese masala toast | 216 | 7.5 | 19.4 | 12.6 | 1 slice 114 g | 227 | 247 | 286 |
| Paneer sandwich | 232 | 7.8 | 25.1 | 11.3 | 1 sandwich (2 slices) 130 g | 273 | 301 | 360 |
| Masala corn | 123 | 3.1 | 17.5 | 6.1 | 1 cup 125 g | 127 | 154 | 206 |
| Masala papad | 87 | 3.4 | 11.9 | 3.3 | 1 masala papad 116 g | 89 | 100 | 123 |
| Aloo tikki chaat | 156 | 2.3 | 16.9 | 9.2 | 1 plate (2 tikki) 222 g | 274 | 345 | 432 |
| Mirchi vada | 274 | 5.8 | 23.6 | 18.0 | 1 mirchi vada 65 g | 154 | 178 | 252 |
| Paneer samosa | 334 | 12.6 | 32.7 | 17.0 | 1 small samosa 23 g | 73 | 78 | 101 |
| Keema samosa | 362 | 12.3 | 28.4 | 22.0 | 1 small samosa 26 g | 86 | 94 | 119 |
| Masala Maggi | 111 | 2.7 | 15.2 | 4.6 | 1 pack (70 g dry) with vegetables 359 g | 382 | 398 | 429 |
| Aloo tikki burger | 215 | 5.3 | 28.0 | 9.3 | 1 large home burger 336 g | 674 | 720 | 786 |
| Corn cheese balls | 304 | 6.7 | 27.6 | 19.0 | 1 ball 41 g | 102 | 123 | 165 |
| Chicken pakora | 230 | 21.1 | 9.5 | 11.7 | 1 piece 22 g | 41 | 51 | 60 |
| Egg pakora | 265 | 11.5 | 14.3 | 18.0 | 1 piece (half an egg) 44 g | 100 | 117 | 167 |
| Corn pakora | 329 | 8.0 | 26.4 | 22.3 | 1 pakora 17 g | 41 | 56 | 66 |
| Palak pakora | 396 | 8.0 | 30.9 | 27.3 | 1 pakora 15 g | 51 | 59 | 69 |
| Gobi pakora | 248 | 6.0 | 17.1 | 18.0 | 1 piece 25 g | 53 | 62 | 91 |
| Chicken cutlet | 231 | 12.5 | 16.0 | 13.0 | 1 cutlet 65 g | 125 | 151 | 201 |
| Fish cutlet | 227 | 12.3 | 17.7 | 12.0 | 1 cutlet 76 g | 143 | 172 | 239 |
| Misal pav | 113 | 3.4 | 13.8 | 5.2 | 1 plate (misal and 2 pav) 559 g | – | 632 | – |
| Usal pav | 167 | 6.1 | 24.9 | 5.1 | 1 plate (usal and 2 pav) 284 g | – | 475 | – |
| Bhurji pav | 196 | 8.1 | 18.7 | 9.9 | 1 plate (bhurji and 2 pav) 285 g | – | 558 | – |
| Keema pav | 295 | 12.1 | 18.5 | 19.2 | 1 plate (keema and 2 pav) 271 g | – | 799 | – |
| Zunka bhakri | 223 | 5.9 | 32.1 | 8.3 | 1 plate (2 bhakri) 216 g | – | 481 | – |
| Pithla bhakri | 120 | 3.2 | 20.5 | 3.2 | 1 plate (2 bhakri) 289 g | – | 348 | – |
| Varan bhaat | 101 | 2.7 | 18.6 | 1.7 | 1 plate 363 g | – | 368 | – |
| Idli sambar | 99 | 3.3 | 16.3 | 2.5 | 1 plate (2 idli) 302 g | – | 300 | – |
| Vada sambar | 108 | 4.4 | 13.8 | 4.3 | 1 plate (2 vada) 305 g | – | 328 | – |
| Idli vada | 112 | 4.0 | 17.4 | 3.2 | 1 plate (2 idli, 1 vada) 337 g | – | 376 | – |
| Dosa sambar | 158 | 4.1 | 22.4 | 5.9 | 1 plate (2 home-size dosas) 271 g | – | 427 | – |
| Sambar rice | 88 | 2.5 | 17.5 | 0.9 | 1 plate 363 g | – | 320 | – |
| Rasam rice | 80 | 1.6 | 14.8 | 1.5 | 1 plate 358 g | – | 285 | – |
| Puttu kadala | 163 | 3.9 | 26.7 | 4.7 | 1 plate 358 g | – | 585 | – |
| Appam stew | 142 | 2.1 | 15.8 | 8.3 | 1 plate (2 appam) 309 g | – | 439 | – |
| Parotta kurma | 196 | 3.4 | 20.7 | 11.4 | 1 plate (2 parotta) 325 g | – | 638 | – |
| Luchi alur dom | 215 | 3.7 | 26.1 | 10.6 | 1 plate (4 luchi) 345 g | – | 743 | – |
| Machher jhol bhaat | 112 | 4.7 | 15.4 | 3.4 | 1 plate 341 g | – | 383 | – |
| South Indian thali | 95 | 2.9 | 15.8 | 2.3 | 1 thali, eaten once through 801 g | – | 761 | – |
| Lasan nu shaak | 153 | 2.9 | 13.0 | 10.5 | 1 katori (150 g) 150 g | 206 | 229 | 257 |
| Ponk | 194 | 6.3 | 42.5 | 2.0 | 1 katori (200 ml) 100 g | – | 194 | – |
| Ponk bhel | 146 | 4.6 | 27.7 | 3.3 | 1 bowl 135 g | – | 197 | – |
| Bhakhri pizza | 281 | 8.7 | 30.6 | 15.1 | 1 small bhakhri pizza 52 g | – | 146 | – |
| Surti anda ghotala | 122 | 7.1 | 5.0 | 8.3 | 1 plate (2 eggs), without pav 201 g | 214 | 244 | 304 |
| Dahi cheeni | 85 | 3.2 | 11.7 | 3.0 | 1 katori (150 g dahi, 1 tablespoon sugar) 162 g | – | 138 | – |
| Surti aloo puri | 190 | 6.4 | 26.3 | 7.4 | 1 plate (6 small maida puri, ragda, chutneys, sev) 221 g | – | 419 | – |
| Ponk vada | 293 | 7.5 | 38.5 | 14.0 | 1 vada 25 g | 66 | 73 | 83 |
| Kand puri | 372 | 6.0 | 26.8 | 27.3 | 1 slice 20 g | 63 | 74 | 88 |
| Sata | 466 | 4.4 | 71.5 | 18.7 | 1 sata 50 g | 219 | 233 | 253 |
| Dalia chikki | 406 | 13.3 | 72.8 | 8.1 | 1 piece 20 g | – | 81 | – |
| Anjeer pak | 385 | 6.5 | 57.8 | 17.7 | 1 piece 30 g | – | 115 | – |
| Katlu | 542 | 6.1 | 53.0 | 35.8 | 1 piece 45 g | – | 244 | – |
| Kachariyu | 484 | 10.2 | 49.0 | 30.9 | 1 heaped tablespoon 20 g | – | 97 | – |
| Masala khakhra | 450 | 12.7 | 61.1 | 19.5 | 1 khakhra 13 g | 49 | 59 | 72 |
| Vagharela mamra | 475 | 12.3 | 50.3 | 26.8 | 1 katori (200 ml) 25 g | 103 | 119 | 134 |
| Amla murabba | 260 | 0.6 | 65.1 | 0.8 | 1 amla with syrup 35 g | – | 91 | – |
| Lagan nu achaar | 249 | 1.4 | 62.9 | 0.5 | 1 tablespoon 20 g | – | 50 | – |
| Rangoon vaal nu shaak | 140 | 7.4 | 21.3 | 3.3 | 1 katori (200 ml) 190 g | 244 | 266 | 310 |
| Val ni dal | 182 | 8.6 | 26.4 | 5.4 | 1 katori (200 ml) 170 g | 276 | 310 | 359 |
| Mag na dhokla | 196 | 8.3 | 25.9 | 7.0 | 1 piece 30 g | 52 | 59 | 67 |
| Sandwich dhokla | 191 | 6.1 | 29.4 | 5.6 | 1 piece 45 g | 79 | 86 | 97 |
| Raab | 114 | 1.2 | 15.2 | 5.7 | 1 cup (200 ml) 200 g | – | 228 | – |
| Ukado | 18 | 0.2 | 4.6 | 0.1 | 1 cup (150 ml) 150 g | – | 27 | – |
| Kaju karela nu shaak | 247 | 4.5 | 24.5 | 16.1 | 1 katori (200 ml) 140 g | 296 | 346 | 406 |
| Bharela marcha | 228 | 7.5 | 23.0 | 12.8 | 1 stuffed chilli 45 g | 85 | 103 | 128 |
| Turiya patra | 135 | 3.5 | 16.4 | 6.9 | 1 katori (150 g) 159 g | 194 | 214 | 248 |
| Ratalu nu shaak | 278 | 4.1 | 27.6 | 17.9 | 1 katori (200 ml) 150 g | 337 | 417 | 498 |
| Trevti dal | 97 | 3.9 | 12.3 | 3.8 | 1 katori (200 ml) 205 g | 169 | 198 | 246 |
| Bathua raita | 59 | 3.8 | 5.7 | 2.7 | 1 katori (200 ml) 200 g | – | 117 | – |
| Pineapple raita | 67 | 2.1 | 11.3 | 1.8 | 1 small katori 150 g | – | 100 | – |
| Onion raita | 48 | 2.4 | 5.2 | 2.0 | 1 small katori 150 g | – | 71 | – |
| Mint raita | 58 | 3.0 | 5.4 | 2.9 | 1 small katori 120 g | – | 69 | – |
| Nimbu ka achar | 131 | 1.2 | 28.5 | 3.2 | 1 tablespoon 15 g | 18 | 20 | 21 |
| Lehsun ka achar | 286 | 3.8 | 19.4 | 23.1 | 1 tablespoon 12 g | 23 | 34 | 44 |
| Mixed pickle | 223 | 2.0 | 13.9 | 18.8 | 1 tablespoon 15 g | 22 | 33 | 42 |
| Gajar ka achar | 166 | 1.9 | 11.1 | 13.6 | 1 tablespoon 15 g | 17 | 25 | 35 |
| Mirchi ka achar | 237 | 2.7 | 10.7 | 21.9 | 1 tablespoon 15 g | 22 | 36 | 46 |
| Dal bukhara | 99 | 4.3 | 11.5 | 4.5 | 1 katori (200 ml) 205 g | 178 | 203 | 230 |
| Bhatt ki churkani | 120 | 7.2 | 8.5 | 6.6 | 1 katori (200 ml) 200 g | 218 | 240 | 271 |
| Urad dal | 80 | 4.5 | 12.6 | 1.6 | 1 katori (200 ml) 210 g | 157 | 168 | 190 |
| Rajma gogji | 79 | 4.2 | 12.1 | 1.8 | 1 katori (200 ml) 210 g | 150 | 165 | 187 |
| Dal pithi | 108 | 4.1 | 16.8 | 3.2 | 1 katori (200 ml) 210 g | 204 | 226 | 254 |
| Ker sangri | 181 | 4.5 | 18.4 | 11.9 | 1 katori (200 ml) 130 g | 173 | 236 | 310 |
| Aloo ke gutke | 154 | 2.2 | 16.8 | 9.2 | 1 katori (200 ml) 140 g | 163 | 216 | 290 |
| Gobi matar | 66 | 2.2 | 7.6 | 3.6 | 1 katori (200 ml) 150 g | 78 | 100 | 144 |
| Tawa sabzi | 112 | 1.9 | 11.4 | 7.3 | 1 small katori 150 g | 126 | 168 | 212 |
| Kafuli | 66 | 2.0 | 6.2 | 4.2 | 1 katori (200 ml) 200 g | 99 | 133 | 180 |
| Chana madra | 148 | 6.6 | 16.3 | 6.6 | 1 katori (200 ml) 200 g | 267 | 296 | 331 |
| Haak saag | 86 | 2.3 | 4.4 | 7.3 | 1 katori (200 ml) 190 g | 105 | 163 | 231 |
| Arbi masala | 134 | 2.3 | 15.7 | 7.3 | 1 katori (200 ml) 205 g | 219 | 274 | 327 |
| Siddu | 218 | 10.0 | 36.1 | 4.9 | 1 siddu 110 g | 233 | 240 | 247 |
| Babru | 345 | 10.4 | 40.7 | 17.0 | 1 babru 60 g | 182 | 207 | 241 |
| Bafla | 301 | 7.7 | 42.7 | 12.1 | 1 bafla 60 g | 151 | 180 | 228 |
| Bakarkhani | 385 | 8.4 | 61.2 | 11.4 | 1 bakarkhani 108 g | 400 | 414 | 442 |
| Multigrain roti | 256 | 10.1 | 52.2 | 2.4 | 1 roti (35 g) 35 g | – | 89 | – |
| Soya keema paratha | 204 | 8.3 | 25.8 | 9.0 | 1 paratha 114 g | 193 | 233 | 281 |
| Awadhi biryani | 186 | 8.1 | 24.4 | 5.8 | 1 plate 380 g | 649 | 705 | 778 |
| Khichda | 122 | 6.9 | 16.5 | 3.3 | 1 katori (200 ml) 210 g | 231 | 255 | 281 |
| Dal pitha | 177 | 6.0 | 32.2 | 2.7 | 1 pitha 50 g | 86 | 88 | 93 |
| Dhuska | 308 | 6.6 | 37.1 | 15.0 | 1 dhuska 50 g | 134 | 154 | 182 |
| Matar chaat | 113 | 6.5 | 21.9 | 0.3 | 1 plate 220 g | – | 248 | – |
| Fruit chaat | 67 | 0.7 | 17.3 | 0.3 | 1 bowl 200 g | – | 133 | – |
| Kanji vada | 58 | 2.7 | 6.5 | 2.6 | 1 glass with 3 vadas 250 g | 129 | 146 | 174 |
| Dal moth | 540 | 17.7 | 42.6 | 34.0 | 1 small handful 30 g | 143 | 162 | 174 |
| Garadu | 232 | 2.0 | 36.6 | 9.0 | 1 plate 150 g | 305 | 348 | 408 |
| Palak patta chaat | 186 | 5.3 | 21.6 | 9.0 | 1 plate 180 g | 287 | 335 | 392 |
| Paneer stuffed chilla | 222 | 9.8 | 13.1 | 14.7 | 1 chilla 90 g | 179 | 200 | 230 |
| Paneer stuffed moong dal chilla | 203 | 11.2 | 23.1 | 7.8 | 1 stuffed chilla 112 g | 206 | 226 | 254 |
| Sprouts chilla | 197 | 5.0 | 29.8 | 7.1 | 1 chilla (75 g) 75 g | 130 | 148 | 173 |
| Sattu ladoo | 533 | 10.9 | 51.8 | 31.9 | 1 ladoo 30 g | – | 160 | – |
| Parwal ki mithai | 281 | 7.3 | 36.5 | 12.6 | 1 piece 50 g | – | 140 | – |
| Makhan malai | 185 | 5.5 | 16.8 | 11.0 | 1 small kulhad (very light froth) 60 g | – | 111 | – |
| Bal mithai | 429 | 10.5 | 53.3 | 19.9 | 1 piece 30 g | – | 129 | – |
| Singori | 399 | 10.0 | 41.7 | 22.1 | 1 cone 40 g | – | 159 | – |
| Mawa bati | 387 | 8.0 | 42.1 | 21.4 | 1 bati 60 g | 221 | 232 | 251 |
| Jhangora ki kheer | 185 | 6.0 | 27.4 | 6.1 | 1 katori (200 ml) 200 g | – | 370 | – |
| Ganne ki kheer | 154 | 2.3 | 25.4 | 5.3 | 1 katori (200 ml) 200 g | – | 308 | – |
| Galouti kebab | 354 | 17.2 | 4.5 | 29.3 | 1 kebab 40 g | 130 | 141 | 157 |
| Kakori kebab | 385 | 19.1 | 5.8 | 31.4 | 1 kebab 60 g | 219 | 231 | 245 |
| Boti kebab | 203 | 21.5 | 4.7 | 10.7 | 1 piece 20 g | 34 | 41 | 49 |
| Chapli kebab | 338 | 16.4 | 6.5 | 27.4 | 1 kebab 75 g | 233 | 253 | 283 |
| Burra kebab | 178 | 23.8 | 2.2 | 7.8 | 1 chop, meat only 80 g | 126 | 143 | 165 |
| Brain masala | 122 | 6.8 | 5.3 | 8.4 | 1 katori (200 ml) 170 g | 183 | 208 | 247 |
| Gushtaba | 119 | 8.3 | 4.1 | 7.6 | 2 meatballs with gravy 220 g | 206 | 262 | 309 |
| Rista | 207 | 10.7 | 0.8 | 17.7 | 3 meatballs with gravy 220 g | 428 | 455 | 491 |
| Tabak maaz | 364 | 28.7 | 2.7 | 26.6 | 2 ribs, meat only 60 g | 207 | 218 | 236 |
| Mutton yakhni | 145 | 8.6 | 2.1 | 11.2 | 1 katori (200 ml) 210 g | 218 | 304 | 391 |
| Paya | 64 | 4.8 | 2.2 | 4.1 | 1 bowl 280 g | 161 | 180 | 210 |
| Murgh musallam | 138 | 17.3 | 1.8 | 6.5 | 1 serving with sauce 212 g | 263 | 292 | 353 |
| Chicken liver fry | 174 | 14.0 | 8.6 | 9.2 | 1 small katori (130 g) 130 g | 196 | 226 | 268 |
| Noon chai | 38 | 2.0 | 2.9 | 2.1 | 1 cup (200 ml) 200 g | – | 77 | – |
| Dal bafla | 192 | 5.7 | 23.5 | 8.9 | 1 plate (2 bafla) 339 g | – | 649 | – |
| Himachali dham | 146 | 4.1 | 23.4 | 4.0 | 1 plate, eaten once through 620 g | – | 904 | – |
| Aloo pyaz paratha | 232 | 6.1 | 37.6 | 7.6 | 1 paratha 100 g | 203 | 232 | 278 |
| Kashmiri naan | 336 | 6.8 | 53.0 | 11.2 | 1 naan 85 g | – | 287 | – |
| Peshawari naan | 338 | 8.6 | 48.0 | 12.9 | 1 naan 116 g | – | 390 | – |
| Paneer malai tikka | 267 | 11.8 | 5.9 | 22.1 | 1 piece 28 g | 73 | 75 | 79 |
| Hariyali chicken tikka | 185 | 23.6 | 2.3 | 8.7 | 1 piece 28 g | 45 | 52 | 61 |
| Tandoori mushroom | 109 | 4.3 | 9.2 | 6.8 | 1 skewer 90 g | 77 | 98 | 138 |
| Tandoori gobi | 97 | 5.1 | 9.2 | 5.1 | 1 floret 25 g | 21 | 24 | 30 |
| Tandoori aloo | 105 | 3.2 | 17.0 | 3.1 | 1 piece 45 g | 43 | 47 | 56 |
| Chicken angara | 175 | 14.2 | 5.5 | 10.7 | 1 katori (200 ml) 210 g | 295 | 368 | 455 |
| Chicken kali mirch | 161 | 14.7 | 4.7 | 9.3 | 1 katori (200 ml) 210 g | 299 | 338 | 392 |
| Karahi gosht | 161 | 17.1 | 2.9 | 8.7 | 1 katori (200 ml) 200 g | 263 | 321 | 394 |
| Hariyali paneer tikka | 258 | 10.3 | 6.6 | 21.4 | 1 plate (6 pieces with vegetables) 170 g | 373 | 438 | 503 |
| Tangdi kebab | 211 | 20.4 | 3.9 | 12.3 | 1 drumstick (60 g without bone) 60 g | 107 | 126 | 162 |
| Chicken lababdar | 125 | 12.3 | 4.0 | 6.7 | 1 katori (200 ml) 205 g | 241 | 257 | 285 |
| Paneer wrap | 227 | 8.2 | 20.7 | 12.6 | 1 wrap 160 g | 346 | 362 | 387 |
| Achari paneer | 154 | 6.9 | 6.3 | 11.7 | 1 katori (200 ml) 210 g | 290 | 324 | 378 |
| Paneer kali mirch | 203 | 7.7 | 6.3 | 16.9 | 1 katori (200 ml) 200 g | 354 | 407 | 483 |
| Cheese butter masala | 171 | 7.1 | 5.4 | 13.8 | 1 katori (200 ml) 205 g | – | 351 | – |
| Doi maach | 136 | 11.1 | 4.7 | 8.1 | 1 katori (200 ml) 205 g | 243 | 280 | 351 |
| Macher kalia | 147 | 8.5 | 7.5 | 9.4 | 1 katori (200 ml) 205 g | 241 | 301 | 373 |
| Kabiraji cutlet | 300 | 19.1 | 14.8 | 18.0 | 1 cutlet 165 g | 411 | 495 | 609 |
| Bengali fish fry | 236 | 18.5 | 13.6 | 12.0 | 1 fish fry 100 g | 198 | 236 | 279 |
| Jhinge posto | 103 | 2.1 | 7.3 | 8.0 | 1 small katori 150 g | 116 | 155 | 231 |
| Mochar ghonto | 138 | 2.9 | 15.6 | 8.2 | 1 small katori 130 g | 141 | 179 | 238 |
| Echorer dalna | 121 | 1.6 | 17.8 | 5.7 | 1 katori (200 ml) 200 g | 196 | 241 | 305 |
| Dhokar dalna | 184 | 4.4 | 18.1 | 11.2 | 1 katori (200 ml) 210 g | 309 | 387 | 465 |
| Labra | 153 | 1.8 | 13.0 | 11.2 | 1 katori (200 ml) 200 g | 225 | 307 | 371 |
| Chorchori | 126 | 2.0 | 14.7 | 7.0 | 1 small katori 150 g | 144 | 190 | 251 |
| Basanti pulao | 223 | 2.9 | 34.3 | 8.1 | 1 katori 160 g | 309 | 357 | 406 |
| Chicken rezala | 167 | 11.4 | 4.8 | 11.3 | 1 katori (200 ml) 205 g | 268 | 342 | 419 |
| Mutton rezala | 164 | 11.4 | 4.1 | 11.2 | 1 katori (200 ml) 205 g | 264 | 336 | 407 |
| Chicken chaap | 251 | 16.6 | 8.3 | 17.1 | 1 piece with gravy 180 g | 388 | 452 | 527 |
| Mutton chaap | 128 | 9.3 | 6.2 | 7.4 | 1 katori 180 g | 187 | 230 | 283 |
| Mutton chop | 288 | 11.6 | 24.1 | 16.0 | 1 chop 65 g | 161 | 187 | 223 |
| Dimer devil | 297 | 13.9 | 19.5 | 18.0 | 1 egg devil 125 g | 319 | 371 | 442 |
| Radhaballabhi | 353 | 9.6 | 43.9 | 16.0 | 1 radhaballabhi 45 g | 141 | 159 | 184 |
| Mango chutney (Bengali) | 151 | 0.9 | 31.7 | 3.2 | 1 tablespoon 20 g | 28 | 30 | 34 |
| Aloo kabli | 88 | 3.4 | 15.7 | 1.7 | 1 plate 175 g | – | 155 | – |
| Lau chingri | 91 | 2.4 | 6.6 | 6.5 | 1 katori (200 ml) 180 g | 113 | 163 | 232 |
| Chingri bhapa | 223 | 9.8 | 5.7 | 18.5 | 1 small katori (120 g) 120 g | 215 | 268 | 310 |
| Pabda machher tel jhol | 112 | 11.1 | 2.3 | 6.6 | 1 fish with gravy 173 g | 150 | 193 | 228 |
| Chitol machher muithya | 113 | 6.8 | 9.0 | 5.9 | 1 katori (200 ml) 200 g | 192 | 226 | 267 |
| Kosha murgi | 149 | 10.4 | 7.6 | 8.7 | 1 katori (200 ml) 180 g | 212 | 268 | 326 |
| Dimer dalna | 132 | 4.0 | 7.3 | 9.9 | 1 egg with potato and gravy 197 g | 197 | 260 | 310 |
| Mete kosha | 203 | 13.5 | 6.0 | 14.0 | 1 small katori (130 g) 130 g | 204 | 264 | 301 |
| Posto bora | 455 | 10.4 | 20.3 | 39.5 | 1 bora 22 g | 89 | 100 | 117 |
| Musur dal bora | 282 | 12.1 | 33.0 | 12.0 | 1 piece 18 g | 45 | 51 | 62 |
| Tomato khejur chutney | 181 | 1.6 | 29.5 | 7.7 | 1 small katori (60 g) 60 g | 90 | 109 | 120 |
| Nolen gur sandesh | 339 | 11.8 | 37.4 | 16.3 | 1 piece 25 g | – | 85 | – |
| Kheer kadam | 368 | 12.3 | 38.3 | 18.8 | 1 piece 45 g | – | 166 | – |
| Sitabhog | 329 | 7.4 | 46.2 | 13.0 | 1 small katori 90 g | 278 | 296 | 325 |
| Mihidana | 382 | 5.1 | 60.3 | 14.0 | 1 small katori 80 g | 282 | 306 | 341 |
| Joynagar moa | 372 | 7.1 | 68.3 | 9.3 | 1 moa 40 g | – | 149 | – |
| Patishapta | 294 | 4.4 | 38.6 | 14.3 | 1 patishapta 65 g | 183 | 191 | 205 |
| Puli pithe | 202 | 3.3 | 32.3 | 7.0 | 1 katori (3 puli in milk) 180 g | – | 363 | – |
| Pista kulfi | 215 | 7.9 | 22.8 | 10.6 | 1 kulfi 70 g | – | 151 | – |
| Mango kulfi | 193 | 5.3 | 24.9 | 8.5 | 1 kulfi 70 g | – | 135 | – |
| Vanilla ice cream | 207 | 3.5 | 23.6 | 11.0 | 1 scoop (½ cup) 66 g | – | 137 | – |
| Imli goli | 297 | 1.8 | 73.5 | 2.1 | 1 goli 8 g | – | 24 | – |
| Rasabali | 252 | 7.6 | 31.8 | 10.8 | 2 pieces in milk 130 g | – | 327 | – |
| Til pitha | 373 | 6.3 | 67.2 | 9.3 | 1 til pitha 40 g | – | 149 | – |
| Pootharekulu | 458 | 4.5 | 73.4 | 17.6 | 1 piece 44 g | – | 201 | – |
| Kakinada kaja | 427 | 3.9 | 60.6 | 19.0 | 1 kaja 30 g | 112 | 128 | 149 |
| Kayi kadubu | 260 | 2.9 | 47.8 | 6.7 | 1 kadubu 66 g | – | 171 | – |
| Kozhukattai | 237 | 1.8 | 48.0 | 4.7 | 1 kozhukattai 38 g | – | 90 | – |
| Sajjappa | 403 | 5.4 | 50.5 | 21.0 | 1 sajjappa 54 g | 195 | 218 | 258 |
| Belgaum kunda | 344 | 9.4 | 50.2 | 12.3 | 1 serving 60 g | – | 206 | – |
| Osmania biscuit | 509 | 6.2 | 59.2 | 27.9 | 1 biscuit 14 g | – | 71 | – |
| Paal payasam | 157 | 4.4 | 21.9 | 5.8 | 1 katori (200 ml) 200 g | 299 | 313 | 327 |
| Dodol | 372 | 3.3 | 47.0 | 20.7 | 1 slice 40 g | – | 149 | – |
| Patoleo | 256 | 2.9 | 46.8 | 6.7 | 1 patoli 60 g | – | 153 | – |
| Lagan nu custard | 227 | 7.4 | 32.3 | 8.0 | 1 piece 120 g | – | 272 | – |
| Kharvas | 198 | 7.1 | 26.6 | 7.4 | 1 piece 40 g | – | 80 | – |
| Santra barfi | 410 | 9.4 | 41.5 | 24.8 | 1 piece 30 g | – | 123 | – |
| Naralachi vadi | 445 | 5.2 | 54.1 | 24.5 | 1 piece 25 g | – | 111 | – |
| Chanar jilipi | 343 | 6.8 | 48.0 | 14.0 | 1 piece 45 g | 145 | 154 | 179 |
| Chhena gaja | 400 | 13.2 | 38.1 | 22.0 | 1 small piece 24 g | 90 | 96 | 111 |
| Chhena jhili | 344 | 11.4 | 30.2 | 20.0 | 1 piece 40 g | 124 | 137 | 161 |
| Sharkara varatti | 449 | 1.3 | 76.8 | 15.9 | 1 handful (30 g) 30 g | 126 | 135 | 155 |
| Ela ada | 231 | 1.9 | 43.7 | 5.8 | 1 ada (60 g) 60 g | – | 139 | – |
| Oats ladoo | 449 | 12.4 | 52.8 | 23.7 | 1 ladoo 23 g | – | 103 | – |
| Ragi ladoo | 460 | 5.5 | 71.2 | 17.7 | 1 ladoo 33 g | – | 150 | – |
| Badam ladoo | 502 | 13.8 | 41.6 | 34.6 | 1 ladoo 21 g | – | 103 | – |
| Gulkand ladoo | 479 | 10.9 | 60.1 | 24.4 | 1 ladoo 46 g | – | 222 | – |
| Chocolate peda | 420 | 11.4 | 50.5 | 20.6 | 1 peda 13 g | – | 52 | – |
| Mango peda | 431 | 14.7 | 42.3 | 23.6 | 1 peda (20 g) 20 g | – | 86 | – |
| Suji barfi | 413 | 5.7 | 62.8 | 15.9 | 1 piece 34 g | – | 142 | – |
| Kaddu halwa | 226 | 3.9 | 27.4 | 12.3 | 1 small katori (130 g) 130 g | 261 | 294 | 327 |
| Papaya halwa | 225 | 2.4 | 36.0 | 8.8 | 1 small katori (130 g) 130 g | 256 | 293 | 328 |
| Tirunelveli halwa | 396 | 2.2 | 56.6 | 18.9 | 1 piece (50 g) 50 g | 158 | 198 | 222 |
| Chana dal halwa | 338 | 7.0 | 44.9 | 15.3 | 1 small katori (100 g) 100 g | 287 | 338 | 378 |
| Anda halwa | 522 | 11.3 | 39.6 | 35.7 | 1 small serving 64 g | 258 | 331 | 346 |
| Apple halwa | 248 | 1.0 | 36.8 | 11.9 | 1 small katori (110 g) 110 g | 222 | 272 | 333 |
| Singhara halwa | 317 | 0.8 | 39.1 | 18.0 | 1 small katori (110 g) 110 g | 269 | 349 | 428 |
| Therattipal | 328 | 9.6 | 49.5 | 10.8 | 1 tablespoon 20 g | 65 | 66 | 66 |
| Rasmalai cake | 319 | 6.0 | 30.1 | 19.9 | 1 slice (about a ninth) 148 g | – | 471 | – |
| Gulab jamun cheesecake | 384 | 7.0 | 31.5 | 26.3 | 1 slice (about a twelfth) 119 g | – | 459 | – |
| Khajur satori | 334 | 8.2 | 59.2 | 9.7 | 1 satori (55 g) 55 g | 175 | 184 | 205 |
| Adrak chai | 49 | 1.7 | 6.6 | 1.8 | 1 cup (150 ml) 150 g | – | 74 | – |
| Elaichi chai | 73 | 3.2 | 8.1 | 3.3 | 1 cup (150 ml) 150 g | – | 110 | – |
| Black tea | 1 | 0.0 | 0.3 | 0.0 | 1 cup (150 ml) 150 g | – | 2 | – |
| Green tea | 1 | 0.2 | 0.0 | 0.0 | 1 cup (150 ml) 150 g | – | 2 | – |
| Lemon tea | 15 | 0.0 | 4.0 | 0.0 | 1 cup (150 ml) 150 g | – | 23 | – |
| Black coffee | 1 | 0.1 | 0.0 | 0.0 | 1 cup (150 ml) 150 g | – | 2 | – |
| Coffee with milk | 85 | 2.8 | 12.5 | 2.8 | 1 cup (150 ml) 150 g | – | 128 | – |
| Kesar milk | 74 | 3.3 | 7.6 | 3.4 | 1 glass (250 ml) 220 g | – | 162 | – |
| Masala milk | 114 | 4.2 | 12.1 | 5.7 | 1 glass (250 ml) 220 g | – | 251 | – |
| Bournvita milk | 90 | 3.3 | 11.6 | 3.4 | 1 glass (2 heaped teaspoons in milk) 240 g | – | 216 | – |
| Horlicks milk | 92 | 4.1 | 10.3 | 3.8 | 1 glass (2 heaped teaspoons in milk) 240 g | – | 220 | – |
| Strawberry shake | 79 | 2.3 | 11.8 | 2.8 | 1 glass (250 ml) 250 g | – | 198 | – |
| Sitafal shake | 87 | 2.4 | 16.3 | 2.0 | 1 glass (250 ml) 250 g | – | 218 | – |
| Oreo shake | 200 | 3.7 | 25.1 | 9.9 | 1 glass (250 ml) 250 g | – | 500 | – |
| Mango juice | 51 | 0.5 | 12.9 | 0.2 | 1 glass (250 ml) 250 g | – | 128 | – |
| Orange juice | 45 | 0.7 | 10.4 | 0.2 | 1 glass (250 ml) 250 g | – | 113 | – |
| Mosambi juice | 66 | 0.7 | 15.9 | 0.2 | 1 glass (250 ml) 250 g | – | 165 | – |
| Pomegranate juice | 54 | 0.1 | 13.1 | 0.3 | 1 glass (250 ml) 250 g | – | 135 | – |
| Bel sharbat | 42 | 0.4 | 10.8 | 0.1 | 1 glass (250 ml) 250 g | – | 106 | – |
| Khus sharbat | 34 | 0.0 | 8.8 | 0.0 | 1 glass (250 ml) 250 g | – | 85 | – |
| Amla juice | 14 | 0.3 | 3.3 | 0.2 | 1 small glass (100 ml) 100 g | – | 14 | – |
| Mango drink (bottled) | 61 | 0.2 | 15.7 | 0.1 | 1 small pack (160 ml) 160 g | – | 98 | – |
| Thums Up | 40 | 0.0 | 10.4 | 0.0 | 1 small bottle (250 ml) 250 g | – | 101 | – |
| Limca | 43 | 0.0 | 11.0 | 0.0 | 1 small bottle (250 ml) 250 g | – | 106 | – |
| Sukku kaapi | 29 | 0.3 | 6.9 | 0.2 | 1 cup 200 g | – | 57 | – |
| Irani chai | 69 | 2.5 | 8.8 | 2.8 | 1 cup 120 g | – | 83 | – |
| Papaya shake | 68 | 2.1 | 10.9 | 2.1 | 1 glass (250 ml) 250 g | – | 171 | – |
| Avocado shake | 96 | 2.8 | 10.2 | 5.3 | 1 glass (250 ml) 250 g | – | 240 | – |
| Anjeer shake | 117 | 4.0 | 14.4 | 5.4 | 1 glass (250 ml) 250 g | – | 293 | – |
| Badam shake | 105 | 3.5 | 13.7 | 4.3 | 1 glass (250 ml) 250 g | – | 263 | – |
| Peanut butter shake | 88 | 3.0 | 12.1 | 3.6 | 1 glass (250 ml) 250 g | – | 221 | – |
| Dry fruit shake | 137 | 4.1 | 17.0 | 6.5 | 1 glass (250 ml) 250 g | – | 342 | – |
| Apple shake | 74 | 2.4 | 11.4 | 2.5 | 1 glass (250 ml) 250 g | – | 186 | – |
| Cold coco | 141 | 3.4 | 20.6 | 6.1 | 1 glass (250 ml) 250 g | – | 352 | – |
| Masala coke | 37 | 0.0 | 9.5 | 0.0 | 1 glass (250 ml) 283 g | – | 104 | – |
| Carrot juice | 40 | 0.9 | 9.3 | 0.1 | 1 glass (250 ml) 250 g | – | 100 | – |
| Pineapple juice | 53 | 0.4 | 12.9 | 0.1 | 1 glass (250 ml) 250 g | – | 133 | – |
| Grape juice | 60 | 0.4 | 14.8 | 0.1 | 1 glass (250 ml) 250 g | – | 150 | – |
| Apple juice | 46 | 0.1 | 11.3 | 0.1 | 1 glass (250 ml) 250 g | – | 115 | – |
| ABC juice | 37 | 0.8 | 9.1 | 0.1 | 1 glass (250 ml) 250 g | – | 93 | – |
| Guava juice | 48 | 1.3 | 10.8 | 0.5 | 1 glass (250 ml) 250 g | – | 120 | – |
| Lauki juice | 7 | 0.3 | 1.8 | 0.0 | 1 glass (250 ml) 250 g | – | 18 | – |
| Karela juice | 8 | 0.4 | 1.7 | 0.1 | 1 small glass (100 ml) 100 g | – | 8 | – |
| Jamun juice | 48 | 0.4 | 12.6 | 0.1 | 1 shot (60 ml) 60 g | – | 29 | – |
| Imli sharbat | 57 | 0.1 | 14.7 | 0.1 | 1 glass (250 ml) 250 g | – | 143 | – |
| Ragi ambli | 21 | 0.9 | 2.7 | 0.7 | 1 glass (250 ml) 250 g | – | 52 | – |
| Barley water | 17 | 0.2 | 4.2 | 0.0 | 1 glass (250 ml) 250 g | – | 43 | – |
| Jeera water | 1 | 0.0 | 0.1 | 0.0 | 1 glass (240 ml) 240 g | – | 2 | – |
| Falsa sharbat | 44 | 0.5 | 10.8 | 0.2 | 1 glass (250 ml) 250 g | – | 110 | – |
| Whey protein shake | 38 | 8.4 | 0.7 | 0.2 | 1 scoop (30 g) in 250 ml water 280 g | – | 106 | – |
| Mango | 60 | 0.8 | 15.0 | 0.4 | 1 mango, flesh 200 g | – | 120 | – |
| Papaya | 43 | 0.5 | 10.8 | 0.3 | 1 cup of pieces 145 g | – | 62 | – |
| Chikoo | 83 | 0.4 | 20.0 | 1.1 | 1 chikoo, flesh 100 g | – | 83 | – |
| Sitafal | 101 | 1.7 | 25.2 | 0.6 | 1 sitafal, pulp 120 g | – | 121 | – |
| Guava | 68 | 2.5 | 14.3 | 0.9 | 1 guava 100 g | – | 68 | – |
| Jamun | 60 | 0.7 | 15.6 | 0.2 | 1 cup 135 g | – | 81 | – |
| Litchi | 66 | 0.8 | 16.5 | 0.4 | 1 litchi, flesh 10 g | – | 6 | – |
| Ber | 79 | 1.2 | 20.2 | 0.2 | 1 ber 12 g | – | 9 | – |
| Amla | 44 | 0.9 | 10.2 | 0.6 | 1 amla 30 g | – | 13 | – |
| Star fruit | 31 | 1.0 | 6.7 | 0.3 | 1 star fruit 91 g | – | 28 | – |
| Jackfruit (ripe) | 95 | 1.7 | 23.2 | 0.6 | 1 cup of pieces 165 g | – | 157 | – |
| Pomegranate | 83 | 1.7 | 18.7 | 1.2 | ½ cup of seeds 90 g | – | 75 | – |
| Watermelon | 30 | 0.6 | 7.5 | 0.1 | 1 cup of pieces 152 g | – | 46 | – |
| Pineapple | 50 | 0.5 | 13.1 | 0.1 | 1 cup of pieces 165 g | – | 83 | – |
| Grapes | 69 | 0.7 | 18.1 | 0.2 | 1 cup 151 g | – | 104 | – |
| Strawberries | 33 | 0.6 | 8.0 | 0.2 | 1 strawberry 15 g | – | 5 | – |
| Pear | 57 | 0.4 | 15.2 | 0.1 | 1 pear 178 g | – | 101 | – |
| Peach | 39 | 0.9 | 9.5 | 0.3 | 1 peach 150 g | – | 59 | – |
| Plum | 46 | 0.7 | 11.4 | 0.3 | 1 plum 66 g | – | 30 | – |
| Kiwi | 58 | 1.1 | 14.0 | 0.4 | 1 kiwi 69 g | – | 40 | – |
| Fresh fig | 74 | 0.8 | 19.2 | 0.3 | 1 fig 50 g | – | 37 | – |
| Almonds | 579 | 21.1 | 21.6 | 49.9 | 1 almond 1 g | – | 7 | – |
| Cashews | 553 | 18.2 | 30.2 | 43.9 | 1 cashew 2 g | – | 9 | – |
| Pistachios | 560 | 20.2 | 27.2 | 45.3 | 1 pistachio, shelled 1 g | – | 4 | – |
| Walnuts | 654 | 15.2 | 13.7 | 65.2 | 1 half 2 g | – | 13 | – |
| Peanuts (roasted) | 587 | 24.4 | 21.3 | 49.7 | 1 handful 28 g | – | 164 | – |
| Raisins | 299 | 3.3 | 79.3 | 0.3 | 1 tablespoon 9 g | – | 27 | – |
| Dates | 282 | 2.5 | 75.0 | 0.4 | 1 date, without the stone 7 g | – | 20 | – |
| Dried figs | 249 | 3.3 | 63.9 | 0.9 | 1 dried fig 8 g | – | 21 | – |
| Mixed dry fruits | 510 | 15.1 | 37.9 | 37.3 | 1 handful 28 g | – | 143 | – |
| Fresh coconut | 354 | 3.3 | 15.2 | 33.5 | 1 piece (2 × 2 inch) 45 g | – | 159 | – |
| Paneer (plain) | 299 | 18.1 | 3.0 | 23.8 | 1 cube 15 g | – | 45 | – |
| Tofu | 144 | 17.3 | 2.8 | 8.7 | 1 cube 15 g | – | 22 | – |
| Sprouted moong | 30 | 3.0 | 5.9 | 0.2 | 1 small katori 60 g | – | 18 | – |
| Popcorn (plain) | 387 | 12.9 | 77.8 | 4.5 | 1 cup 8 g | – | 31 | – |
| Mishri | 387 | 0.0 | 100.0 | 0.0 | 1 teaspoon 4 g | – | 15 | – |
| Cheese slice | 366 | 18.0 | 5.3 | 30.6 | 1 slice 20 g | – | 73 | – |
| Boiled egg | 155 | 12.6 | 1.1 | 10.6 | 1 egg 50 g | – | 78 | – |
| Milk (whole) | 61 | 3.1 | 4.8 | 3.3 | 1 glass (240 ml) 244 g | – | 149 | – |
| Sweet corn (boiled) | 96 | 3.4 | 21.0 | 1.5 | ½ cup of kernels 82 g | – | 79 | – |
| Honey | 304 | 0.3 | 82.4 | 0.0 | 1 teaspoon 7 g | – | 21 | – |
| Sugar | 387 | 0.0 | 100.0 | 0.0 | 1 teaspoon 4 g | – | 16 | – |
| White bread | 266 | 8.8 | 49.4 | 3.3 | 1 slice 27 g | – | 72 | – |
| Brown bread | 252 | 12.4 | 42.7 | 3.5 | 1 slice 32 g | – | 81 | – |
| Cucumber | 15 | 0.7 | 3.6 | 0.1 | 1 medium cucumber 200 g | – | 30 | – |
| Brown rice | 123 | 2.7 | 25.6 | 1.0 | 1 katori (150 g) 150 g | – | 185 | – |
| Boiled chicken | 165 | 31.0 | 0.0 | 3.6 | 1 breast half, cooked 120 g | – | 198 | – |
| Parle-G | 450 | 7.4 | 77.2 | 12.3 | 1 biscuit 6 g | – | 25 | – |
| Marie biscuit | 444 | 8.2 | 77.9 | 10.8 | 1 biscuit 6 g | – | 24 | – |
| Good Day biscuit | 501 | 6.9 | 66.3 | 23.5 | 1 biscuit 8 g | – | 38 | – |
| Bourbon biscuit | 478 | 5.2 | 72.8 | 19.8 | 1 biscuit 10 g | – | 48 | – |
| Hide & Seek | 469 | 6.1 | 74.4 | 17.3 | 1 biscuit 7 g | – | 30 | – |
| Monaco biscuit | 482 | 8.0 | 67.1 | 19.9 | 1 biscuit 4 g | – | 17 | – |
| Krackjack | 484 | 6.8 | 69.8 | 19.7 | 1 biscuit 4 g | – | 19 | – |
| Jeera biscuit | 494 | 6.6 | 67.8 | 22.1 | 1 biscuit 8 g | – | 40 | – |
| Lay’s Magic Masala | 526 | 6.2 | 54.2 | 33.2 | 1 small pack 24 g | – | 126 | – |
| Kurkure | 553 | 6.6 | 52.9 | 35.5 | 1 small pack 20 g | – | 111 | – |
| Bingo Mad Angles | 530 | 5.7 | 58.6 | 30.9 | 1 small pack 15 g | – | 80 | – |
| Amla candy | 334 | 0.8 | 85.2 | 0.5 | 1 piece 5 g | – | 17 | – |
| Dairy Milk | 535 | 7.7 | 59.4 | 29.7 | 1 small bar 13 g | – | 67 | – |
| Poppins | 394 | 0.0 | 98.0 | 0.2 | 1 candy 3 g | – | 12 | – |
| Cream roll | 485 | 5.2 | 38.1 | 35.5 | 1 cream roll 38 g | – | 184 | – |
| Churan goli | 322 | 1.4 | 81.1 | 1.1 | 1 tablet 1 g | – | 2 | – |
| Toast with butter | 334 | 7.6 | 41.9 | 15.1 | 1 slice with a teaspoon of butter 32 g | – | 107 | – |
| French fries | 312 | 3.4 | 41.4 | 14.7 | 1 small plate 85 g | – | 265 | – |
| Ragda | 95 | 5.7 | 16.0 | 1.2 | 1 katori (200 ml) 210 g | – | 199 | – |
| Cheese Maggi | 139 | 3.9 | 12.6 | 8.4 | 1 pack (70 g dry) with cheese and vegetables 491 g | 625 | 684 | 760 |
| Egg Maggi | 132 | 4.6 | 13.4 | 6.8 | 1 pack (70 g dry) with 1½ eggs 397 g | 494 | 525 | 566 |
| Paneer tikka sandwich | 215 | 7.7 | 20.3 | 11.7 | 1 sandwich 179 g | – | 385 | – |
| Grilled sandwich | 175 | 5.6 | 21.1 | 7.8 | 1 sandwich 259 g | – | 454 | – |
| Chicken shawarma | 186 | 13.0 | 16.5 | 7.4 | 1 roll 230 g | 413 | 428 | 448 |
| Paneer pizza | 227 | 9.2 | 24.8 | 10.1 | 1 slice (an eighth of a 14-inch pizza) 105 g | – | 238 | – |
| Bhutta | 95 | 3.6 | 20.6 | 1.5 | 1 cob 95 g | – | 90 | – |
| Shakarkandi chaat | 123 | 1.8 | 23.0 | 3.0 | 1 plate 170 g | 188 | 209 | 249 |
| Mixed vegetable pakora | 351 | 8.4 | 30.4 | 22.3 | 1 pakora 18 g | 51 | 63 | 78 |
| Tofu bhurji | 143 | 10.9 | 6.4 | 9.6 | 1 katori 180 g | 223 | 257 | 324 |
| Poha cutlet | 268 | 3.4 | 34.6 | 13.0 | 1 cutlet 24 g | 53 | 64 | 77 |
| Paneer burger | 277 | 10.4 | 23.1 | 16.1 | 1 burger 211 g | 561 | 584 | 626 |
| Bombay toast | 239 | 8.6 | 24.6 | 11.7 | 1 slice 55 g | 120 | 131 | 146 |
| Chole tikki | 172 | 3.8 | 19.4 | 9.3 | 1 plate (2 tikki) 317 g | – | 547 | – |
| Kachori chaat | 258 | 5.0 | 24.9 | 15.8 | 1 plate (2 small kachori) 260 g | – | 670 | – |
| Meetha paan | 328 | 3.5 | 58.6 | 11.1 | 1 paan 21 g | – | 68 | – |
| Ice gola | 26 | 0.0 | 6.7 | 0.0 | 1 gola 193 g | – | 50 | – |
| Paneer frankie | 256 | 9.3 | 22.1 | 14.6 | 1 roll 143 g | 331 | 365 | 406 |
| Cheese frankie | 195 | 6.5 | 23.3 | 9.2 | 1 roll 208 g | – | 405 | – |
| Crispy fried chicken | 275 | 21.3 | 14.8 | 14.0 | 1 piece (90 g without bone) 90 g | 230 | 248 | 297 |
| Veg pizza (homemade) | 220 | 8.4 | 29.8 | 8.1 | 1 slice (1/8 of a 12-inch) 105 g | – | 231 | – |
| Bread pizza cups | 187 | 8.1 | 23.8 | 6.8 | 1 bread cup 79 g | 142 | 148 | 161 |
| Corn sandwich | 224 | 6.1 | 29.0 | 9.9 | 1 sandwich 135 g | 260 | 302 | 352 |
| Veg club sandwich | 215 | 4.9 | 20.4 | 12.7 | 1 club sandwich (3 to 4 slices) 350 g | 708 | 752 | 798 |
| Chicken club sandwich | 256 | 10.9 | 19.7 | 14.6 | 1 club sandwich (3 slices) 225 g | 533 | 575 | 616 |
| Egg chaat | 98 | 7.6 | 3.9 | 5.7 | 1 plate (2 eggs) 178 g | – | 175 | – |
| Falafel | 299 | 10.8 | 34.6 | 14.0 | 1 piece 28 g | 75 | 84 | 99 |
| Paneer cutlet | 237 | 5.7 | 16.8 | 17.0 | 1 cutlet 45 g | 82 | 106 | 131 |
| Sweet potato tikki | 198 | 3.4 | 29.3 | 7.8 | 1 tikki 65 g | 111 | 129 | 150 |
| Potato wedges | 148 | 2.3 | 22.3 | 5.8 | 1 plate (130 g) 130 g | 160 | 192 | 271 |
| Garlic bread | 366 | 7.0 | 43.3 | 18.1 | 1 stick 50 g | – | 182 | – |
| Chicken burger (homemade) | 263 | 13.4 | 15.0 | 16.5 | 1 burger 230 g | 564 | 605 | 663 |
| Grilled dosa sandwich | 115 | 3.2 | 20.9 | 2.2 | 1 small sandwich 98 g | 104 | 113 | 128 |
| Choris pao | 208 | 8.6 | 17.3 | 11.8 | 1 choris pao 184 g | – | 383 | – |
| Chicken baida roti | 270 | 14.0 | 18.9 | 15.3 | 1 baida roti (190 g) 190 g | 445 | 512 | 606 |
| Mutton kathi roll | 240 | 11.9 | 18.8 | 13.5 | 1 mutton roll 218 g | – | 523 | – |
| Kheema ghotala | 259 | 13.4 | 2.6 | 21.5 | 1 plate, without pav 240 g | 586 | 621 | 693 |
| Soyabean curry | 105 | 5.9 | 7.0 | 6.2 | 1 katori (200 ml) 210 g | – | 220 | – |
| Gutti vankaya | 147 | 3.3 | 12.1 | 10.5 | 1 katori (200 ml) 180 g | 220 | 264 | 323 |
| Bendakaya pulusu | 67 | 1.0 | 6.1 | 4.7 | 1 katori (200 ml) 205 g | 97 | 137 | 202 |
| Mutton chukka | 206 | 17.4 | 8.2 | 11.7 | 1 small katori 130 g | 213 | 268 | 332 |
| Kerala beef fry | 207 | 24.1 | 5.4 | 10.3 | 1 small katori 130 g | 243 | 269 | 301 |
| Beef curry | 101 | 7.8 | 6.8 | 5.0 | 1 katori (200 ml) 205 g | 176 | 207 | 251 |
| Meen pollichathu | 170 | 12.7 | 4.9 | 11.6 | 1 fish with masala 220 g | 323 | 373 | 444 |
| Nethili fry | 289 | 23.0 | 10.7 | 17.0 | 1 small katori 80 g | 191 | 231 | 287 |
| Natu kodi pulusu | 105 | 8.8 | 6.0 | 5.4 | 1 katori (200 ml) 205 g | 187 | 215 | 256 |
| Chepala pulusu | 114 | 8.0 | 6.0 | 6.9 | 1 katori (200 ml) 205 g | 180 | 233 | 296 |
| Fish curry | 125 | 11.6 | 4.0 | 7.3 | 1 katori (200 ml) 205 g | 214 | 256 | 314 |
| Royyala vepudu | 125 | 12.8 | 5.0 | 6.0 | 1 small katori 120 g | 124 | 149 | 199 |
| Mutton kuzhambu | 99 | 9.2 | 3.5 | 5.4 | 1 katori (200 ml) 205 g | 173 | 203 | 245 |
| Kozhi varuval | 155 | 12.2 | 6.8 | 9.3 | 1 small katori 130 g | 161 | 202 | 250 |
| Ennegayi | 162 | 3.2 | 11.6 | 12.7 | 1 katori (200 ml) 180 g | 247 | 292 | 356 |
| Kori gassi | 144 | 8.7 | 7.1 | 9.5 | 1 katori (200 ml) 205 g | 264 | 296 | 334 |
| Kori rotti | 183 | 8.2 | 19.9 | 8.1 | 1 plate 315 g | – | 576 | – |
| Pandi curry | 201 | 17.4 | 3.5 | 12.9 | 1 katori (200 ml) 180 g | 357 | 362 | 370 |
| Kappa puzhukku | 161 | 1.3 | 31.1 | 3.6 | 1 katori (200 ml) 180 g | 269 | 289 | 317 |
| Pork vindaloo | 199 | 15.4 | 3.0 | 13.5 | 1 katori (200 ml) 180 g | 336 | 357 | 399 |
| Sorpotel | 197 | 17.1 | 7.0 | 10.8 | 1 katori (200 ml) 180 g | 344 | 355 | 378 |
| Prawn balchao | 163 | 10.4 | 8.6 | 9.6 | 1 small katori 100 g | 125 | 163 | 208 |
| Ros omelette | 152 | 6.2 | 4.4 | 12.7 | 1 plate 280 g | – | 426 | – |
| Patra ni machhi | 181 | 15.4 | 4.7 | 11.3 | 1 parcel 160 g | – | 290 | – |
| Salli boti | 135 | 11.4 | 8.2 | 6.4 | 1 katori (200 ml) 200 g | 227 | 270 | 321 |
| Salli per eedu | 171 | 4.7 | 16.8 | 9.7 | 1 plate 215 g | 297 | 368 | 470 |
| Bihari chicken curry | 162 | 9.2 | 5.9 | 11.6 | 1 katori (200 ml) 200 g | 243 | 323 | 362 |
| Champaran mutton | 141 | 13.6 | 8.5 | 5.9 | 1 katori (200 ml) 200 g | 244 | 282 | 373 |
| Kerala duck roast | 129 | 10.4 | 6.7 | 7.0 | 1 katori (200 ml) 200 g | 239 | 259 | 288 |
| Tofu curry | 136 | 7.0 | 4.2 | 11.1 | 1 bowl (200 g) 200 g | 226 | 272 | 337 |
| Palak tofu | 121 | 8.3 | 5.0 | 8.7 | 1 bowl (200 g) 200 g | 213 | 242 | 281 |
| Gongura chicken | 96 | 8.1 | 4.8 | 5.1 | 1 katori (200 ml) 200 g | 158 | 192 | 231 |
| Gongura mutton | 90 | 11.1 | 4.4 | 3.1 | 1 katori (200 ml) 200 g | 168 | 181 | 203 |
| Kerala chicken stew | 143 | 8.2 | 6.9 | 9.6 | 1 katori (200 ml) 200 g | 273 | 285 | 306 |
| Kerala mutton stew | 133 | 9.1 | 5.7 | 8.5 | 1 katori (200 ml) 200 g | 257 | 266 | 283 |
| Prawn roast | 183 | 13.2 | 5.3 | 12.1 | 1 small katori (120 g) 120 g | 162 | 220 | 255 |
| Prawn ghee roast | 191 | 13.6 | 6.1 | 12.4 | 1 small katori (120 g) 120 g | 171 | 229 | 277 |
| Squid fry | 122 | 12.0 | 7.8 | 4.7 | 1 small katori (120 g) 120 g | 128 | 146 | 168 |
| Squid ghee roast | 207 | 19.1 | 10.4 | 9.6 | 1 small katori (120 g) 120 g | 206 | 248 | 289 |
| Sura puttu | 157 | 19.8 | 3.7 | 7.2 | 1 small katori (120 g) 120 g | 165 | 188 | 220 |
| Rava fish fry | 255 | 20.6 | 8.7 | 15.1 | 1 slice 120 g | 262 | 307 | 351 |
| Goan prawn curry | 126 | 5.9 | 6.1 | 9.2 | 1 katori (200 ml) 200 g | 234 | 252 | 280 |
| Tisrya sukka | 153 | 4.9 | 9.2 | 11.4 | 1 small katori (130 g) 130 g | 160 | 199 | 247 |
| Pakhala | 68 | 1.4 | 13.4 | 0.9 | 1 bowl, with its water 350 g | 230 | 240 | 258 |
| Santula | 59 | 1.3 | 9.7 | 2.1 | 1 katori (200 ml) 200 g | 103 | 119 | 152 |
| Macha besara | 141 | 10.4 | 3.8 | 9.4 | 1 katori (200 ml) 205 g | 241 | 289 | 345 |
| Dahibara aloodum | 108 | 4.4 | 11.9 | 5.1 | 1 plate 453 g | – | 490 | – |
| Masor tenga | 77 | 6.5 | 3.1 | 4.2 | 1 katori (200 ml) 205 g | 137 | 158 | 199 |
| Khar | 75 | 0.4 | 8.4 | 4.9 | 1 katori (200 ml) 200 g | 110 | 150 | 234 |
| Pork with bamboo shoot | 176 | 15.7 | 4.2 | 10.6 | 1 small katori 150 g | – | 264 | – |
| Smoked pork (Naga) | 232 | 20.3 | 3.5 | 15.0 | 1 small katori 130 g | – | 301 | – |
| Jadoh | 198 | 8.0 | 25.6 | 6.5 | 1 plate 280 g | 524 | 553 | 606 |
| Eromba | 48 | 1.9 | 10.0 | 0.3 | 1 small katori 150 g | – | 72 | – |
| Singju | 76 | 3.9 | 14.0 | 1.0 | 1 small katori 130 g | – | 99 | – |
| Galho | 60 | 1.8 | 11.5 | 0.6 | 1 bowl 300 g | – | 179 | – |
| Sel roti | 404 | 2.9 | 52.8 | 20.0 | 1 sel roti 45 g | 167 | 182 | 208 |
| Gundruk soup | 64 | 2.1 | 6.0 | 3.8 | 1 bowl 250 g | 128 | 160 | 222 |
| Phagshapa | 126 | 10.2 | 3.4 | 7.8 | 1 katori (200 ml) 180 g | 220 | 227 | 239 |
| Aloo pitika | 88 | 1.7 | 15.3 | 2.4 | 1 small katori (120 g) 120 g | 93 | 105 | 129 |
| Chicken thukpa | 52 | 2.0 | 3.8 | 3.3 | 1 bowl (400 g) 400 g | 155 | 207 | 258 |
| Sha phaley | 323 | 12.0 | 33.9 | 15.0 | 1 phaley 115 g | 348 | 371 | 435 |
| Kanika | 179 | 2.3 | 29.6 | 5.6 | 1 katori (150 g) 150 g | – | 269 | – |
| Mudhi mansa | 170 | 10.7 | 18.3 | 6.2 | 1 bowl (40 g mudhi, 1 katori mutton curry) 255 g | – | 434 | – |
| Chamthong | 20 | 0.9 | 4.3 | 0.1 | 1 bowl 300 g | – | 60 | – |
| Thatte idli | 174 | 5.1 | 36.0 | 0.8 | 1 thatte idli 110 g | – | 192 | – |
| Ragi idli | 171 | 7.5 | 33.2 | 0.9 | 1 idli 38 g | – | 65 | – |
| Mini idli sambar | 123 | 3.7 | 21.3 | 2.5 | 1 plate (14 mini idli in sambar) 266 g | – | 326 | – |
| Rasam vada | 115 | 3.1 | 11.5 | 6.8 | 1 bowl (3 vada in rasam) 255 g | – | 293 | – |
| Onion dosa | 262 | 5.4 | 36.3 | 10.6 | 1 dosa 131 g | – | 344 | – |
| Onion rava dosa | 253 | 6.0 | 41.7 | 6.7 | 1 dosa 57 g | 132 | 145 | 164 |
| Jackfruit chips | 526 | 4.0 | 53.9 | 36.0 | 1 handful (28 g) 28 g | 126 | 147 | 168 |
| Seedai | 506 | 6.3 | 61.7 | 26.0 | 1 handful (about 9) 28 g | 123 | 142 | 164 |
| Achappam | 509 | 6.4 | 60.3 | 28.0 | 1 achappam 12 g | 53 | 61 | 72 |
| Kuzhalappam | 491 | 5.5 | 63.6 | 24.0 | 1 kuzhalappam 14 g | 60 | 69 | 79 |
| Kotte kadubu | 171 | 6.7 | 34.4 | 0.6 | 1 kadubu 90 g | – | 154 | – |
| Ammini kozhukattai | 218 | 3.2 | 34.8 | 7.1 | 1 small katori 110 g | 216 | 240 | 272 |
| Sarva pindi | 313 | 5.5 | 50.2 | 9.9 | 1 sarva pindi (5 inch) 92 g | 261 | 288 | 325 |
| Jini dosa | 228 | 6.0 | 26.9 | 10.9 | 1 dosa 209 g | – | 476 | – |
| Pizza dosa | 262 | 7.9 | 31.7 | 11.6 | 1 dosa 176 g | – | 461 | – |
| Cone dosa | 349 | 7.1 | 43.7 | 16.1 | 1 cone 67 g | – | 234 | – |
| Mirchi bajji | 259 | 6.0 | 23.7 | 16.0 | 1 bajji 45 g | 90 | 116 | 147 |
| Egg dosa | 212 | 8.1 | 17.0 | 12.3 | 1 egg dosa 114 g | 202 | 242 | 289 |
| Chicken keema dosa | 202 | 10.9 | 19.0 | 9.1 | 1 kari dosa 222 g | 406 | 449 | 501 |
| Podi dosa | 349 | 7.9 | 44.4 | 15.6 | 1 podi dosa 100 g | 326 | 349 | 393 |
| Wheat dosa | 180 | 4.5 | 27.1 | 6.7 | 1 dosa 42 g | 65 | 76 | 91 |
| Sakinalu | 450 | 9.5 | 63.6 | 18.0 | 1 sakinalu 12 g | 51 | 54 | 62 |
| Pulissery | 110 | 2.3 | 6.4 | 8.8 | 1 katori (200 ml) 205 g | 203 | 226 | 269 |
| Kaalan | 121 | 2.7 | 15.8 | 5.6 | 1 small katori 130 g | 147 | 158 | 176 |
| Kosambari | 162 | 7.3 | 18.1 | 7.5 | 1 small katori 120 g | 178 | 194 | 227 |
| Gongura pachadi | 256 | 2.5 | 9.1 | 24.4 | 1 tablespoon 18 g | 27 | 46 | 61 |
| Gongura pappu | 87 | 3.7 | 13.1 | 2.5 | 1 katori (200 ml) 200 g | 155 | 174 | 203 |
| Dondakaya fry | 106 | 1.9 | 8.0 | 8.1 | 1 small katori 100 g | 72 | 106 | 160 |
| Allam pachadi | 297 | 2.7 | 37.1 | 16.6 | 1 tablespoon 18 g | 41 | 53 | 68 |
| Pachi pulusu | 27 | 0.3 | 5.2 | 0.8 | 1 katori (200 ml) 200 g | 49 | 54 | 68 |
| Pepper rasam | 29 | 0.4 | 2.1 | 2.3 | 1 katori (200 ml) 200 g | 39 | 58 | 96 |
| Mudda pappu | 108 | 6.1 | 20.8 | 0.3 | 1 katori (200 ml) 200 g | – | 217 | – |
| Horse gram rasam | 50 | 1.7 | 7.0 | 1.8 | 1 katori (200 ml) 200 g | 87 | 100 | 121 |
| Keerai masiyal | 72 | 3.5 | 5.3 | 4.9 | 1 small katori (120 g) 120 g | 63 | 86 | 125 |
| Theeyal | 114 | 0.8 | 5.8 | 10.2 | 1 small katori (120 g) 120 g | 99 | 136 | 173 |
| Injipuli | 272 | 1.3 | 33.7 | 16.1 | 1 tablespoon 18 g | 36 | 49 | 56 |
| Vellarikka kichadi | 60 | 1.7 | 4.2 | 4.4 | 1 small katori (120 g) 120 g | 64 | 73 | 84 |
| Beetroot pachadi | 112 | 3.1 | 8.1 | 8.0 | 1 small katori (120 g) 120 g | 128 | 134 | 145 |
| Pineapple gojju | 121 | 2.0 | 16.0 | 6.3 | 1 katori (200 ml) 150 g | 166 | 181 | 201 |
| Tomato gojju | 50 | 1.0 | 7.2 | 2.6 | 1 small katori (120 g) 120 g | 50 | 60 | 78 |
| Ambur biryani | 178 | 7.0 | 23.9 | 5.9 | 1 plate 300 g | 470 | 533 | 609 |
| Thalassery biryani | 170 | 7.2 | 23.6 | 5.1 | 1 plate 300 g | 465 | 509 | 564 |
| Dindigul biryani | 193 | 7.4 | 22.8 | 8.0 | 1 plate 300 g | 500 | 579 | 658 |
| Tawa pulao | 128 | 2.5 | 20.9 | 3.9 | 1 plate 280 g | 313 | 358 | 419 |
| Donne biryani | 140 | 7.2 | 19.6 | 3.4 | 1 plate (300 g) 300 g | 391 | 420 | 474 |
| Kappa biryani | 151 | 5.5 | 21.6 | 4.8 | 1 plate (280 g) 280 g | 398 | 422 | 464 |
| Egg pulao | 136 | 5.0 | 16.7 | 5.3 | 1 plate (300 g) 300 g | 376 | 407 | 451 |
| Berry pulao | 143 | 2.5 | 26.9 | 2.8 | 1 katori (150 g) 150 g | 201 | 215 | 238 |
| Rice kanji | 134 | 2.8 | 28.9 | 0.3 | 1 bowl 301 g | – | 402 | – |
| Egg noodles | 136 | 4.9 | 16.7 | 5.5 | 1 plate 280 g | 334 | 379 | 441 |
| Egg fried rice | 152 | 4.1 | 22.6 | 4.9 | 1 plate 280 g | 383 | 426 | 484 |
| Burnt garlic fried rice | 131 | 2.3 | 21.8 | 3.8 | 1 plate 280 g | 323 | 366 | 421 |
| Singapore noodles | 115 | 2.4 | 19.4 | 3.2 | 1 plate 280 g | 292 | 323 | 369 |
| Chicken spring roll | 248 | 13.3 | 23.2 | 11.4 | 1 roll 43 g | 97 | 107 | 123 |
| Lemon coriander soup | 21 | 0.4 | 3.0 | 1.0 | 1 bowl 233 g | 41 | 49 | 69 |
| Dragon chicken | 186 | 15.0 | 10.7 | 9.3 | 1 plate 200 g | 323 | 372 | 428 |
| Dragon paneer | 274 | 10.8 | 12.0 | 20.4 | 1 plate 200 g | 484 | 547 | 626 |
| Afghani momos | 198 | 7.2 | 17.0 | 11.4 | 1 plate 284 g | – | 562 | – |
| Tomato soup | 49 | 0.9 | 4.7 | 3.3 | 1 bowl 240 g | 100 | 117 | 146 |
| Soya manchurian | 140 | 8.8 | 13.6 | 6.2 | 1 plate 200 g | 226 | 279 | 343 |
| Chilli potato | 168 | 2.1 | 18.8 | 9.9 | 1 plate 200 g | 252 | 337 | 456 |
| Fried wonton | 300 | 13.3 | 30.0 | 14.0 | 1 wonton 14 g | 36 | 43 | 51 |
| Honey chilli cauliflower | 151 | 2.1 | 20.2 | 7.6 | 1 plate (220 g) 220 g | 262 | 331 | 414 |
| Schezwan chicken | 169 | 12.4 | 10.5 | 8.5 | 1 plate (220 g) 220 g | 305 | 372 | 426 |
| Kung pao chicken | 238 | 16.8 | 7.5 | 15.7 | 1 plate (200 g) 200 g | 370 | 477 | 519 |
| Honey garlic chicken | 245 | 19.3 | 12.3 | 13.2 | 1 plate (200 g) 200 g | 403 | 491 | 596 |
| Lemon chicken | 199 | 15.2 | 13.0 | 9.2 | 1 plate (220 g) 220 g | 367 | 438 | 506 |
| Crispy vegetables | 252 | 3.6 | 31.1 | 13.0 | 1 piece 25 g | 55 | 63 | 76 |
| Mushroom fried rice | 139 | 3.0 | 24.0 | 3.4 | 1 plate (250 g) 250 g | 314 | 348 | 401 |
| Paneer fried rice | 188 | 6.3 | 20.8 | 8.8 | 1 plate (250 g) 250 g | 442 | 470 | 513 |
| Paneer noodles | 178 | 7.2 | 17.9 | 8.7 | 1 plate (250 g) 250 g | 412 | 444 | 497 |
| Wonton soup | 30 | 1.6 | 3.4 | 1.2 | 1 bowl (300 ml, 1 to 2 wontons) 300 g | 82 | 90 | 105 |
| Veg clear soup | 25 | 0.7 | 2.5 | 1.6 | 1 bowl (250 ml) 250 g | 46 | 62 | 81 |
| Chicken clear soup | 25 | 3.8 | 1.0 | 0.5 | 1 bowl (250 ml) with chicken 250 g | – | 62 | – |
| Chicken sweet corn soup | 39 | 4.0 | 3.5 | 1.1 | 1 bowl (250 ml) 250 g | 96 | 98 | 100 |
| Paneer bhaji | 85 | 3.2 | 7.8 | 5.0 | 1 serving of bhaji 300 g | 227 | 256 | 302 |
| Jain bhaji | 98 | 1.2 | 15.4 | 3.8 | 1 serving of bhaji 300 g | 247 | 294 | 372 |
| Katachi amti | 69 | 1.5 | 7.0 | 4.2 | 1 katori (200 ml) 205 g | 117 | 141 | 182 |
| Aluchi bhaji | 91 | 3.1 | 10.5 | 4.7 | 1 katori (200 ml) 205 g | 163 | 186 | 222 |
| Pandhra rassa | 134 | 9.9 | 3.4 | 9.3 | 1 katori (200 ml) 205 g | 262 | 275 | 293 |
| Tambda rassa | 99 | 6.8 | 4.1 | 6.4 | 1 katori (200 ml) 205 g | 162 | 204 | 269 |
| Malvani chicken | 130 | 8.0 | 5.8 | 8.6 | 1 katori (200 ml) 205 g | 226 | 266 | 312 |
| Vade (Malvani) | 363 | 7.5 | 47.8 | 16.0 | 1 vada 32 g | 103 | 116 | 134 |
| Kombdi vade | 215 | 7.8 | 21.2 | 11.3 | 1 plate (curry and 4 vade) 348 g | – | 749 | – |
| Bombil fry | 243 | 16.4 | 15.3 | 13.0 | 1 bombil 45 g | 92 | 109 | 133 |
| Pomfret fry | 266 | 18.6 | 7.1 | 18.2 | 1 small fish, without bones 130 g | 291 | 345 | 422 |
| Prawn koliwada | 252 | 19.1 | 14.1 | 13.0 | 1 plate 150 g | 319 | 378 | 459 |
| Saoji chicken | 119 | 8.4 | 5.2 | 7.4 | 1 katori (200 ml) 205 g | 195 | 243 | 309 |
| Tarri poha | 120 | 2.9 | 16.3 | 5.0 | 1 plate 240 g | 256 | 287 | 341 |
| Patodi | 155 | 6.8 | 18.0 | 6.2 | 1 plate 120 g | 168 | 186 | 221 |
| Patwadi rassa | 112 | 3.5 | 10.5 | 6.5 | 1 katori (200 ml) 230 g | 218 | 257 | 318 |
| Kakdi koshimbir | 67 | 2.1 | 5.1 | 4.9 | 1 small katori 130 g | 78 | 87 | 107 |
| Metkut | 380 | 20.5 | 66.6 | 4.8 | 1 tablespoon 8 g | – | 30 | – |
| Metkut bhaat | 179 | 3.6 | 29.1 | 5.0 | 1 bowl 202 g | – | 361 | – |
| Dadpe pohe | 213 | 4.0 | 30.0 | 8.8 | 1 plate 170 g | 335 | 363 | 409 |
| Ghavan | 207 | 2.9 | 35.8 | 5.4 | 1 ghavan 50 g | 93 | 103 | 117 |
| Amboli | 206 | 6.3 | 36.6 | 3.8 | 1 amboli 70 g | 135 | 144 | 158 |
| Narali bhaat | 274 | 2.7 | 44.9 | 9.7 | 1 katori 160 g | 401 | 438 | 481 |
| Sabudana thalipeeth | 279 | 4.2 | 40.7 | 11.7 | 1 thalipeeth (90 g) 90 g | 229 | 251 | 282 |
| Tandalachi ukad | 101 | 1.2 | 13.4 | 4.6 | 1 katori (200 ml) 180 g | 148 | 182 | 236 |
| Tandalachi bhakri | 265 | 4.1 | 52.6 | 3.7 | 1 bhakri (65 g) 65 g | – | 173 | – |
| Varan | 87 | 4.1 | 14.2 | 1.7 | 1 katori (200 ml) 200 g | 161 | 173 | 202 |
| Palak pithla | 57 | 2.3 | 5.9 | 3.0 | 1 katori 204 g | – | 117 | – |
| Oats porridge with milk | 138 | 4.7 | 22.6 | 3.6 | 1 bowl (240 g) 240 g | – | 331 | – |
| Masala oats | 85 | 2.8 | 13.7 | 2.3 | 1 bowl (250 g) 250 g | 197 | 212 | 229 |
| Oats upma | 141 | 3.8 | 17.2 | 6.7 | 1 bowl (200 g) 200 g | 245 | 282 | 334 |
| Oats chilla | 166 | 5.0 | 22.5 | 6.4 | 1 chilla 90 g | 132 | 150 | 175 |
| Oats dosa | 204 | 4.2 | 24.4 | 10.1 | 1 dosa 42 g | 71 | 86 | 107 |
| Oats idli | 165 | 5.5 | 24.5 | 5.2 | 1 idli 44 g | 68 | 73 | 80 |
| Overnight oats | 132 | 4.4 | 20.1 | 4.3 | 1 jar 352 g | – | 464 | – |
| Chia pudding | 140 | 2.5 | 15.4 | 8.7 | 1 cup 229 g | – | 320 | – |
| Granola | 454 | 10.3 | 60.2 | 21.6 | 1 small katori (60 g) 60 g | – | 272 | – |
| Muesli with milk | 142 | 5.3 | 20.2 | 4.8 | 1 bowl (50 g muesli, 150 ml milk) 200 g | – | 284 | – |
| Cornflakes with milk | 112 | 3.6 | 17.9 | 2.9 | 1 bowl (30 g flakes, 160 ml milk) 190 g | – | 213 | – |
| Quinoa pulao | 145 | 4.7 | 20.6 | 5.4 | 1 bowl (200 g) 200 g | 268 | 290 | 323 |
| Quinoa upma | 143 | 5.1 | 20.5 | 4.8 | 1 bowl (200 g) 200 g | 270 | 286 | 308 |
| Millet upma | 140 | 3.2 | 18.8 | 5.9 | 1 bowl (200 g) 200 g | 242 | 279 | 330 |
| Millet pongal | 125 | 3.9 | 18.0 | 4.2 | 1 bowl (250 g) 250 g | 284 | 312 | 349 |
| Fried egg | 192 | 12.9 | 0.9 | 14.8 | 1 fried egg 49 g | 83 | 94 | 109 |
| Cheese omelette | 161 | 10.1 | 3.8 | 11.6 | 1 omelette (2 eggs) 163 g | 244 | 261 | 284 |
| Egg white omelette | 89 | 8.3 | 5.1 | 3.9 | 1 omelette (3 egg whites) 152 g | 110 | 135 | 168 |
| Peanut butter toast | 346 | 15.1 | 37.1 | 16.6 | 1 slice with peanut butter 44 g | – | 152 | – |
| Peanut butter banana sandwich | 222 | 6.8 | 27.6 | 10.5 | 1 sandwich 216 g | – | 478 | – |
| Avocado toast | 170 | 6.1 | 22.4 | 6.8 | 1 toast 76 g | – | 129 | – |
| Malai toast | 289 | 6.6 | 32.5 | 14.8 | 1 slice with malai 42 g | – | 122 | – |
| Jam toast | 270 | 5.8 | 56.4 | 2.2 | 1 slice with 1 tablespoon of jam 42 g | – | 114 | – |
| Rajma salad | 87 | 4.8 | 14.9 | 1.3 | 1 bowl (200 g) 200 g | – | 173 | – |
| Chickpea salad | 102 | 4.1 | 15.2 | 3.3 | 1 bowl (200 g) 200 g | – | 205 | – |
| Chicken salad | 147 | 11.0 | 4.5 | 9.8 | 1 bowl (250 g) 250 g | – | 368 | – |
| Grilled chicken | 203 | 28.1 | 0.3 | 9.2 | 1 piece (half a breast) 114 g | 201 | 231 | 272 |
| Grilled fish | 134 | 24.5 | 0.9 | 3.8 | 1 piece (90 g) 90 g | 114 | 120 | 128 |
| Tuna sandwich | 199 | 11.8 | 14.3 | 10.4 | 1 sandwich 201 g | – | 399 | – |
| Bun parotta | 351 | 7.8 | 53.3 | 11.4 | 1 bun parotta (85 g) 85 g | 262 | 298 | 334 |
| Egg parotta | 202 | 6.8 | 24.6 | 8.8 | 1 egg parotta 172 g | 303 | 347 | 400 |
| Paneer pav bhaji | 149 | 4.8 | 17.0 | 7.2 | 1 plate (bhaji, 2 pav, butter) 394 g | – | 588 | – |
| Jain pav bhaji | 159 | 3.3 | 22.8 | 6.4 | 1 plate (bhaji, 2 pav, butter) 394 g | – | 626 | – |
| Cheese pav bhaji | 148 | 4.4 | 17.3 | 7.1 | 1 plate (bhaji, 2 pav, a cheese cube, butter) 421 g | – | 621 | – |
| Chow chow bath | 174 | 3.1 | 24.3 | 7.4 | 1 plate (khara bath, kesari bath, chutney) 280 g | – | 487 | – |
| Onam sadya | 137 | 2.8 | 19.6 | 5.5 | 1 leaf, eaten once through 731 g | – | 1001 | – |
| Upma pesarattu | 207 | 7.2 | 28.9 | 7.3 | 1 pesarattu filled with upma, with ginger chutney 212 g | – | 439 | – |
| Neer dosa with chicken curry | 170 | 6.9 | 17.4 | 8.3 | 1 plate (4 neer dosa, 1 katori curry) 298 g | – | 506 | – |
| Kappa meen curry | 157 | 5.2 | 19.8 | 6.5 | 1 plate 441 g | – | 691 | – |
| Idli chutney | 191 | 5.4 | 31.7 | 4.8 | 1 plate (3 idli, chutney) 141 g | – | 268 | – |
| Samosa pav | 331 | 6.9 | 39.0 | 16.6 | 1 samosa pav 113 g | – | 375 | – |
| Bhajji pav | 334 | 8.3 | 36.5 | 17.5 | 1 bhajji pav (3 bhajiya) 113 g | – | 377 | – |
| Cheese vada pav | 296 | 8.7 | 30.0 | 16.1 | 1 cheese vada pav 132 g | – | 389 | – |
| Litti chicken | 254 | 8.9 | 19.7 | 16.1 | 1 plate (2 litti, chicken, ghee) 390 g | – | 990 | – |
| Litti mutton | 243 | 11.1 | 21.0 | 13.2 | 1 plate (2 litti, mutton, ghee) 390 g | – | 948 | – |
| Aloo paratha dahi | 192 | 4.7 | 21.9 | 10.3 | 1 plate (2 aloo paratha, dahi, butter) 274 g | – | 527 | – |
| Bhaji (for pav bhaji) | 66 | 1.6 | 9.2 | 2.9 | 1 plate (bhaji only) 302 g | 176 | 198 | 242 |
| Mosambi (fruit) | 47 | 0.9 | 11.8 | 0.1 | 1 mosambi, peeled 130 g | – | 61 | – |

<!-- dish-tables:end -->

Carbs are USDA's total carbohydrate, fibre included. The `indianDishes` unit suite checks every dish's column count.
Most dishes have 49 or 50 of 50 columns; trans fat isn't measured in USDA's whole-wheat flour, yogurt, cooked rice or
peanut oil.

## Cross-checks

### Tiers 3 and 4 compared with INDB

The table compares normal-oil values per 100 g with 64 name matches from the
[Indian Nutrient Databank workbook](https://github.com/lindsayjaacks/Indian-Nutrient-Databank-INDB-/blob/main/INDB.xlsx).
Percentages are rounded differences relative to the reference. Codes identify the comparison
rows. The workbook and its nutrient values are excluded from this repository. Meat dhansak
was excluded because the reference was vegetarian. Some pairs, such as malai kofta and paneer
kofta curry, use different recipes. Possible contributors below are hypotheses. A difference
alone cannot identify which recipe is closer to a particular meal.

The largest energy gaps include milk cake (+227%), puttu (+201%) and veg manchurian (−83%).
For milk cake, check how far the milk is reduced. For puttu, check rice flour hydration.
For fried foods, compare the retained frying oil and cooked yield before adjusting ingredients.
Small reference values can magnify relative differences. These checks do not validate individual portions.

| Dish | INDB code | kcal | Protein | Fat | First things to check |
|---|---|---:|---:|---:|---|
| Paneer pakora | ASC359 | -55% | +357% | -72% | Frying oil, served weight and how much oil remains in the food. |
| Malai kofta | ASC200 | -75% | +81% | -81% | Frying oil, served weight and how much oil remains in the food. |
| Naan | ASC142 | +6% | -6% | +57% | Ingredient proportions, cooking fat and cooked yield. |
| Bhatura | ASC143 | -57% | +317% | -82% | Frying oil, served weight and how much oil remains in the food. |
| Paneer paratha | ASC105 | +26% | +62% | +19% | Fresh cheese proxy, paneer fraction and oil or gravy. |
| Tandoori chicken | ASC241 | +48% | +32% | +61% | Meat cut, edible yield, cooking method and retained fat. |
| Butter chicken | ASC242 | -5% | -8% | -6% | Within 20% |
| Rajma | ASC165 | -40% | -31% | -51% | Ingredient proportions, cooking fat and cooked yield. |
| Dal makhani | OSR139 | +31% | +16% | +58% | Ingredient proportions, cooking fat and cooked yield. |
| Lassi | ASC021 | +153% | +113% | +464% | Yogurt, cream and dilution. |
| Palak paneer | ASC215 | +80% | +63% | +131% | Fresh cheese proxy, paneer fraction and oil or gravy. |
| Shahi paneer | ASC221 | -7% | +9% | -3% | Within 20% |
| Kadai paneer | ASC226 | +37% | +40% | +69% | Fresh cheese proxy, paneer fraction and oil or gravy. |
| Matar paneer | ASC191 | -1% | -21% | +31% | Fresh cheese proxy, paneer fraction and oil or gravy. |
| Sarson da saag | ASC217 | -35% | -34% | -46% | Ingredient proportions, cooking fat and cooked yield. |
| Sabut masoor di dal | ASC157 | +54% | +65% | +47% | Ingredient proportions, cooking fat and cooked yield. |
| Phirni | ASC292 | +66% | +70% | +55% | Milk reduction or sugar concentration, retained syrup and serving basis. |
| Meethe chawal | ASC125 | +26% | +46% | +120% | Milk reduction or sugar concentration, retained syrup and serving basis. |
| Kulfi | ASC321 | +161% | +129% | +237% | Milk reduction or sugar concentration, retained syrup and serving basis. |
| Seekh kebab | BFP199 | +86% | +46% | +115% | Meat cut, edible yield, cooking method and retained fat. |
| Medu vada | BFP436 | -71% | +142% | -89% | Frying oil, served weight and how much oil remains in the food. |
| Masala vada | ASC378 | -64% | +421% | -81% | Frying oil, served weight and how much oil remains in the food. |
| Chilli chicken | ASC244 | -18% | +46% | -57% | Meat cut, edible yield, cooking method and retained fat. |
| Veg manchurian | OSR111 | -83% | +36% | -90% | Frying oil, served weight and how much oil remains in the food. |
| Shahi tukda | ASC350 | +33% | +151% | +317% | Milk reduction or sugar concentration, retained syrup and serving basis. |
| Mutton biryani | ASC122 | -24% | -22% | -30% | Meat cut, edible yield, cooking method and retained fat. |
| Veg biryani | ASC123 | -27% | -24% | -50% | Cooked rice water uptake, mix-ins and oil. |
| Bhel puri | OSR114 | -51% | +60% | -76% | Ingredient proportions, cooking fat and cooked yield. |
| Plain dosa | BFP148 | -19% | -33% | +24% | Batter hydration, rice to dal ratio and cooking fat. |
| Masala dosa | ASC146 | +40% | +55% | +7% | Batter hydration, rice to dal ratio and cooking fat. |
| Rava dosa | ASC147 | +38% | -19% | +56% | Batter hydration, rice to dal ratio and cooking fat. |
| Idli | ASC144 | +34% | +24% | +75% | Batter hydration, rice to dal ratio and cooking fat. |
| Rava idli | BFP579 | -8% | -39% | +108% | Batter hydration, rice to dal ratio and cooking fat. |
| Appam | BFP153 | -39% | -7% | -92% | Batter hydration, rice to dal ratio and cooking fat. |
| Puttu | OSR105 | +201% | +192% | +71% | Batter hydration, rice to dal ratio and cooking fat. |
| Veg hakka noodles | ASC134 | +10% | +28% | -24% | Ingredient proportions, cooking fat and cooked yield. |
| Chicken hakka noodles | ASC135 | +5% | +53% | -36% | Meat cut, edible yield, cooking method and retained fat. |
| Chilli paneer | ASC224 | -70% | +304% | -80% | Fresh cheese proxy, paneer fraction and oil or gravy. |
| Hot and sour soup | ASC092 | -13% | -82% | +18% | Ingredient proportions, cooking fat and cooked yield. |
| Sweet corn soup | OSR133 | -1% | -23% | -29% | Ingredient proportions, cooking fat and cooked yield. |
| Avial | ASC219 | -29% | -34% | -56% | Ingredient proportions, cooking fat and cooked yield. |
| Pav bhaji | OSR112 | -32% | -40% | -32% | Ingredient proportions, cooking fat and cooked yield. |
| Rasgulla | BFP392 | +110% | +349% | +364% | Milk reduction or sugar concentration, retained syrup and serving basis. |
| Rasmalai | BFP393 | +49% | +421% | +395% | Milk reduction or sugar concentration, retained syrup and serving basis. |
| Cham cham | BFP388 | +126% | +405% | +609% | Milk reduction or sugar concentration, retained syrup and serving basis. |
| Kaju katli | ASC339 | +5% | +68% | -11% | Milk reduction or sugar concentration, retained syrup and serving basis. |
| Milk cake | ASC346 | +227% | +312% | +109% | Milk reduction or sugar concentration, retained syrup and serving basis. |
| Chicken korma | BFP222 | +2% | +31% | -8% | Meat cut, edible yield, cooking method and retained fat. |
| Mutton korma | BFP194 | +29% | +46% | +17% | Meat cut, edible yield, cooking method and retained fat. |
| Rogan josh | ASC227 | +18% | +53% | +18% | Meat cut, edible yield, cooking method and retained fat. |
| Sambar | ASC167 | -43% | -32% | -70% | Ingredient proportions, cooking fat and cooked yield. |
| Coconut chutney | ASC386 | -22% | +22% | -39% | Nut or vegetable fraction and dilution. |
| Peanut chutney | ASC385 | -14% | -40% | -3% | Nut or vegetable fraction and dilution. |
| Tomato chutney | BFP601 | -40% | +113% | +24% | Nut or vegetable fraction and dilution. |
| Lemon rice | ASC124 | +3% | -10% | -11% | Within 20% |
| Puliyogare | ASC127 | -41% | -40% | +8% | Cooked rice water uptake, mix-ins and oil. |
| Vangi bath | BFP132 | -23% | -42% | +18% | Cooked rice water uptake, mix-ins and oil. |
| Curd rice | ASC126 | -55% | -54% | -32% | Cooked rice water uptake, mix-ins and oil. |
| Onion uttapam | BFP152 | -13% | -2% | -57% | Batter hydration, rice to dal ratio and cooking fat. |
| Pesarattu | OSR103 | 0% | +3% | -27% | Batter hydration, rice to dal ratio and cooking fat. |
| Rava upma | BFP039 | -22% | -4% | -41% | Ingredient proportions, cooking fat and cooked yield. |
| Namkeen lassi | ASC022 | +138% | +88% | +234% | Yogurt, cream and dilution. |
| Shami kebab | ASC237 | -59% | +205% | -74% | Meat cut, edible yield, cooking method and retained fat. |
| Gulab jamun | BFP386 | -26% | +740% | -69% | Frying oil, served weight and how much oil remains in the food. |


### INDB

Percent difference of ours from INDB's per 100 g. INDB's carbohydrate is available carbohydrate: its energy is
4 × carbs + 4 × protein + 9 × fat + 2 × fibre within 0 to 8%. So ours is compared as carbs minus fibre.

| Dish | INDB food | kcal | Protein | Fat | Available carbs |
|---|---|---|---|---|---|
| Bhinda nu shaak | BFP269 okra fry | +5% | +49% | −10% | +27% |
| Thepla | OSR104 methi thepla | −7% | −11% | +1% | −18% |
| Bhaat | ASC113 boiled rice | +11% | +3% | +53% (both under 0.5 g) | +8% |
| Vaghareli khichdi | ASC487 vegetable khichdi | −19% | −36% | +5% | −39% |
| Khaman | ASC474 dhokla | −18% | −48% | +16% | −35% |
| Rotli | ASC096 chapati | +29% | +57% | +22% | +20% |

What the differences mean:

- **Rotli and other breads:** INDB weighs a recipe as its raw ingredients plus the water put in, with nothing lost
  in cooking, so a cooked bread looks diluted per 100 g. Per piece, the comparison is fair: per 20 g of atta, ours
  is 2% above INDB's chapati, and a thepla is 7% above INDB's. The protein gap that is left is the flour (see "Atta
  reads high in protein").
- **Khichdi and khaman:** different recipes. INDB's vegetable khichdi and its dhokla both carry more energy and
  protein per gram than these. INDB has no real khaman match: BFP439 "Khaman (dhokla)" has under a third of our
  khaman's energy per gram, which no steamed besan cake has.
- **Bhinda:** energy and fat agree. Protein and carbs are lower in INDB, which builds on IFCT's okra rather than
  USDA's.
- **Not comparable, so left out:** INDB's poori (ASC107) counts every gram of frying oil as eaten, so it has more
  fat than flour. Its dal rows (BFP170 khatti dal, BFP172 arhar with spinach) and plain khichdi (BFP144) are
  raw-plus-water recipes of different dishes. INDB has no Gujarati dal, Gujarati kadhi or sev tameta.

### INDB, the rest of tier 1 (2026-12-06)

The same comparison for every built dish with a fair INDB match: 47 dishes. kcal per 100 g is within ±30% for 27
of them. The other 20, by cause:

- **INDB counts all the frying oil as eaten** (its fritters and samosa are 59 to 76% fat): samosa −33%, kanda
  bhajiya −42%, bateta na bhajiya −43%, methi na gota −47%. Ours use measured fat for these snacks.
- **INDB weighs raw ingredients plus all the water, with nothing boiled off,** so its dal, kathol, khichdi and khaman
  look diluted: mag ni dal +89%, khichdi +87%, mag rasawala +81%, matki +181%, dudhi chana dal +60%, khaman +223%,
  and doodh pak +134% (ours reduces the milk by half, as both recipes do).
- **Different recipes:** bharela bhinda +225% and bharela ringan +129% (both recipes stuff with peanuts, besan and
  oil); sabudana khichdi +54% (ours is likely high; its `estimated` note says why); chikki +55% (ours is within 3%
  of USDA's analysed peanut brittle, 169586); masala chai +210% (ours is milkier); shrikhand +55%; vatana bateta
  nu shaak −45% (a thin gravy: one recipe's 2 cups of water is used for both); ringan no olo +44%; kobi vatana +36%.

### INDB, tier 2 (2026-12-06)

The same comparison for the 49 tier-2 dishes with a fair INDB match. kcal per 100 g is within ±30% for 27 of them,
among them chicken curry −8%, anda curry −3%, gatte ki sabzi −3%, moong dal halwa +8%, bharwa shimla mirch +6% and
sattu sharbat +9%. The other 22, by cause:

- **INDB counts all the frying oil as eaten** (its rows here are 43 to 74% fat): dum aloo −90%, kathal ki sabzi
  −73%, kadhi pakora −69%, bread pakora −34%. Ours use measured fat, or recipes that don't deep-fry.
- **Milk cooked down, which INDB doesn't do:** kheer +105%, rabri +103% (both recipes take 1.5 L of milk down to
  2 cups), gajar ka halwa +79% (ours is set by a lab-analysed carrot halwa, 38% water), meetha daliya +65%, makhana
  kheer +62%.
- **Different recipes or a loose match:** masoor dal +78% (INDB's is whole masoor, thin), mooli paratha +72% (both
  recipes squeeze the radish, so it is mostly dough, close to plain paratha), arbi +44% (both recipes boil, then
  pan-fry in a lot of oil), sookhe kale chane +39% (INDB's is a curry), jeera aloo +35%, matar pulao +35%, masala
  omelette −33% (INDB's plain omelette carries more fat), moong dal chilla +31% (INDB's is stuffed).
- **Thin gravies:** aloo matar −41% and matar mushroom −38%, from the recipes' own water less an assumed 10% boil-off,
  the same as tier 1's vatana bateta nu shaak (−45%).
- **Others:** namkeen daliya −79% (ours is a soft porridge, 84% water); jaljeera −79% (ours is spiced water, 6 kcal);
  aam ka achar +62% (ours counts all the oil in the jar, as methia keri does).

### USDA's analysed Indian breads (in the bundle)

| Ours | USDA food | kcal | Protein | Fat |
|---|---|---|---|---|
| Rotli | 174075 chapati, whole wheat, frozen | −13% | +17% | −53% |
| Rotli | 171844 chapati, plain | −12% | −18% | −41% |
| Thepla | 174076 paratha, whole wheat, frozen | −1% | +26% | +23% |

Commercial chapatis carry added fat (7.5 to 9.2 g per 100 g) that a home rotli made with 3.75% oil in the dough
doesn't, which is the whole energy gap. A thepla, cooked with oil on the tawa, lands on USDA's paratha's energy.

## Known limits

- Heavy is assumed (×2, or ×1.5 for structural ghee) for 91 of the 94 cooked dishes with a cooking fat. It changes
  only the heavy level.
- Tier 2: heavy is assumed for 58 of its 61 cooked dishes with a cooking fat (aloo tikki, gajar ka halwa and moong
  dal halwa have a published one). Aam ka achar's ×2 heavy is about 960 g of oil per kg of mango, more than either
  recipe's jar holds; the oilier recipe alone would make it ×1.36.
- Tier 2 stand-ins, each named in its ingredient's `proxy` note (the dishes they move most are marked `estimated`): ripe jackfruit for unripe (kathal ki sabzi), ripe mango for
  green (aam panna, aam ka achar), besan for sattu, turnip greens for radish leaves, summer squash for tinda, defatted
  soy flour for soya chunks, and lamb's bone share for goat. Meat curries count edible meat only (USDA SR28 refuse:
  52% for a whole chicken, 23% for lamb), and their servings are without bones.
- Where only one recipe names mustard oil and the other says "oil", tier 2's meat curries take mustard oil. "Oil" with
  no kind in both recipes is counted as sunflower oil, so manganese is unmeasured for fried dishes like thekua
  (USDA's sunflower oil has no value).
- Papdi chaat has 39 of 50 columns: the two tier-1 chutneys in it (lili chutney, khajur ambli ni chutney) have no
  amino-acid values. Mutton curry has 41 (gaps in USDA's goat).
- Salt "to taste" takes the other recipe's salt, so a salty recipe sets the dish: ringan no olo, papaiya no sambharo
  and mix vegetable shaak come out at 675 to 806 mg sodium per 100 g.
- Brinjal dishes use Bognár's fruit-vegetable factor, 0.76; Bognár's own egg-plant row is 0.80. That makes brinjal
  dishes about 5% denser than they may be.
- Jalebi is held back: no published figure says how much syrup it takes up.
- The boil-off for dal, kadhi and khichdi is assumed, and it sets the base weight: 5 points more or less boil-off
  moves every number per 100 g and per katori of that dish by about 5%.
- The katori densities for dal, kadhi, sev tameta and khichdi are assumed or judged. A 10% density error is a 10%
  error in that katori's grams.
- Wheat breads' protein reads about 10 to 20% high (USDA's flour is hard wheat).
- Jaggery is counted as brown sugar: its iron and potassium are higher than that.

## Open decisions, tiers 3 and 4

Found while reviewing the 165 dishes built from the group files (2026-12-08). None is applied: each needs the
user's call, and the numbers stand as built until then. The 33 dishes in the two `additional.mjs` files are
listed after these.

- **Bognár's pan-fried factors.** His introduction says the factors leave the frying fat out of the raw weight but
  take the fat the food absorbs into account (recipe code m.F). RECIPE-SPEC.md treats the cooked weight as fat-free,
  so the base is probably a few percent too heavy and the numbers per 100 g a little low (fish fry, gobi manchurian,
  chicken kathi roll and tiers 1 to 3 alike). Aloo tikki and aloo chaat subtract all of the recipe's oil instead. One
  rule would move numbers in every tier.
- **Fish fry** (23% fat as eaten) counts all the oil its recipes measure, including one recipe's half cup for the
  pan. USDA's analysed breaded fried fish have 12.7 to 13.8% (171957, 174187, 175143).
- **Gobi manchurian** (6% fat) is the home pan-fried dish. A deep-fried restaurant plate has more. Ashwini et al.
  2020 (J Food Eng Technol 9(1):30-37, doi:10.32732/jfet.2020.9.1.30) analysed three eateries' plates; the paper is
  a PDF and hasn't been read.
- **Idli podi** is the powder alone. The oil or ghee eaten with it has to be logged separately.
- **Motichoor ladoo's fat** is counted as ghee. One recipe says "ghee or oil" and the other "oil", and averaging rule
  8 points both ways. The labels' saturated fat (50 to 78% of the fat) fits ghee; palm oil would be near the low end.
- **Salt "to taste"** in both recipes is taken as 1% of the cooked weight. In dishes that already have soy or chilli
  sauce (manchow soup, gobi manchurian, momos) sodium is probably too high.
- **Begun bhaja** counts all the pan oil as eaten, so its ×2 heavy level is probably too high.
- **Chicken fried rice** averages two recipes about three times apart in oil.
- **Cooked weights taken from a similar food:** nihari (a stew), Mysore pak and soan papdi (halavah), kaju katli
  (almond paste), milk barfi and milk cake (a laboratory burfi), motichoor ladoo (a glazed doughnut).
- **Cham cham** has 37 g of carbohydrate per 100 g; bought ones have about 50 g on the label.

### Where the 33 dishes in the `additional.mjs` files depart from RECIPE-SPEC.md

Read through on 2026-12-26; no number was changed. Replacing any of them is the user's call.

- **Finished weight:** assumed for 32 of the 33, where the spec asks for a cited yield. Ghevar uses a published
  moisture range. The serving sizes are estimates too.
- **Fat from a recipe site's nutrition panel** (the spec says never), 8 dishes, all marked "Lower confidence":
  Amritsari fish, medu vada, Mysore bonda, luchi, veg manchurian, honey chilli potato, raj kachori, dal pakwan.
- **Fat from one product's page**, with light and heavy assumed at 0.8 and 1.25 times it, 7 dishes, not marked
  "Lower confidence". The spec allows one label, but wants a barcode or fdcId and a check that it is the food as eaten.
  - Paneer pakora, veg spring rolls, chicken 65, gulab jamun: their pages would not load on 2026-12-26, so the
    figures and whether they are for the food as eaten are unconfirmed. Chicken 65's 4.8% is low for a deep-fried dish.
    Gulab jamun's is from a tin, and tin labels can count the syrup, which would make a drained piece's fat read low.
  - Malai kofta cites a calorie-counting site, which the spec bars as a source. Its 13.4% matches the Haldiram's
    label noted in DISHES.md (Open Food Facts 8904063281630).
  - Masala vada and balushahi: pages not opened.
- **Syrup or sugar taken up is assumed:** gulab jamun, balushahi, ghevar, petha, double ka meetha, shahi tukda.
- **Larger stand-ins:** whole urad for spiced wadi (aloo wadiyan), rice for ada (payasam), chickpeas for chana dal
  (masala vada), chia for sabja (falooda). Sol kadhi and kokum sharbat count the kokum infusion as water.
- **Home versions of dishes usually deep-fried:** chilli chicken is stir-fried in 28 g of oil; veg manchurian is the
  gravy kind.
