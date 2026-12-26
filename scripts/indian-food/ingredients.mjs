// Every ingredient the Indian dish specs use, mapped to a food in the bundled USDA database
// (src/data/usda-foods.json, public domain) by fdcId. Read by scripts/build-indian-dishes.mjs.
//
//   fdc       the USDA food whose per-100 g values are used, in the form weighed in the recipe (raw unless noted)
//   water     USDA's water, g per 100 g, of that same food (FoodData Central, nutrient 255). The bundled database
//             has no water column; the build uses it for breads' cooked weight and to report each dish's moisture
//   fill      a similar food used ONLY for columns the first was never measured for (the libraryUsda convention);
//             fillCols limits it to the columns named
//   rf        which retention-factor class applies when the ingredient is cooked (retention.mjs); 'none' = added raw
//   proxy     set when USDA has no entry for the ingredient itself: what stands in, and why
//   cookedOf  for USDA's own cooked form of a boiled ingredient (dal, rice): the raw food it was cooked from. The
//             recipe still gives RAW grams; the build converts them to cooked grams by energy (raw kcal / cooked
//             kcal), so USDA's measured cooking losses replace generic retention factors
//   per100g   a sub-recipe (sev): ingredient or fat keys with grams per 100 g of the finished product
//
// Ingredients under 1 g per batch with no USDA entry (hing, curry leaves, kokum) are left out of the specs and named
// in each dish's notes instead: at that weight they change nothing the app shows.

