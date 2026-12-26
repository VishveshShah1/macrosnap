# Writing a recipe spec

The two supplemental recipe files follow the exceptions recorded in [METHOD.md](METHOD.md#tier-3-and-4-estimates). Eight fried dishes are provisional because their total fat uses calculated recipe panels. All 33 supplemental recipes carry estimate notes.

How one Indian dish gets into MacroSnap. `METHOD.md` explains the model and the maths behind it; this page explains
how to write a spec the build accepts. `scripts/indian-food/gujarati.mjs` holds the first ten, and they are the
worked examples for everything below.

## Where specs go

- The first ten live in `scripts/indian-food/gujarati.mjs`. Every other dish goes in a **group file** in its tier's
  folder: `scripts/indian-food/tier1/<group>.mjs` for Gujarati, `tier2/<group>.mjs` for Hindi-belt North Indian,
  `tier3/<group>.mjs` for Punjabi. The folder sets the dish's tier, so a spec never names one. A group file exports:
  - `DISHES`, the specs (required);
  - `NEW_INGREDIENTS`, ingredients the central `ingredients.mjs` doesn't have yet (optional);
  - `ADDONS`, anything logged on its own beside a dish (optional; see `ADDONS` in `gujarati.mjs`).
- Check one group file on its own. This builds and reports only that file's dishes and writes nothing:

  ```bash
  node scripts/build-indian-dishes.mjs --only scripts/indian-food/tier2/<group>.mjs
  ```

  A run with no `PROBLEM` lines ends with "built with no problems". The full build
  (`node scripts/build-indian-dishes.mjs`) loads every group file and writes `src/data/indianDishes.ts`. Then
  `node e2e/unit.js` checks the output.
- Two group files can add the same new ingredient key only if both define it exactly alike; otherwise the full build
  stops. Before adding one, check `ingredients.mjs`, and give a new key a specific name (`pomegranate_seeds`, not
  `fruit`).

## One spec = one standard home batch

A spec is a single home batch of the dish: what goes in raw, how it is cooked, what it weighs cooked, and how the
fat sits on top. The numbers come from **two published home recipes** by different authors, averaged.

### Choosing the two recipes

- Home-cooking recipes from two different sites or authors, with measured quantities. Prefer Gujarati authors for
  Gujarati dishes (for example Tarla Dalal, Foodviva, J Cooking Odyssey, Cook with Manali, Mayuri's Jikoni, Archana's
  Kitchen, Hebbar's Kitchen, Indiaphile, Maayeka, Sanjana Feasts). A print page (`/wprm_print/...`) is fine as the URL.
- **Take only the ingredient weights and the citation, never the recipe's words.** Comments in the spec say what you
  did with the numbers in your own words.
- A recipe that gives grams beats one that gives cups. When a recipe weighs something itself, use its weight.
- **Only cite a page you fetched.** Some sites refuse automated fetching: Tarla Dalal, Bhavna's Kitchen and Food
  Network answer 403 to curl but open in the in-app browser; Whisk Affair and Spice Up the Curry answered 403; Veg
  Recipes of India answers 403 to a browser user agent but 200 to curl's default one. Never cite a page from a search
  snippet. Yummly, Whisk and similar pages copy other sites' recipes: find and cite the original.
- Leave out optional garnishes ("if you like", "for serving"), and the water (it only changes the cooked weight, so it
  goes in `yield`).

### Averaging

1. Scale recipe B so its main ingredient weighs the same as recipe A's.
2. Each ingredient is the mean of the two. An ingredient only one recipe uses counts at half.
3. If a recipe says salt "to taste", use the other recipe's salt. If neither gives an amount, use about 1% of the
   cooked weight and say so in a comment: "salt assumed". Any other ingredient "to taste" also takes the other
   recipe's amount.
4. A range ("6–8 rotli", "¼–⅓ cup ghee") counts at its middle; say so.
5. An optional ingredient that is part of the dish counts (peas in a samosa). Garnishes and things served alongside
   don't.
6. Write the batch per a round main-ingredient weight (per 500 g okra, per 100 g dry dal, a batch of 10 thepla), and
   say in a comment which recipe gave what. Example: "Oil: 8.2% (A) and 3.0% (B) of the okra's weight; the mean,
   5.6% of 500 g."
7. An amount one recipe measures and the other leaves unmeasured (a squeeze of lemon, a garnish it lists without an
   amount) counts at half of the measured one, as an ingredient only one recipe uses does (tier 2).
8. When the two recipes use different fats, take the one both allow. If one names ghee (rice, sweets) or mustard oil
   (meat curries) and the other says only "oil", take the named fat and say so (tier 2).

### Converting cups, spoons and pieces to grams

- Cups are 240 ml unless the recipe says otherwise. Use the recipe's own cup when it states one.
- Use USDA household measures. `node scripts/indian-food/usda-measures.mjs <fdcId>` prints a food's measures (cup,
  tbsp, tsp, medium, slice) and its water. These are used throughout:

  | Ingredient | Weight |
  |---|---|
  | Whole-wheat flour (atta) | 120 g a cup |
  | Besan | 92 g a cup (USDA). Cook with Manali weighs it at 107 g; use the recipe's own weight when it gives one |
  | Rice flour | 158 g a cup |
  | Semolina | 167 g a cup |
  | Sugar | 200 g a cup, 4.2 g a tsp |
  | Powdered sugar (USDA 169656, unsifted) | 120 g a cup, 8 g a tbsp |
  | Jaggery, grated and packed (brown sugar) | 220 g a cup, 4.6 g a tsp |
  | Jaggery, grated, loosely filled (brown sugar, unpacked) | 145 g a cup |
  | Salt | 6 g a tsp, 18 g a tbsp |
  | Oil | 4.5 g a tsp, 13.6 g a tbsp |
  | Ghee | 4.3 g a tsp, 12.8 g a tbsp (0.8533 g/ml) |
  | Yogurt | 245 g a cup |
  | Milk | 244 g a cup |
  | Peanuts | 146 g a cup |
  | Sesame | 9 g a tbsp |
  | Turmeric | 3.0 g a tsp |
  | Chilli powder (cayenne) | 1.8 g a tsp |
  | Coriander powder | 1.8 g a tsp |
  | Cumin seed | 2.1 g a tsp |
  | Mustard seed | 2.0 g a tsp (ground) |
  | Fenugreek seed | 3.7 g a tsp |
  | Cinnamon | 2.6 g a tsp |
  | Cloves | 2.1 g a tsp |
  | Cardamom | 2.0 g a tsp |
  | Dry ginger | 1.8 g a tsp |
  | Baking soda | 4.6 g a tsp |
  | Onion | 110 g medium, 70 g small, 150 g large |
  | Indian green chilli | about 4 g |
  | Garlic clove | 3 g |
  | Juice of one lemon | 47 g |
  | A pinch | 0.4 g (USDA's "dash") |
  | Small Indian brinjal, for stuffing | 45.8 g (Indian Healthy Recipes: 6 small weigh 250–300 g) |

  | A pinch of saffron | 0.044 g (1/16 tsp; the 0.4 g "dash" is far too heavy for saffron) |

  Anything else: look it up with `usda-measures.mjs` and say which measure you used.
- **Pieces of vegetable are smaller in India than in USDA's tables.** When an Indian recipe states a piece's grams,
  use that and cite it. Indian Healthy Recipes weighs 4 medium potatoes at 500 g, so **a medium potato is 125 g**,
  not USDA's 213 g. Otherwise use USDA's size and say "piece size assumed". Prefer at least one recipe that weighs
  its main vegetable.

## Ingredients

- Use the keys in `scripts/indian-food/ingredients.mjs` first. Each maps to a USDA food by fdcId, with its water,
  a fill food for columns the first was never measured for, and the kind of retention it takes (`rf`).
- **A new ingredient** goes in the group file's `NEW_INGREDIENTS` (moved into `ingredients.mjs` when the group is merged):
  `pomegranate_seeds: { fdc: 169134, water: 77.9, rf: 'none' }, // Pomegranates, raw (dadam)`.
  - Find it in the bundled database: `node scripts/indian-food/find-usda.mjs "pomegranate"`. Pick the raw form
    (unless USDA analysed it cooked: then set `cookedOf` to the raw food, as `tuvar_dal` does), from SR Legacy (`S`)
    or Foundation (`F`), with potassium measured and as many columns as possible.
  - `water` is USDA's water for that same food: `node scripts/indian-food/usda-measures.mjs <fdcId>`.
  - `rf` is one of `veg`, `root`, `leafy`, `legume`, `grain`, `bread`, `flour`, `dairy`, `poultry`, `meat`, `egg`,
    or `none` (added raw, or already cooked). The dish's `cook` maps each to a class in `retention.mjs`; meat and eggs
    have `poultry_braised`, `lamb_braised`, `ground_meat_braised`, `egg_scrambled` and `egg_hard_cooked`.
  - When USDA has no entry, use the closest food and say so in `proxy`, as `methi_leaves` does (spinach). When the
    proxy carries real weight in the dish, add an `estimated` note to the dish too.
- **Left out:** ingredients under about 1 g per batch with no USDA entry (hing, curry leaves, kokum, ajwain). Name
  them in a comment. If one is a real part of the dish (ajwain in fafda dough beyond a pinch), use a proxy instead.
- **A sub-recipe** is a bought or separately made part with no single USDA entry (sev, boondi): `per100g` lists its
  parts in grams per 100 g of the finished product. See `sev` in `ingredients.mjs`, made from two USDA labels.
- **A dish inside a dish:** a batch can name another built dish as `['@rotli', 300]` (vaghareli rotli from rotli;
  gathiya nu shaak from `@bhavnagari-gathiya`). It counts at its normal-oil numbers, already cooked. Any built dish in any group file
  can be named (`--only` loads the other files for this).
- **A drained-off part** is taken back out with negative grams of a `subtract` ingredient: hung curd for shrikhand is
  the yogurt less the whey that drips out, `['yogurt', 1125], ['acid_whey', -675]` (60% of the curd's weight drains,
  leaving 40%). Only `subtract` ingredients accept negative grams.
- **Buttermilk (chhaas) in a recipe** is yogurt plus water, since recipes rarely say how thin it is (assumed either
  way). In a gravy (dhokli nu shaak, gathiya nu shaak), use Ruchi's Veg Kitchen's dhokli gravy: 0.557 g yogurt and
  0.443 g water per ml. In a batter or a drink, use the pilot chhaas: 245 g yogurt to 520 g water.
- **Green garlic** (lilu lasan) is `green_garlic`, USDA's spring onions as a proxy: USDA never analysed it.
- **Paneer** (tier 3) is `paneer`: USDA never analysed it, so queso fresco stands in (the closest fresh cheese on
  water, protein and fat), with its sodium set from a paneer label (`set` in the key; queso fresco is salted). Every
  paneer dish carries an `estimated` note saying so; amino acids show as not measured. A recipe's "200 g paneer" is
  weighed as is; homemade paneer from milk is still `paneer`.
- **Fish and prawns** (tier 4): `fish_carp` (rohu, katla), `fish_shad` (hilsa), `fish_seer` (surmai), `fish_pomfret`,
  `fish_white` (basa, tilapia) and `prawns`, each a USDA fish of the same family or genus (`proxy`). Fish on the bone
  counts only the flesh, like meat. Chhena for Bengali sweets is fresh unpressed paneer: count a recipe's chhena grams
  as `paneer`, or build it from `milk` less `acid_whey` with a cited chhena yield, and say which.
- **Khoya (mawa)**, if a recipe uses it: a `per100g` sub-recipe of `milk`, with the khoya's moisture from a cited
  study, or choose a recipe without it.
- **Meat on the bone.** Recipes weigh chicken and mutton "curry cut", with the bone. Count only the meat: the recipe's
  grams times a published edible share (USDA Agriculture Handbook 102 *Food Yields*, the FAO/INFOODS yield database,
  or a USDA SR Legacy refuse figure for the closest cut), cited in the comment. The cooked weight is then the dish
  without its bones, which is what the nutrients describe; a serving's grams are without bones too, and its label
  says so. Boneless meat and mince count as weighed.
  SR Legacy refuse is printed only in the SR28 page-report PDFs; the FDC JSON reads `totalRefuse: 0` for every food.
  Ask before downloading one. A katori of curry with bones holds less meat curry: grams = 200 ml × density × cooked
  weight ÷ (cooked weight + bones).
- Dal and rice come as USDA's cooked forms (`tuvar_dal`, `moong_dal`, `moong_whole`, `urad_dal`, `chana_dal`,
  `masoor_dal`, `kala_chana`, `cowpeas`, `vaal`, `rice_cooked`). The batch still gives their **dry** grams; the build converts them.
  Raw forms (`moong_raw`, `urad_raw`, `chickpeas_raw`) are for soaked-and-ground batters.

## The fat, kept apart from the base

The cooking fat is a separate part: the vaghar, the oil on the tawa, the frying oil, or the ghee a sweet is roasted
or finished in. Everything else is the base.

- **In the base, not the fat:** oil or ghee kneaded into a dough or stirred into a batter (moin). Put it in the batch
  as `oil_in_dough` or `ghee_in_dough`. Oil mixed into a stuffing (bharela bhinda's peanut-besan filling) is the same
  kind of fat: `oil_in_base`, with a comment. It doesn't change with the oil level, so a dish with a lot of it has a
  light level close to normal.
- **Two cooking fats** (ragda's vaghar and the pattice's frying oil): the larger is the oil level; the smaller goes in
  the batch as `oil_in_base` (`ghee_in_dough` when it is ghee, as in kaju gathiya nu shaak), with a comment.
  "Larger" compares the two fats' means across the recipes, each fat averaged on its own, with a fat only one recipe
  uses counted at half (tier 3's shahi paneer and matar paneer, tier 4's bisi bele bath).
- **Type:** the recipe's fat. "Oil" with no kind is `groundnut_oil` in tier 1 (Gujarati homes) and `sunflower_oil`
  in tier 2 (the refined oil most Hindi-belt city kitchens use; assumed). Mustard oil only when a recipe names it.
  Tier 2's dough and stuffing oil follows it: `oil_in_dough_sunflower` and `oil_in_base_sunflower`. Tier 3 (Punjabi)
  follows tier 2: "oil" is `sunflower_oil` (assumed), and so does tier 4 (everything else); `coconut_oil` where a
  recipe names it (Kerala, Konkan).
- **Coconut milk** is base, never the fat level (like cream). `coconut_milk` (USDA 170172, pressed from grated coconut
  with water, about 230 kcal) is thick, first-press or canned full-fat milk, 240 g a cup. Thin (second-press) milk is
  `coconut_milk` plus water, 1 part to 3, unless the recipe gives its own split; "light" canned milk is 1 part to 2
  (assumed). The water goes in `water_g`. Coconut milk powder or cream: report it, don't guess.
  Also `ghee`, `mustard_oil`, `sunflower_oil`, `sesame_oil`, `butter`. When the two recipes use different fats, take the more usual one for the dish and count the
  other recipe's grams as that fat; say so.
- **A recipe that gives no amount of fat** ("heat oil") takes the other recipe's, like an ingredient "to taste". Then
  normal rests on one recipe: say so, or find a second recipe that measures it.
- **Oil poured over a steamed dish** at the table or before serving (khichu, locho) is the oil level.
- **Cream, malai and nut pastes are base** (tier 3): they are ingredients with their own nutrients (`cream`,
  `cashews`), and a richer restaurant version is a different recipe, not more of them. Butter or ghee melted in to
  cook or stirred in at the end (butter chicken, dal makhani) is a cooking fat: with an oil it is one of two fats, so
  the larger is the oil level and the smaller goes in the base. Oil or butter in a tandoor marinade and the butter
  basted on in the oven are the cooking fat; the yogurt and spices are base.

### Cooked dishes: `fat: { type, g, heavy_factor | heavy_g }`

- `g` = grams in the batch at **normal: always the mean of the two home recipes**, even when one is generous.
- **Light** is half of normal. The build works it out.
- **Heavy** = restaurant, caterer or festive cooking. Use `heavy_g` from a published figure: a restaurant or caterer
  recipe with measured fat, a study, or a FNDDS recipe. Otherwise use `heavy_factor: 2` and say "assumed" in the
  comment.
- `fat: null` when no fat is cooked on (bhaat, rotli, chhaas without a vaghar).
- **Structural ghee** (sukhdi, mohanthal, ladoo, magas, sheero, lapsi, halvo): the ghee holds the sweet together, so
  doubling it is not a richer sweet. Take heavy from a published sweet-shop, halwai or festive recipe with more ghee
  (`heavy_g`); if none is found, use `heavy_factor: 1.5` and say "assumed". The build rejects a heavy level over
  650 kcal or 60 g fat per 100 g.

### Deep-fried: `fat: { type, absorbed_pct | total_fat_pct: { light, normal, heavy } }`

Recipes don't say how much frying oil stays in the food, so a fried item's fat comes from measurements:

- `total_fat_pct`: the fried food's **total fat**, % of the weight as eaten. Labels count only for products sold
  ready to eat (namkeen, chips, khakhra). A frozen or uncooked product's label gives it before frying, so it
  doesn't count. Sources:
  - lab analyses;
  - nutrition labels of the same snack: the USDA branded search (below) and Open Food Facts;
  - Gupta et al. 2016, which lab-analysed street snacks. Total fat, g per 100 g as sold:

    | Snack | Rural | Urban |
    |---|---|---|
    | Samosa | 29.6 | 29.2 |
    | Kachori | 32.0 | 46.6 |
    | Bread pakora | 47.6 | 26.4 |
    | Mathri | 57.2 | 38.5 |
    | Bhatura | 10.0 | 19.6 |
    | Pakoras (the paper's table: "deep-fried, graham flour–coated bread triangles", so a bread pakora) | – | 30.6 |
    | Aloo tikki | – | 27.4 |
    | Bhujia | – | 39.6 |
    | Namakpara (fried, salted wheat-flour pieces) | – | 35.0 |
    | Boondi ladoo | – | 14.6 |

    Source: J Nutr Educ Behav 2016;48(4):269–279.e1, https://pmc.ncbi.nlm.nih.gov/articles/PMC4826272/
  - Kumar, Sehrawat and Saxena 2019, onion pakoda (a besan-batter fritter): 22.33% fat machine-made and 32.33% from
    the market. The abstract doesn't say whether that is per weight as eaten or dry; it is taken as eaten. J Inst Eng
    India Ser A 2019;100:593–599, https://doi.org/10.1007/s40030-019-00385-9. Methi na gota and dal vada use it.
  - **A figure for a different snack is a neighbour, not a source.** Use a study's or label's figure only for the
    snack it measured. A close neighbour (pakoda for fried muthiya, namakpara for shakkarpara) stays a candidate for
    the user to approve; leave the dish not built and name the candidate.
  The build subtracts the base's own fat (dough oil, besan, nuts), so nothing is counted twice.
- `absorbed_pct`: the oil taken up, % of the eaten weight, when a study measured uptake itself (Murthy 2015 for
  puri).
- **A label below the base's own fat** can't be the same recipe (the build would subtract to less than nothing):
  drop it and say so.
- **Normal** = the mean of the figures, **light** = the lowest, **heavy** = the highest (or a street or restaurant
  figure). Each separately analysed sample set is one figure, even when two come from one paper: say so. Light < normal < heavy, strictly. Find at least two figures. With only one, take light = 0.8× and
  heavy = 1.25×, and say "assumed" in the comment.
- **USDA branded search** (no key):

  ```bash
  curl -s -X POST https://fdc.nal.usda.gov/portal-data/external/search \
    -H 'Content-Type: application/json' \
    -d '{"generalSearchInput":"khakhra","pageNumber":1,"numberOfResultsPerPage":10,"includeDataTypes":{"Branded":true}}'
  ```

  Then `curl -s https://fdc.nal.usda.gov/portal-data/external/<fdcId>` gives the label per 100 g. Cite each label's
  fdcId and brand.
- **Open Food Facts**: `https://search.openfoodfacts.org/search?q=khakhra` (the older `cgi/search.pl` address now
  answers with an account page).
  Check that each product is the same snack and cite its barcode.

Shallow-fried and tawa-cooked foods (pudla, paratha, pattice, handvo) are cooked dishes: `g` from the recipes.

**Where fried-fat figures may come from:** lab analyses (papers), nutrition labels (USDA branded fdcIds, Open Food
Facts barcodes) and USDA's own analysed foods or FNDDS recipes. **Never** from a recipe site's nutrition panel or a
nutrition aggregator: those are calculated, and some republish IFCT or INDB values.

**A changed recipe is a neighbour.** A published figure for a variant of the same food (a thekua with 6.25% ragi, a
baked or microwaved version) is offered to the user like a figure for another snack, never applied (tier 2).

**A finished food USDA analysed** (potato chips 169677, banana chips 168849, papad 168106 uncooked): rebuild the dish
from its raw parts with oil levels, and use USDA's analysed food as one of the fat figures and for the moisture. Only a
dish with no cooking fat at all is the analysed food itself, as bhaat is (dahi: `['yogurt', 100]`, `fat: null`).

## Yield: the cooked weight without the added fat

Pick one (`baseWeight()` in the build):

| `yield` | When | Example |
|---|---|---|
| `factor` + `of` | Vegetables lose water; the named ingredients keep `factor` of their weight, the rest keep all of theirs | Bhinda nu shaak: `factor: 0.76, of: ['okra']` |
| `factors` | The same with one factor per ingredient; unnamed ones keep all of their weight | `factors: { brinjal: 0.80, tomato: 0.76 }` |
| `water_g` + `loss_pct` | Water is added; everything plus the water, less the share that boils off | Dal: `water_g: 570, loss_pct: 10` |
| `moisture_pct` (+ `water_g`) | Breads, fried and dry snacks: the finished food's water share. Give the water that went in as `water_g` (0 when none) so the build can check the yield isn't more than what went in | Rotli 34.2, puri 27.8 |
| `eaten_change_pct` (+ `water_g`) | A published weight-change factor for the whole dish **as eaten**: what went in (raw grams, plus water, plus the cooking fat when it isn't fried) changed by this percent | Samosa: FSANZ −15 |
| `base_g` | Stated directly, with the reason in `how` | Rarely |

**Fried food: weight-change factors are as eaten.** FSANZ's samosa −15% and puri −19% already include the oil the
food takes up. Use them only as `eaten_change_pct`, never as `factor` or `loss_pct`: those give the weight without
the oil, and the build would add the oil a second time.

- Every yield has a `how` that names its source or says "assumed".
- `loss_pct` needs `water_g` (0 when no water is added).
- **Soaked pulses:** a pulse soaked and drained before cooking brings its soak water in. Untreated chickpeas take up
  77% of their dry weight in a 9-hour soak (Pathan et al. 2023, Sci Rep, doi:10.1038/s41598-023-33802-y, Table 1);
  other pulses are taken as the same (assumed), and rice as 25% (assumed). Count the soak water in `water_g`.
- **Dry sweets** (sukhdi, ladoo, chikki): moisture from the closest USDA sweet, for example shortbread 174967 (3.6%)
  or vanilla fudge 167579 (10.8%).
- **Sources for factors**:
  - Bognár 2002 (*Tables on weight yield of food and retention factors of food constituents*): vegetables stewed or
    fried, rice, pulses.
  - FSANZ AUSNUT weight-change factors: curries, steamed cakes, fried pastry, samosas −15%, puri −19%, doughnuts +6%.
  - USDA's analysed moisture of the closest food: `usda-measures.mjs` prints its water. For example chapati 35.4%,
    whole-wheat paratha 33.5%, potato chips about 2%.
  - For dry snacks (namkeen, chips, khakhra), the moisture of the closest USDA snack food. A few points either way
    change the numbers little.
- With `factor` or `factors`, a little cooking water (a splash in a dry shaak) is within the factor: Bognár weighs
  raw food without its cooking water. `water_g` then only feeds the build's check that the yield isn't more than
  what went in.
- **Boil-off** for simmered dishes: say what you assumed. The first ten use 10% for a short simmer, 5% with the lid on
  and 0% for steamed batter. FSANZ gives −10% for dishes where mature legumes are the major ingredient, boiled or
  pressure cooked, and 21% for a long-stewed curry.
- **Vegetable factors** (Bognár 2002, weighed raw without cooking water): fruit vegetables stewed 0.76 ± 0.09, used
  for okra, tomato, brinjal and gourds (Bognár's own egg-plant row is 0.80; the built brinjal dishes use 0.76). For
  leaves, roots and others, look the factor up and cite it.
- **Cooked to an end point** (halwa until the ghee separates, rabri down to a third, kheer boiled down): the end point
  sets the yield, not the liquid that went in. Use the recipes' own end volume when they give one, else the analysed
  moisture of the closest food (a lab study, or USDA), and cite it (tier 2).
- If `eaten_change_pct` leaves less than the dry matter (a dry-filled kachori under FSANZ −15%), use the `moisture_pct`
  of the closest analysed food instead.
- A Bognár factor above 1 (pumpkin stewed 1.13) is fine when the recipe keeps its cooking water.
- **Tandoor and oven** (tier 3): meat, paneer and breads lose water in the heat. Use a cited weight-change factor for
  the food roasted or grilled (Bognár 2002, FSANZ), or the analysed moisture of the closest USDA food (roasted
  chicken, USDA's naan 171845), and compare naan and tandoori roti with USDA's analysed breads (METHOD.md).
- Bognár's fried-food factors (Rösti 0.72) are reckoned without the frying fat. For a pan-fried cooked dish give
  `base_g` from them, not `eaten_change_pct`, which would count the oil in the weight that changes.
  (His cooked weights seem to include the fat the food absorbed: see METHOD.md, "Open decisions, tiers 3 and 4".)
- The build stops when the cooked weight is more than what went in, or less than the dry matter.

## Retention: how cooking changes the vitamins

`cook` maps each ingredient kind to a USDA retention class (`retention.mjs`, from USDA's Release 6 table). Map every
kind the batch uses. A kind left unmapped stops the build, which is deliberate.

| Kind | Classes |
|---|---|
| `veg` | `veg_stirfry`, `veg_boiled` (water used), `veg_boiled_drained`, `veg_steamed`, `veg_fried`, `veg_baked`; tomato: `tomato_boiled`, `tomato_fried` |
| `root` | `root_stirfry`, `root_sauteed`, `root_boiled`, `root_steamed`, `root_baked`; potato: `potato_boiled`, `potato_boiled_skin`, `potato_boiled_browned`, `potato_fried`; `sweetpotato_fried` |
| `leafy` | `greens_stirfry`, `greens_boiled` |
| `legume` | `legume_boiled` (split dal, 15–20 min), `legume_45_boiled` (whole pulses), `legume_2h_boiled`, `legume_fried`: only for raw pulse keys (batters, sprouts). A key with `cookedOf` is USDA's cooked form and already carries the cooking losses: give it `rf: 'none'` |
| `bread`, `flour` | `flour_baked` (tawa, oven), `flour_boiled` (steamed, boiled), `flour_sauteed` (fried, roasted) |
| `grain` | `rice_water_used`, `rice_sauteed_simmered`, or a flour class for poha and sabudana |
| `dairy` | `milk_heated` (about 10 min), `milk_30min`, `milk_1h` (basundi, doodh pak) |
| nuts | `nuts_roasted` |
| `poultry` | `poultry_braised` (curry), `poultry_roasted` (tandoor, oven, grill) |
| `meat` | `lamb_braised`, `ground_meat_braised` (keema), `lamb_ground_broiled` (seekh kebab) |
| `egg` | `egg_scrambled`, `egg_hard_cooked` |
| `fish` | `fish_lean_fried_coated` (Amritsari fish); tier 4: `fish_lean_simmered` / `fish_fatty_simmered` (in a curry: tilapia is lean, carp, shad, seer and pomfret are over 5% fat), `fish_lean_fried` / `fish_fatty_fried` (tawa fish fry, fish fried before a jhol), `shellfish_simmered` (prawns in a curry) |
| paneer | `cheese_cooked` (simmered in a gravy), `cheese_broiled` (tikka): paneer's kind is `dairy`, so set it per dish with `rf: { paneer: 'cheese_cooked' }` |
| fruit | `fruit_stewed`, `fruit_sauteed`, `fruit_baked` |

- A raw part (kachumber, chutney, the coriander on top) maps to `'none'`: `cook: { veg: 'none' }`.
- One ingredient cooked differently from the rest of its kind: `rf: { tomato: 'tomato_boiled' }`, or a third element
  in its batch entry, `['potato', 300, 'potato_fried']`.

## Servings

Every serving has a source. Write grams as eaten at the normal oil level (`g`), or a share of the batch (`share`)
when the recipe says how many pieces it makes.

- **Katori** = 200 ml (ICMR-NIN *Dietary Guidelines for Indians* 2024). Use the `katori(grams, density)` helper in
  `gujarati.mjs` (copy it into your file). Grams = 200 ml × density. Take the density from the USDA cup weight of the
  closest analysed food (cooked okra 160 g a cup = 0.68 g/ml), or judge it and say why.
- **Pieces** (thepla, puri, dhokla, vada, ladoo): `share: 1 / <pieces the batch makes>`, citing the recipe that gives
  the count. Two sizes are fine (a big and a small puri).
- **Plates and cups**: a farsan plate, a glass of chhaas, a cup of chai. Give a source for the size: a recipe's
  serving, USDA's measure, or ICMR.
- Add a `chamchi` (teaspoon) serving only for pickles and chutneys, from USDA's tsp weight of a similar food.

## Names

- `id`: kebab-case, unique.
- `name`: the main name, exactly as DISHES.md writes it.
- `aliases`: Gujarati script, Hindi in Devanagari, English, and the usual spellings (bateta/bataka, shaak/shak,
  ringan/baingan). Photo scans and voice match on these.
- **Never an alias another dish has, and nothing generic** ("shaak", "ladoo", "vada", "chutney"). The dataset test
  fails on a shared alias. Check `gujarati.mjs`, DISHES.md and the dishes near yours.
- `group`: exactly one of the DISHES.md group names the build lists for the file's tier in `TIERS`.
- **Tier 3 names** follow Punjabi and Hindi usage (sarson da saag, maa di dal, paneer), then the English restaurant
  names (palak paneer, butter chicken, chicken tikka masala).
- **Tier 2 names** follow Hindi usage first (aloo, gobhi, sabzi, dal), then the English. A Hindi name a tier 1 dish
  already carries as an alias stays there unless your dish is that Hindi-belt dish: report it, and the merge moves it.
- `processing`:
  - `whole`: home-cooked from whole foods;
  - `processed`: breads, farsan, sweets, fried snacks, or a dish with a processed part such as sev;
  - `ultra_processed`: only for things usually bought as industrial packaged snacks (bought wafers).
- `refined_carbs`: true when most of the carbohydrate is refined flour, white rice, sabudana, poha or added sugar.
- `estimated`: one or two plain sentences when a proxy or an assumption makes a number shaky.

## Plates

A meal of several lines (pav bhaji, dal bhaat, a thali) is `combo(name, aliases, [[dish or add-on id, grams], …])` in the
tier's `plates.mjs`, never a new recipe. Its parts must be real dishes and not other plates. Food eaten as one piece
(vada pav) is a dish of its own.

## Rules that never bend

- **Free sources only.** Never use values from IFCT 2017 (copyrighted) or INDB (no licence): no number from either may
  appear in any file. USDA data is public domain. Labels and studies are cited by fdcId, barcode or DOI.
- Never copy recipe text: only weights and the citation.
- Normal is always the mean of the two home recipes. Anything not from a source is marked "assumed" where it is
  used.
- Every dish has at least two `sources` (the two recipes; add the fat and yield sources too). Since 2026-12-26 a dish may
  rest on one recipe when no second could be read, but only if `estimated` says "Only one home recipe was found." (`pair()`
  in `two-recipes.mjs` adds it); the unit test refuses one source without that note. Plain foods and packaged snacks need only
  their USDA row or label.

## When a dish can't be built honestly

If you can't fetch a home recipe with measured quantities, or can't find a published fat figure for a fried item,
don't build it. List it as **not built**, with what you tried. A missing dish is better than an invented one.

## Before calling a group done

- `--only` reports no `PROBLEM`. One of its checks is energy: the kcal must be within 15% of 4 × protein + 4 × carbs
  + 9 × fat, or of the same less 2 kcal per gram of fibre (fibre at 2 kcal/g, FAO 2003), which lets raw-vegetable
  dishes such as kachumber pass. It is skipped under 5 kcal per 100 g (plain tea, jeera water).
- Read each dish's report line, then judge it:
  - kcal per 100 g against what the dish is (a dry shaak 80–150, dal 60–120, a fried snack 400–580, a milk sweet
    200–450);
  - the moisture;
  - each serving's kcal at light, normal and heavy. A katori of shaak at 900 kcal means a unit was wrong.
- Every comment says where the numbers came from in your own words.
- **Every weight comes from a page you fetched yourself.** Never write a weight from memory.
