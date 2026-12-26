# How MacroSnap works out Indian dishes

The current build has **429 dishes and four separate add-ons**. Gujarati has 154 of 169 dishes,
North Indian has 77 of 82, Punjabi has 49 of 49 and More Indian has 149 of 149.
The original 20 omissions from tiers 1 and 2 remain listed in DISHES.md. All 231 earlier
dishes retain their nutrient columns, oil levels, servings and ingredient shares.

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

### Sourced or assumed, dish by dish (429 dishes)

Recipe weights always come from two published home recipes. "Assumed" means the spec says so in its yield note;
each spec says why. "Estimated" means the dish carries a note that a proxy or an assumption makes it shaky.

| Dish | Group | Normal fat | Heavy fat | Cooked weight | Estimated |
|---|---|---|---|---|---|
| Bhinda nu shaak | Shaak, dry | 2 recipes: 8.1 g groundnut oil per 100 g of base | ×2, assumed | factor 0.76 |  |
| Bharela bhinda | Shaak, dry | 2 recipes: 8.2 g groundnut oil per 100 g of base | ×2, assumed | factor 0.76 |  |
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
| Kobi gajar no sambharo | Shaak, dry | 2 recipes: 4.8 g groundnut oil per 100 g of base | ×2, assumed | as eaten -30%, assumed |  |
| Bateta nu rasawalu shaak | Shaak with rasa | 2 recipes: 2.1 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed |  |
| Vatana bateta nu shaak | Shaak with rasa | 2 recipes: 1.9 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed |  |
| Sev tameta nu shaak | Shaak with rasa | 2 recipes: 9 g groundnut oil per 100 g of base | ×2, assumed | factor 0.76 |  |
| Lasaniya bataka | Shaak with rasa | 2 recipes: 4.7 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Tuvar na lilva nu shaak | Shaak with rasa | 2 recipes: 5.9 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Saragva nu shaak | Shaak with rasa | 2 recipes: 6 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Gathiya nu shaak | Shaak with rasa | 2 recipes: 1.7 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Kaju gathiya nu shaak | Shaak with rasa | 2 recipes: 2.7 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Dahi tikhari | Shaak with rasa | 2 recipes: 5 g groundnut oil per 100 g of base | ×2, assumed | factor 0.87, assumed |  |
| Dhokli nu shaak | Shaak with rasa | 2 recipes: 2.2 g groundnut oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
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
| Chevdo | Nasto | 2 recipes: 9.8 g groundnut oil per 100 g of base | ×2, assumed | moisture 3.91% | yes |
| Makai no chevdo | Nasto | fried: total fat 32.36% (published figures) | highest figure, 42.86% | moisture 1.07% | yes |
| Khakhra | Nasto | fried: total fat 20.36% (published figures) | highest figure, 23% | moisture 4.8% |  |
| Farsi puri | Nasto | fried: total fat 37.63% (published figures) | highest figure, 42.86% | moisture 3.14% |  |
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
| Farali pattice | Farali | 2 recipes: 12.4 g groundnut oil per 100 g of base | ×2, assumed | stated, 330 g, assumed | yes |
| Moraiyo | Farali | 2 recipes: 2.9 g ghee per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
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
| Besan na ladoo | Sweets | 2 recipes: 23.5 g ghee per 100 g of base | ×1.5, assumed | moisture 3.6% |  |
| Magas | Sweets | 2 recipes: 32.4 g ghee per 100 g of base | ×1.5, assumed | moisture 3.6% |  |
| Chikki | Sweets | none | does not apply | moisture 0.7% | yes |
| Adadiya pak | Sweets | 2 recipes: 25.9 g ghee per 100 g of base | published, 1000 g | moisture 7.99%, assumed | yes |
| Sooji no sheero | Sweets | 2 recipes: 16.7 g ghee per 100 g of base | published, 110.4 g | water + 12% boil-off, assumed |  |
| Ghau no sheero | Sweets | 2 recipes: 16.9 g ghee per 100 g of base | published, 204.8 g | water + 12% boil-off, assumed |  |
| Vedmi | Sweets | 2 recipes: 4.7 g ghee per 100 g of base | ×2, assumed | moisture 33.5%, assumed | yes |
| Aamras | Sweets | none | does not apply | water + 0% boil-off |  |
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
| Khasta kachori | Breads | fried: total fat 39.3% (published figures) | highest figure, 46.61% | moisture 3.14%, assumed | yes |
| Jeera rice | Rice | 2 recipes: 4.2 g ghee per 100 g of base | ×2, assumed | factor 1 |  |
| Matar pulao | Rice | 2 recipes: 4 g ghee per 100 g of base | ×2, assumed | factors per vegetable |  |
| Tehri | Rice | 2 recipes: 2.1 g ghee per 100 g of base | ×2, assumed | factors per vegetable |  |
| Aloo tikki | Breakfast, chaat and snacks | 2 recipes: 18.7 g sunflower oil per 100 g of base | published, 105.6 g | stated, 322.4 g |  |
| Bread pakora | Breakfast, chaat and snacks | fried: total fat 34.86% (published figures) | highest figure, 47.6% | as eaten -19%, assumed | yes |
| Papdi chaat | Breakfast, chaat and snacks | none | does not apply | factor 1 | yes |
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
| Paneer pakora | Paneer and sabzi | fried: total fat 21% (one published figure) | ×1.25, assumed (26.25%) | as eaten -14.119210714650842%, assumed | yes |
| Malai kofta | Paneer and sabzi | fried: total fat 13.380281690140846% (one published figure) | ×1.25, assumed (16.725352112676056%) | as eaten -6.158892128279881%, assumed | yes |
| Methi malai matar | Paneer and sabzi | 2 recipes: 3 g sunflower oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Punjabi mix veg | Paneer and sabzi | 2 recipes: 3.7 g sunflower oil per 100 g of base | ×2, assumed | water + 10% boil-off, assumed |  |
| Navratan korma | Paneer and sabzi | 2 recipes: 1.9 g ghee per 100 g of base | ×2, assumed | as eaten -21% | yes |
| Aloo wadiyan | Paneer and sabzi | 2 recipes: 2.7 g sunflower oil per 100 g of base | ×2, assumed | as eaten -12.766314376782418%, assumed | yes |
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
| Amritsari fish | Tandoor, chicken and fish | fried: total fat 17.857142857142858% (one published figure) | ×1.25, assumed (22.321428571428573%) | as eaten -4.387911900290242%, assumed | yes |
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
| Medu vada | South Indian tiffin | fried: total fat 8.571428571428571% (one published figure) | ×1.25, assumed (10.714285714285714%) | as eaten -21.12041210560207%, assumed | yes |
| Masala vada | South Indian tiffin | fried: total fat 17% (one published figure) | ×1.25, assumed (21.25%) | as eaten -11.190053285968027%, assumed | yes |
| Mysore bonda | South Indian tiffin | fried: total fat 13.548387096774194% (one published figure) | ×1.25, assumed (16.935483870967744%) | as eaten -10.326873011281457%, assumed | yes |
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
| Luchi | Bengali | fried: total fat 20% (one published figure) | ×1.25, assumed (25%) | as eaten -17.743830787309044%, assumed | yes |
| Pav | Breads | none | does not apply | stated, 100 g | yes |
| Thalipeeth | Breads | 2 recipes: 15.9 g groundnut oil per 100 g of base | ×2, assumed | moisture 33.5% | yes |
| Maharashtrian puran poli | Breads | 2 recipes: 4.6 g ghee per 100 g of base | ×2, assumed | moisture 33.5%, assumed | yes |
| Kanda poha | Maharashtrian | 2 recipes: 3.3 g sunflower oil per 100 g of base | ×2, assumed | water + 5% boil-off, assumed | yes |
| Pav bhaji | Maharashtrian | 2 recipes: 2 g butter per 100 g of base | ×2, assumed | as eaten -21%, assumed | yes |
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
| Haleem | Curries from across India | 2 recipes: 1.9 g ghee per 100 g of base | ×2, assumed | as eaten -18.391139609443307%, assumed | yes |
| Shami kebab | Curries from across India | 2 recipes: 4.3 g ghee per 100 g of base | ×2, assumed | as eaten -29.107589658048372%, assumed | yes |
| Chicken chettinad | Curries from across India | 2 recipes: 4.4 g sesame oil per 100 g of base | ×2, assumed | as eaten -19% | yes |
| Chicken 65 | Curries from across India | fried: total fat 4.8% (one published figure) | ×1.25, assumed (6%) | as eaten -13.606911447084236%, assumed | yes |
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
| Chilli chicken | Indo-Chinese | 2 recipes: 5.4 g sunflower oil per 100 g of base | ×2, assumed | as eaten -24.03314917127072%, assumed | yes |
| Veg manchurian | Indo-Chinese | fried: total fat 6.086956521739131% (one published figure) | ×1.25, assumed (7.608695652173914%) | as eaten -9.210526315789469%, assumed | yes |
| Gobi manchurian | Indo-Chinese | 2 recipes: 6.4 g sunflower oil per 100 g of base | ×2, assumed | stated, 925.8 g, assumed | yes |
| Veg spring rolls | Indo-Chinese | fried: total fat 11.4% (one published figure) | ×1.25, assumed (14.25%) | as eaten -13.552453849617285%, assumed | yes |
| Honey chilli potato | Indo-Chinese | fried: total fat 5.185185185185185% (one published figure) | ×1.25, assumed (6.481481481481481%) | as eaten -28.000000000000004%, assumed | yes |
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
| Raj kachori | Street food and chaat | fried: total fat 4.137931034482759% (one published figure) | ×1.25, assumed (5.172413793103448%) | as eaten +2.2927689594356204%, assumed | yes |
| Chicken kathi roll | Street food and chaat | 2 recipes: 2.9 g sunflower oil per 100 g of base | ×2, assumed | stated, 885.2 g, assumed | yes |
| Paneer kathi roll | Street food and chaat | 2 recipes: 2.7 g mustard oil per 100 g of base | ×2, assumed | stated, 911.8 g, assumed | yes |
| Bombay sandwich | Street food and chaat | 2 recipes: 4.3 g butter per 100 g of base | ×2, assumed | as eaten -18% | yes |
| Dal pakwan | Street food and chaat | fried: total fat 5.565217391304348% (one published figure) | ×1.25, assumed (6.956521739130435%) | as eaten -17.915774446823697%, assumed | yes |
| Gulab jamun | Mithai and sweets | fried: total fat 12.36% (one published figure) | ×1.25, assumed (15.45%) | as eaten -28.62509391435011%, assumed | yes |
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
| Coconut ladoo | Mithai and sweets | 2 recipes: 2.2 g ghee per 100 g of base | ×1.5, assumed | as eaten -5.579399141630903%, assumed | yes |
| Rava ladoo | Mithai and sweets | 2 recipes: 18.5 g ghee per 100 g of base | ×1.5, assumed | moisture 3.6% |  |
| Balushahi | Mithai and sweets | fried: total fat 21.41% (one published figure) | ×1.25, assumed (26.7625%) | as eaten -16.210670314637476%, assumed | yes |
| Ghevar | Mithai and sweets | fried: total fat 43.5% (published figures) | highest figure, 51.4% | moisture 9.8%, assumed | yes |
| Petha | Mithai and sweets | none | does not apply | as eaten -51.33030499675535%, assumed | yes |
| Double ka meetha | Mithai and sweets | 2 recipes: 7.9 g ghee per 100 g of base | ×1.5, assumed | as eaten -29.81297221419429%, assumed | yes |
| Shahi tukda | Mithai and sweets | 2 recipes: 4.4 g ghee per 100 g of base | ×2, assumed | as eaten -47.01482199750657%, assumed | yes |
| Qubani ka meetha | Mithai and sweets | none | does not apply | as eaten -19.354838709677423%, assumed | yes |
| Payasam | Mithai and sweets | none | does not apply | as eaten -21.68674698795181%, assumed | yes |
| Sakkarai pongal | Mithai and sweets | 2 recipes: 3.8 g ghee per 100 g of base | ×2, assumed | water + 10% boil-off, assumed | yes |
| Filter coffee | Drinks | none | does not apply | as eaten -0.16000000000000458%, assumed | yes |
| Rose milk | Drinks | none | does not apply | as eaten 0%, assumed | yes |
| Falooda | Drinks | none | does not apply | as eaten 0%, assumed | yes |
| Sol kadhi | Drinks | none | does not apply | as eaten 0%, assumed | yes |
| Kokum sharbat | Drinks | none | does not apply | as eaten -0.01608751608751513%, assumed | yes |
| Kahwa | Drinks | none | does not apply | as eaten -0.04610723224872659%, assumed | yes |
| Jigarthanda | Drinks | none | does not apply | as eaten -1.9138755980861233%, assumed | yes |