export const INGREDIENTS = {
  // vegetables
  okra: { fdc: 169260, water: 89.6, rf: 'veg' }, // Okra, raw
  tomato: { fdc: 170457, water: 94.5, rf: 'veg' }, // Tomatoes, red, ripe, raw, year round average
  tomato_crushed_canned: { fdc: 170501, water: 89.4, rf: 'veg' }, // Tomatoes, crushed, canned (tinned tomato)
  tomato_paste: { fdc: 170459, water: 73.5, rf: 'none' }, // Tomato products, canned, paste, without salt added (UK "tomato purée")
  tomato_ketchup: { fdc: 168556, water: 68.5, rf: 'none' }, // Catsup (tomato ketchup)
  onion: { fdc: 170000, water: 89.1, rf: 'veg' }, // Onions, raw
  // Green garlic (lilu lasan, the young plant, bulb and leaves): USDA never analysed it, so spring onions, the closest
  // analysed allium eaten with its green tops, stand in (tuver totha, tuvar na lilva nu shaak).
  green_garlic: { fdc: 170005, water: 89.8, rf: 'veg', proxy: 'Onions, spring or scallions (includes tops and bulb), raw: USDA has no green garlic' },
  potato: { fdc: 170028, water: 81.6, rf: 'veg' }, // Potatoes, white, flesh and skin, raw
  peas: { fdc: 170419, water: 78.9, rf: 'veg' }, // Peas, green, raw
  carrot: { fdc: 170393, water: 88.3, rf: 'veg' }, // Carrots, raw
  cauliflower: { fdc: 169986, water: 92.1, rf: 'veg' }, // Cauliflower, raw
  bell_pepper: { fdc: 170427, water: 93.9, rf: 'veg' }, // Peppers, sweet, green, raw (capsicum)
  green_chilli: { fdc: 170497, water: 87.7, rf: 'veg' }, // Peppers, hot chili, green, raw
  ginger: { fdc: 169231, water: 78.9, rf: 'veg' }, // Ginger root, raw
  garlic: { fdc: 169230, water: 58.6, rf: 'veg' }, // Garlic, raw
  coriander_leaves: { fdc: 169997, water: 92.2, rf: 'none' }, // Coriander (cilantro) leaves, raw — added at the end
  methi_leaves: { fdc: 168462, water: 91.4, rf: 'leafy', proxy: 'Spinach, raw: USDA has no fenugreek leaves' },

  // pulses, grains, flours
  // Pigeon peas (red gram), mature seeds, cooked, boiled, without salt; fill Lentils, cooked, boiled, without salt
  tuvar_dal: { fdc: 172437, water: 68.6, cookedOf: 172436, fill: 172421, rf: 'none' },
  moong_dal: {
    fdc: 174257, // Mung beans, mature seeds, cooked, boiled, without salt
    water: 72.7,
    cookedOf: 174256,
    rf: 'none',
    proxy: 'Mung beans, cooked: USDA has whole mung only, not split and dehulled moong dal',
  },
  rice_cooked: { fdc: 169757, water: 68.4, cookedOf: 169756, rf: 'none' }, // Rice, white, long-grain, regular, unenriched, cooked without salt
  // Chickpea flour (besan); fill Chickpeas, mature seeds, raw, for the choline and amino acids besan was never
  // measured for (besan is ground, dehulled Bengal gram)
  besan: { fdc: 174288, water: 10.3, fill: 173756, rf: 'flour' },
  atta: { fdc: 168893, water: 10.7, rf: 'bread' }, // Wheat flour, whole-grain
  rice: { fdc: 169756, water: 11.6, rf: 'grain' }, // Rice, white, long-grain, regular, raw, unenriched (Indian rice isn't enriched)
  // Semolina, unenriched; fill Wheat flour, white, all-purpose, unenriched (the same wheat endosperm, finer ground)
  // for the columns semolina was never measured for: sugar, selenium, vitamins E and K, choline, carotenoids
  semolina: { fdc: 168933, water: 12.7, fill: 169761, rf: 'bread' },

  // dairy
  yogurt: { fdc: 171284, water: 87.9, rf: 'dairy' }, // Yogurt, plain, whole milk
  // The whey that drains from hung curd (shrikhand), entered with NEGATIVE grams so its own lactose, protein and
  // minerals leave with it; the curd keeps its fat. USDA Whey, acid, fluid (SR Legacy, 48 of 50 columns).
  acid_whey: { fdc: 170885, water: 93.4, rf: 'none', subtract: true },
  milk: { fdc: 172217, water: 88.1, rf: 'dairy' }, // Milk, whole, 3.25% milkfat, without added vitamin A and vitamin D

  // nuts and seeds
  peanuts: { fdc: 172430, water: 6.5, rf: 'legume' }, // Peanuts, all types, raw (boiled in dal, so the legume factors)
  sesame: { fdc: 170150, water: 4.69, rf: 'none' }, // Seeds, sesame seeds, whole, dried
  coconut_fresh: { fdc: 170169, water: 47.0, rf: 'none' }, // Nuts, coconut meat, raw
  coconut_dry: { fdc: 170170, water: 3.0, rf: 'none' }, // Nuts, coconut meat, dried (desiccated), not sweetened

  // sweet and sour
  sugar: { fdc: 169655, water: 0.02, rf: 'none' }, // Sugars, granulated
  jaggery: { fdc: 168833, water: 1.34, rf: 'none', proxy: 'Sugars, brown: USDA has no jaggery; same sugar content, fewer minerals' },
  lemon_juice: { fdc: 167747, water: 92.3, rf: 'none' }, // Lemon juice, raw
  tamarind: { fdc: 167763, water: 31.4, rf: 'none' }, // Tamarinds, raw

  // spices, salt, leavening
  turmeric: { fdc: 172231, water: 12.8, rf: 'none' }, // Spices, turmeric, ground
  chilli_powder: { fdc: 170932, water: 8.05, rf: 'none' }, // Spices, pepper, red or cayenne (Indian chilli powder is pure chilli, not US "chili powder")
  coriander_powder: { fdc: 170922, water: 8.86, rf: 'none' }, // Spices, coriander seed
  cumin: { fdc: 170923, water: 8.06, rf: 'none' }, // Spices, cumin seed
  mustard_seed: { fdc: 170929, water: 5.27, rf: 'none' }, // Spices, mustard seed, ground
  fenugreek_seed: { fdc: 171324, water: 8.84, rf: 'none' }, // Spices, fenugreek seed
  cloves: { fdc: 171321, water: 9.87, rf: 'none' }, // Spices, cloves, ground
  cinnamon: { fdc: 171320, water: 10.6, rf: 'none' }, // Spices, cinnamon, ground
  salt: { fdc: 173468, water: 0.2, rf: 'none' }, // Salt, table
  baking_soda: { fdc: 175040, water: 0.2, rf: 'none' }, // Leavening agents, baking soda (fruit salt counted as its soda)

  // ---- Added for the rest of tier 1 (2026-12-06). Shared by every group file; a group adds only what is its own.
  // vegetables, roots, leaves
  brinjal: { fdc: 169228, water: 92.3, rf: 'veg' }, // Eggplant, raw (ringan, baingan)
  cabbage: { fdc: 169975, water: 92.2, rf: 'veg' }, // Cabbage, raw (kobi)
  green_beans: { fdc: 169961, water: 90.3, rf: 'veg' }, // Beans, snap, green, raw (fansi)
  // Guvar: USDA has no cluster beans; the closest tender bean pod eaten whole stands in.
  cluster_beans: { fdc: 169961, water: 90.3, rf: 'veg', proxy: 'Beans, snap, green, raw: USDA has no cluster beans (guvar, gavar); both are tender bean pods eaten whole' },
  bottle_gourd: { fdc: 169232, water: 95.5, rf: 'veg' }, // Gourd, white-flowered (calabash), raw (dudhi, lauki)
  // Gourds: USDA's towelgourd and bitter gourd were never measured for some columns (fatty acids, choline, amino
  // acids, carotenoids); summer squash, raw (170487, 50 of 50, the same family) fills ONLY those.
  ridge_gourd: { fdc: 168414, fill: 170487, water: 93.8, rf: 'veg' }, // Gourd, dishcloth (towelgourd), raw (turiya, galka)
  // Tindora: USDA has no ivy gourd; towelgourd, a young cucurbit fruit cooked the same way, stands in.
  ivy_gourd: { fdc: 168414, fill: 170487, water: 93.8, rf: 'veg', proxy: 'Gourd, dishcloth (towelgourd), raw: USDA has no ivy gourd (tindora, tendli, kundru); both are young cucurbit fruits' },
  bitter_gourd: { fdc: 168393, fill: 170487, water: 94.0, rf: 'veg' }, // Balsam-pear (bitter gourd), pods, raw (karela)
  raw_banana: { fdc: 168215, water: 61.1, rf: 'root' }, // Plantains, green, raw (kacha kela)
  sweet_potato: { fdc: 168482, water: 77.3, rf: 'root' }, // Sweet potato, raw (shakkariya)
  yam: { fdc: 170071, water: 69.6, rf: 'root' }, // Yam, raw (kand; suran is counted as this)
  taro: { fdc: 169308, water: 70.6, rf: 'root' }, // Taro, raw (arvi)
  taro_leaves: { fdc: 168487, water: 85.7, rf: 'leafy' }, // Taro leaves, raw (patra, alu na paan)
  drumstick: { fdc: 170483, water: 88.2, rf: 'veg' }, // Drumstick pods, raw (saragva)
  cucumber: { fdc: 168409, water: 95.2, rf: 'none' }, // Cucumber, with peel, raw (kakdi)
  mint: { fdc: 173475, water: 85.6, rf: 'none' }, // Spearmint, fresh (pudina)
  mango: { fdc: 169910, water: 83.5, rf: 'none' }, // Mangos, raw (ripe keri)
  raw_mango: { fdc: 169910, water: 83.5, rf: 'none', proxy: 'Mangos, raw (ripe): USDA has no green mango; raw keri has less sugar and more acid' },
  papaya: { fdc: 169926, water: 88.1, rf: 'none', proxy: 'Papayas, raw (ripe): USDA has no green papaya' },
  lime_juice: { fdc: 168156, water: 90.8, rf: 'none' }, // Lime juice, raw (limbu)
  corn: { fdc: 169998, water: 76.0, rf: 'veg' }, // Corn, sweet, yellow, raw (makai dana)
  pigeon_peas_green: { fdc: 170025, water: 65.9, rf: 'veg' }, // Pigeonpeas, immature seeds, raw (tuvar na lilva)
  // Yardlong bean was never measured for fibre, sugars, vitamins E and K, choline or carotenoids; snap green beans
  // (another tender bean pod, 50 of 50) fill ONLY those.
  yardlong_beans: { fdc: 169222, fill: 169961, water: 87.8, rf: 'veg' }, // Yardlong bean, raw (chora ni sing)
  dill: { fdc: 172233, water: 86.0, rf: 'leafy' }, // Dill weed, fresh (suva)
  spinach: { fdc: 168462, water: 91.4, rf: 'leafy' }, // Spinach, raw (palak)
  moong_sprouts: { fdc: 169957, water: 90.4, rf: 'veg' }, // Mung beans, mature seeds, sprouted, raw (fangavela mag)

  // pulses: cooked forms take dry grams (cookedOf), raw forms are for batters and doughs that are ground, not boiled
  moong_whole: { fdc: 174257, water: 72.7, cookedOf: 174256, rf: 'none' }, // Mung beans, cooked, boiled, without salt (akha mag)
  urad_dal: {
    fdc: 172427, // Mungo beans, mature seeds, cooked, boiled, without salt
    water: 72.5,
    cookedOf: 174259,
    rf: 'none',
    proxy: 'Mungo beans, cooked: USDA has whole urad only, not split urad dal',
  },
  chana_dal: {
    fdc: 173757, // Chickpeas, mature seeds, cooked, boiled, without salt
    water: 60.2,
    cookedOf: 173756,
    rf: 'none',
    proxy: 'Chickpeas, cooked: USDA has no split Bengal gram (chana dal); same species, skin on',
  },
  kala_chana: { fdc: 173757, water: 60.2, cookedOf: 173756, rf: 'none' }, // Chickpeas (Bengal gram), cooked (desi chana)
  cowpeas: { fdc: 173759, water: 70.0, cookedOf: 173758, rf: 'none' }, // Cowpeas (black-eyed), cooked, boiled, without salt (chora)
  // Hyacinth beans were never measured for fibre, sugars, vitamins E and K, choline or carotenoids; lima beans, large,
  // cooked (174253, the bean many vaal recipes cook) fill ONLY those, so a vaal dish has fibre.
  vaal: { fdc: 175211, water: 69.1, cookedOf: 175210, fill: 174253, rf: 'none' }, // Hyacinth beans, mature seeds, cooked, without salt (vaal)
  moong_raw: { fdc: 174256, water: 9.05, rf: 'legume' }, // Mung beans, mature seeds, raw (soaked and ground)
  urad_raw: { fdc: 174259, water: 10.8, rf: 'legume', proxy: 'Mungo beans, raw: whole urad for urad dal or urad flour' },
  chickpeas_raw: { fdc: 173756, water: 7.68, rf: 'legume' }, // Chickpeas, raw (chana dal soaked and ground)

  // grains, flours, cereals
  bajra_flour: { fdc: 172023, water: 8.67, rf: 'bread', proxy: 'Millet flour: USDA does not say which millet; bajra is pearl millet' },
  jowar_flour: { fdc: 168943, water: 10.3, rf: 'bread' }, // Sorghum flour, whole-grain
  maize_flour: { fdc: 169748, water: 10.9, rf: 'bread' }, // Corn flour, whole-grain, white (makai no lot)
  rice_flour: { fdc: 169714, water: 11.9, rf: 'flour' }, // Rice flour, white, unenriched (chokha no lot)
  cornstarch: { fdc: 169698, water: 8.32, rf: 'flour' }, // Cornstarch (cornflour, a binder)
  // Arrowroot flour (paniphal, ararot: the farali binder). USDA measured it for fewer columns (no sugar, selenium,
  // vitamins E and K, choline or carotenoids), so cornstarch, the nearest analysed pure starch, fills those (assumed).
  arrowroot_flour: { fdc: 170684, water: 11.4, fill: 169698, rf: 'flour' },
  maida: { fdc: 169761, water: 11.9, rf: 'bread' }, // Wheat flour, white, all-purpose, unenriched (India's maida isn't enriched)
  sabudana: { fdc: 169717, water: 11.0, rf: 'grain' }, // Tapioca, pearl, dry
  rajgira: { fdc: 170682, water: 11.3, rf: 'bread' }, // Amaranth grain, uncooked (rajgira, flour or grain)
  millet_grain: { fdc: 169702, water: 8.67, rf: 'grain', proxy: 'Millet, raw: USDA has no barnyard millet (sama, moraiyo)' },
  poha: { fdc: 169756, water: 11.6, rf: 'grain', proxy: 'Rice, white, raw, unenriched: USDA has no flattened rice; poha is rice pressed flat' },
  puffed_rice: { fdc: 171651, water: 3.91, rf: 'none' }, // Cereals ready-to-eat, QUAKER Puffed Rice (mamra)
  corn_flakes: { fdc: 174648, water: 3.31, rf: 'none', proxy: 'RALSTON Corn Flakes: USDA has no unsweetened makai poha; US corn flakes are fortified' },
  pav: { fdc: 172793, water: 28.4, rf: 'none' }, // Rolls, dinner, plain, commercially prepared (pav)

  // dairy
  milk_powder: { fdc: 173454, water: 2.47, rf: 'dairy' }, // Milk, dry, whole, without added vitamin D
  condensed_milk: { fdc: 171275, water: 27.2, rf: 'dairy' }, // Milk, canned, condensed, sweetened
  evaporated_milk: { fdc: 171276, water: 74.0, rf: 'dairy' }, // Milk, canned, evaporated, without added vitamin A
  butter_salted: { fdc: 173410, water: 16.2, rf: 'none' }, // Butter, salted
  butter_unsalted: { fdc: 173430, water: 16.2, rf: 'none' }, // Butter, without salt (makhan)

  // nuts, dried fruit, sweet things
  dates: { fdc: 171726, water: 20.5, rf: 'none' }, // Dates, deglet noor (khajur)
  raisins: { fdc: 168165, water: 15.5, rf: 'none' }, // Raisins, dark, seedless (kishmish)
  almonds: { fdc: 170567, water: 4.41, rf: 'none' }, // Nuts, almonds (badam)
  cashews: { fdc: 170162, water: 5.2, rf: 'none' }, // Nuts, cashew nuts, raw (kaju)
  pistachios: { fdc: 170184, water: 4.37, rf: 'none' }, // Nuts, pistachio nuts, raw (pista)
  peanuts_roasted: { fdc: 173806, water: 1.81, rf: 'none' }, // Peanuts, all types, dry-roasted, without salt
  honey: { fdc: 169640, water: 17.1, rf: 'none' }, // Honey (madh)

  // spices
  cardamom: { fdc: 170919, water: 8.28, rf: 'none' }, // Spices, cardamom (elaichi)
  saffron: { fdc: 170934, water: 11.9, rf: 'none' }, // Spices, saffron (kesar)
  nutmeg: { fdc: 171326, water: 6.23, rf: 'none' }, // Spices, nutmeg, ground (jaifal)
  black_pepper: { fdc: 170931, water: 12.5, rf: 'none' }, // Spices, pepper, black (mari)
  fennel_seed: { fdc: 171323, water: 8.81, rf: 'none' }, // Spices, fennel seed (variyali)
  dry_ginger: { fdc: 170926, water: 9.94, rf: 'none' }, // Spices, ginger, ground (sunth)
  bay_leaf: { fdc: 170917, water: 5.44, rf: 'none' }, // Spices, bay leaf (tamal patra)
  poppy_seed: { fdc: 171330, water: 5.95, rf: 'none' }, // Spices, poppy seed (khaskhas)

  // drinks
  tea_brewed: { fdc: 173227, water: 99.7, rf: 'none' }, // Beverages, tea, black, brewed (the tea water itself, not the leaves)

  // Added for tier 2 (Hindi-belt North Indian, 2026-12-06), shared by several group files.
  // Red lentils, the split dal: USDA analysed only whole lentils cooked. Its raw red lentils (174284, 358 kcal) are
  // within 2% of its raw lentils (172420, 352 kcal), so the cooked whole lentil stands in.
  masoor_dal: { fdc: 172421, water: 69.6, cookedOf: 172420, rf: 'none', proxy: 'Lentils, mature seeds, cooked, boiled: USDA has no cooked red (masoor) dal' },
  // Meat and eggs: rf 'poultry', 'meat' and 'egg' map in a dish's cook to poultry_braised, lamb_braised,
  // ground_meat_braised, egg_scrambled or egg_hard_cooked (retention.mjs). Recipe grams of bone-in meat are not the
  // meat eaten: a spec counts the edible meat and says how (see RECIPE-SPEC.md, "Meat on the bone").
  chicken: { fdc: 171052, water: 75.5, rf: 'poultry' }, // Chicken, broilers or fryers, meat only, raw (skinless curry cut)
  goat: { fdc: 175303, water: 75.8, fill: 172479, rf: 'meat' }, // Game meat, goat, raw (mutton in India); fill: lamb, retail cuts, lean and fat, raw
  lamb_mince: { fdc: 174370, water: 59.5, rf: 'meat' }, // Lamb, ground, raw (fattier than most Indian mutton keema: say so if used)
  egg: { fdc: 171287, water: 76.2, rf: 'egg' }, // Egg, whole, raw, fresh
  // Vegetables and others
  pumpkin: { fdc: 168448, water: 91.6, rf: 'veg' }, // Pumpkin, raw (kaddu, sitaphal)
  jackfruit: { fdc: 174687, water: 73.5, rf: 'veg', proxy: 'Jackfruit, raw: USDA analysed ripe jackfruit only; kathal sabzi uses unripe, which has less sugar' },
  radish: { fdc: 168451, water: 94.6, rf: 'root' }, // Radishes, oriental, raw (mooli)
  mushroom: { fdc: 169251, water: 92.4, rf: 'veg' }, // Mushrooms, white, raw
  tinda: { fdc: 170487, water: 94.6, rf: 'veg', proxy: 'Squash, summer, all varieties, raw: USDA has no round gourd (tinda)' },
  makhana: { fdc: 170149, water: 14.2, rf: 'none' }, // Seeds, lotus seeds, dried (fox nut, phool makhana)
  cream: { fdc: 170859, water: 57.7, rf: 'dairy' }, // Cream, fluid, heavy whipping (malai, fresh cream)
  vermicelli: { fdc: 168927, water: 9.9, rf: 'grain', proxy: 'Pasta, dry, unenriched: USDA has no wheat vermicelli (seviyan); both are dried durum or wheat dough' },
  white_bread: { fdc: 174924, water: 36.4, fill: 172818, rf: 'bread' }, // Bread, white, commercially prepared (bread pakora, sandwiches); fill: the same bread, low sodium, no salt (49/50 columns), for the amino acids 174924 lacks
  sattu: { fdc: 174288, water: 10.3, fill: 173756, rf: 'flour', proxy: 'Chickpea flour (besan): USDA has no sattu (roasted Bengal gram flour)' },
  soya_chunks: { fdc: 174275, water: 7.25, rf: 'legume', proxy: 'Soy flour, defatted: soya chunks (nuggets) are extruded defatted soy flour' },

  // Tier 3 (Punjabi, 2026-12-08).
  // Paneer: USDA never analysed it. Queso fresco is the closest fresh cheese on what matters most: 51.4 g water, 18.1 g
  // protein, 23.8 g fat and 299 kcal per 100 g, against paneer labels at 265–323 kcal, 18–22 g protein and 21–25 g fat
  // (Amul Malai Paneer, Open Food Facts 8901262180016: 314 kcal, 20 g protein, 25 g fat; Nanak, 0797677718207: 300 kcal,
  // 20 g protein, 23.3 g fat). Queso fresco is salted (751 mg sodium) and paneer isn't, so sodium is set from the Amul
  // label (22 mg; Nanak 17 mg). USDA has no amino acids for queso fresco, so paneer dishes show them as not measured.
  paneer: {
    fdc: 172223, // Cheese, fresh, queso fresco
    water: 51.4,
    rf: 'dairy',
    set: { sodium_mg: 22 },
    proxy: 'Cheese, fresh, queso fresco: USDA has no paneer; sodium from the Amul Malai Paneer label (unsalted paneer)',
  },
  chicken_breast: { fdc: 171077, water: 73.9, rf: 'poultry' }, // Chicken, broiler or fryers, breast, skinless, boneless, meat only, raw
  chicken_thigh: { fdc: 173627, water: 76.2, rf: 'poultry' }, // Chicken, broilers or fryers, dark meat, thigh, meat only, raw (boneless)
  fish_white: { fdc: 175176, water: 78.1, rf: 'fish', proxy: 'Fish, tilapia, raw: the lean white fish (basa, sole, singhara) Amritsari fish uses' },
  // Mustard greens, raw, lack manganese and the amino acids; the same greens frozen, unprepared (169258) fill only those.
  mustard_greens: {
    fdc: 169256, // Mustard greens, raw (sarson)
    water: 90.7,
    fill: 169258,
    fillCols: ['manganese_mg', 'histidine_g', 'isoleucine_g', 'leucine_g', 'lysine_g', 'met_cys_g', 'phe_tyr_g', 'threonine_g', 'tryptophan_g', 'valine_g'],
    rf: 'leafy',
  },
  rajma: { fdc: 175194, water: 66.9, cookedOf: 173744, rf: 'none' }, // Beans, kidney, red, mature seeds, cooked, boiled, without salt

  // Tier 4 (everything else, 2026-12-08): keys several group files share.
  coconut_milk: { fdc: 170172, water: 67.6, rf: 'none' }, // Nuts, coconut milk, raw (liquid expressed from grated meat and water); canned is thinner
  parboiled_rice: { fdc: 169758, water: 9.86, rf: 'grain' }, // Rice, white, long-grain, parboiled, unenriched, dry (idli rice, ukda chawal)
  fish_carp: { fdc: 171952, water: 76.3, rf: 'fish', proxy: 'Fish, carp, raw: rohu and katla are carps of the same family (Cyprinidae)' },
  fish_shad: { fdc: 173696, water: 68.2, rf: 'fish', proxy: 'Fish, shad, american, raw: hilsa (ilish) is a shad of the same subfamily' },
  fish_seer: { fdc: 173673, water: 71.7, rf: 'fish', proxy: 'Fish, mackerel, spanish, raw: surmai (seer fish, kingfish) is a Spanish mackerel of the same genus' },
  fish_pomfret: { fdc: 171951, water: 74.1, rf: 'fish', proxy: 'Fish, butterfish, raw: pomfret and butterfish are of the same family (Stromateidae)' },
  // Shrimp, mixed species, raw is soaked in sodium additives (566 mg); USDA's untreated raw shrimp (175179) has 119 mg
  // but few other columns, so its sodium is set here.
  prawns: { fdc: 174210, water: 83, rf: 'fish', set: { sodium_mg: 119 } }, // Crustaceans, shrimp, mixed species, raw (jhinga, chingri)
  soy_sauce: { fdc: 174277, water: 71.2, rf: 'none' }, // Soy sauce made from soy and wheat (shoyu)
  vinegar: { fdc: 172237, water: 94.8, rf: 'none' }, // Vinegar, distilled (sirka)
  noodles_wheat: { fdc: 168927, water: 9.9, rf: 'grain', proxy: 'Pasta, dry, unenriched: hakka noodles are dry wheat-flour noodles' },
  spring_onion: { fdc: 170005, water: 89.8, rf: 'veg' }, // Onions, spring or scallions (includes tops and bulb), raw

  // Oil kneaded into a dough or stirred into a batter (rotli, thepla, puri, khaman). It stays in the dish's base: the
  // oil level changes only the cooking fat (vaghar, tawa or frying oil). Same oil and fill as groundnut_oil below.
  oil_in_dough: { fdc: 171410, water: 0, fill: 171411, fillCols: ['manganese_mg'], rf: 'none' }, // Oil, peanut, salad or cooking
  // Ghee rubbed into a dough as moin (bhakhri, ghughra, mohanthal's besan), part of the base like oil_in_dough.
  ghee_in_dough: { fdc: 171314, water: 0.5, fill: 173412, rf: 'none' },
  // A dish's second cooking fat, when it has two (ragda's vaghar beside the pattice's frying oil): the larger fat is
  // the oil level and this smaller one stays in the base, with a note in the spec.
  oil_in_base: { fdc: 171410, water: 0, fill: 171411, fillCols: ['manganese_mg'], rf: 'none' },
  // Tier 2's default oil is sunflower (RECIPE-SPEC), so its doughs and stuffings take the same parts in sunflower oil.
  oil_in_dough_sunflower: { fdc: 171025, water: 0, rf: 'none' }, // Oil, sunflower, linoleic (approx. 65%), as FATS.sunflower_oil
  oil_in_base_sunflower: { fdc: 171025, water: 0, rf: 'none' },

  // Sub-recipes
  // Plain besan sev: fried to 42% fat, the mean of two USDA branded labels for plain bhujia, the same besan
  // noodle (FDC 484246 Haldiram's 40 g, 904996 Haldiram's 44 g per 100 g). Besan loses about 8% of its weight as
  // water in frying; salt 1.8 g per 100 g matches the labels' sodium (571 and 780 mg).
  sev: {
    per100g: [
      ['besan', 65.9],
      ['groundnut_oil', 37.6],
      ['salt', 1.8],
    ],
    rf: 'none',
    note: 'Sub-recipe: besan fried to 42% fat (USDA branded labels for plain bhujia, FDC 484246 and 904996)',
  },
};

// Cooking fats. Each dish keeps its fat as a separate part, so these are never mixed into the base.
export const FATS = {
  // Oil, peanut, salad or cooking; fill Oil, soybean, salad or cooking, for manganese only (0 in both refined oils).
  // Peanut oil's trans fat stays "not measured": soybean oil's 0.53 g is its own, not peanut oil's.
  groundnut_oil: { fdc: 171410, water: 0, fill: 171411, fillCols: ['manganese_mg'], label: 'Groundnut oil' },
  ghee: { fdc: 171314, water: 0.5, fill: 173412, label: 'Ghee' }, // Butter, Clarified butter (ghee); fill Butter oil, anhydrous
  mustard_oil: { fdc: 172337, water: 0, fill: 171410, label: 'Mustard oil' }, // Oil, mustard; fill peanut oil
  sunflower_oil: { fdc: 171025, water: 0, label: 'Sunflower oil' }, // Oil, sunflower, linoleic, (approx. 65%)
  sesame_oil: { fdc: 171016, water: 0, label: 'Sesame oil' }, // Oil, sesame, salad or cooking (tal nu tel)
  butter: { fdc: 173410, water: 16.2, label: 'Butter' }, // Butter, salted: on the tawa for dabeli and pav
  coconut_oil: { fdc: 171412, water: 0, label: 'Coconut oil' }, // Oil, coconut (Kerala and Konkan cooking)
};