### As built (429 dishes)

Per 100 g as eaten at the normal level, and the first serving at each oil level (kcal).

| Dish | kcal | Protein | Carbs | Fat | Serving | Light | Normal | Heavy |
|---|---|---|---|---|---|---|---|---|
| Bhinda nu shaak | 116 | 2.7 | 10.3 | 8.4 | 1 katori (200 ml) 135 g | 111 | 156 | 246 |
| Bharela bhinda | 306 | 7.9 | 14.6 | 25.9 | 1 katori (200 ml) 135 g | 368 | 413 | 505 |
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
| Kobi gajar no sambharo | 81 | 1.7 | 9.4 | 4.8 | 1 katori (200 ml) 127 g | 78 | 103 | 154 |
| Bateta nu rasawalu shaak | 49 | 0.9 | 6.8 | 2.2 | 1 katori (200 ml) 205 g | 81 | 100 | 136 |
| Vatana bateta nu shaak | 55 | 1.7 | 7.9 | 2.2 | 1 katori (200 ml) 205 g | 97 | 113 | 148 |
| Sev tameta nu shaak | 190 | 3.2 | 12.9 | 14.6 | 1 katori (200 ml) 200 g | 307 | 380 | 527 |
| Lasaniya bataka | 89 | 1.5 | 10.8 | 4.9 | 1 katori (200 ml) 160 g | 112 | 143 | 206 |
| Tuvar na lilva nu shaak | 117 | 3.5 | 12.4 | 6.4 | 1 katori (200 ml) 170 g | 157 | 199 | 281 |
| Saragva nu shaak | 83 | 1.8 | 4.7 | 6.6 | 1 katori (200 ml) 205 g | 119 | 170 | 273 |
| Gathiya nu shaak | 99 | 2.4 | 7.5 | 6.9 | 1 katori (200 ml) 200 g | 182 | 197 | 227 |
| Kaju gathiya nu shaak | 142 | 3.0 | 8.8 | 11.1 | 1 katori (200 ml) 200 g | 259 | 283 | 330 |
| Dahi tikhari | 109 | 3.6 | 6.5 | 8.0 | 1 katori (200 ml) 204 g | 179 | 222 | 309 |
| Dhokli nu shaak | 67 | 2.7 | 6.7 | 3.3 | 1 katori (200 ml) 205 g | 118 | 138 | 179 |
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
| Chevdo | 477 | 10.3 | 61.6 | 22.0 | 1 katori (200 ml) 71 g | 312 | 340 | 397 |
| Makai no chevdo | 528 | 9.3 | 54.9 | 32.4 | 1 serving 22 g | 97 | 114 | 148 |
| Khakhra | 450 | 11.2 | 61.2 | 20.4 | 1 khakhra 18 g | 74 | 79 | 85 |
| Farsi puri | 569 | 7.3 | 50.3 | 37.6 | 1 farsi puri 29 g | 146 | 162 | 185 |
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
| Farali pattice | 321 | 3.6 | 34.3 | 20.0 | 1 serving 93 g | 252 | 297 | 387 |
| Moraiyo | 107 | 2.7 | 12.7 | 5.2 | 1 katori (200 ml) 170 g | 161 | 182 | 225 |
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
| Besan na ladoo | 496 | 10.5 | 60.9 | 23.7 | 1 ladoo 32 g | 130 | 158 | 185 |
| Magas | 538 | 11.1 | 51.7 | 32.2 | 1 piece 75 g | 321 | 404 | 486 |
| Chikki | 498 | 12.6 | 58.5 | 26.8 | 1 piece 25 g | – | 124 | – |
| Adadiya pak | 507 | 10.1 | 48.7 | 31.5 | 1 piece 36 g | 151 | 185 | 297 |
| Sooji no sheero | 284 | 4.1 | 28.3 | 17.4 | 1 serving 146 g | 320 | 414 | 475 |
| Ghau no sheero | 279 | 2.1 | 36.0 | 14.8 | 1 serving 142 g | 304 | 395 | 556 |
| Vedmi | 311 | 7.0 | 47.2 | 11.4 | 1 vedmi 83 g | 242 | 258 | 292 |
| Aamras | 57 | 0.7 | 14.2 | 0.3 | 1 katori (200 ml) 212 g | – | 120 | – |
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
| Khasta kachori | 569 | 9.2 | 45.8 | 39.3 | 1 khasta kachori 50 g | 236 | 283 | 344 |
| Jeera rice | 162 | 2.7 | 27.0 | 4.4 | 1 katori (200 ml) 135 g | 194 | 218 | 267 |
| Matar pulao | 147 | 3.0 | 23.9 | 4.2 | 1 katori (200 ml) 135 g | 175 | 199 | 247 |
| Tehri | 112 | 2.4 | 20.2 | 2.3 | 1 katori (200 ml) 135 g | 139 | 151 | 177 |
| Aloo tikki | 298 | 3.9 | 29.8 | 18.8 | 1 aloo tikki 64 g | 146 | 190 | 257 |
| Bread pakora | 469 | 7.6 | 32.3 | 34.9 | 1 bread pakora (half a stuffed sandwich) 96 g | 351 | 448 | 653 |
| Papdi chaat | 178 | 4.5 | 25.2 | 7.0 | 1 serving (about 6 papdi) 209 g | – | 372 | – |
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
| Pav bhaji | 66 | 1.6 | 9.2 | 2.9 | 1 plate (bhaji only) 302 g | 176 | 198 | 242 |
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
