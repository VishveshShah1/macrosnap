// USDA rows used only by the fourth pass (2026-12-26). `water` is the row's own water per 100 g; `rf` is the retention
// group for cooking losses ('none' for foods eaten raw or already cooked in the row). Where USDA has no row for an
// Indian food the nearest one is used and the comment says so.
export const NEW_INGREDIENTS = {
  sorghum_grain: { fdc: 169716, water: 12.4, rf: 'grain' }, // Sorghum grain (ponk, hurda: tender jowar, with its own water added back)
  lima_beans_boiled: { fdc: 174253, water: 69.8, cookedOf: 174252, rf: 'none' }, // Lima beans, large, boiled (Rangoon vaal)
  pork_shoulder: { fdc: 167849, water: 69.2, rf: 'meat' }, // Pork, fresh, shoulder (Boston butt), lean and fat, raw
  pork_liver: { fdc: 167862, water: 71.1, rf: 'meat' }, // Pork, liver, raw (sorpotel)
  beef: { fdc: 171206, water: 73, rf: 'meat' }, // Beef, chuck for stew, lean and fat, raw
  lamb_brain: { fdc: 172525, water: 79.2, rf: 'meat' }, // Lamb, brain, raw (bheja)
  lamb_rib: { fdc: 174414, water: 60.5, rf: 'meat' }, // Lamb, rib chop, lean and fat, raw (tabak maaz, chops)
  anchovy: { fdc: 174182, water: 73.4, rf: 'fish' }, // Fish, anchovy, european, raw (nethili)
  tofu: { fdc: 172475, water: 69.8, rf: 'none' }, // Tofu, raw, firm, prepared with calcium sulfate
  cassava: { fdc: 169985, water: 59.7, rf: 'root' }, // Cassava, raw (kappa, tapioca root)
  soybeans_raw: { fdc: 174270, water: 8.5, rf: 'legume' }, // Soybeans, mature seeds, raw (bhatt, black soybean; akhuni)
  amla: { fdc: 173030, water: 87.9, rf: 'none' }, // Gooseberries, raw: the nearest row to amla, which has far more vitamin C
  gongura: { fdc: 170076, water: 93, rf: 'leafy' }, // Dock, raw: a sorrel, the nearest row to gongura leaves
  bamboo_shoots: { fdc: 169210, water: 91, rf: 'veg' }, // Bamboo shoots, raw
  lotus_root: { fdc: 169250, water: 79.1, rf: 'root' }, // Lotus root, raw (nadru, kamal kakdi)
  rice_noodles: { fdc: 169742, water: 11.9, rf: 'grain' }, // Rice noodles, dry
  wonton_wrappers: { fdc: 172802, water: 28.7, rf: 'flour' }, // Wonton wrappers (includes egg roll wrappers)
  marie_biscuit: { fdc: 171867, water: 4.6, rf: 'none' }, // Cookies, Marie biscuit
  cream_biscuit: { fdc: 172718, water: 2.1, rf: 'none' }, // Cookies, chocolate sandwich, with creme filling
  coconut_cream: { fdc: 170580, water: 53.9, rf: 'none' }, // Nuts, coconut cream, raw (first thick milk)
  collards: { fdc: 170406, water: 89.6, rf: 'leafy' }, // Collards, raw (haak)
  amaranth_leaves: { fdc: 168385, water: 91.7, rf: 'leafy' }, // Amaranth leaves, raw (chaulai, thotakura)
  phyllo: { fdc: 172791, water: 32.6, rf: 'none' }, // Phyllo dough
  pita: { fdc: 174915, water: 32.1, rf: 'none' }, // Bread, pita, white, enriched (shawarma)
  guava: { fdc: 173044, water: 80.8, rf: 'none' }, // Guavas, common, raw
  jamun: { fdc: 168150, water: 83.1, rf: 'none' }, // Java-plum (jambolan), raw
  litchi: { fdc: 169086, water: 81.8, rf: 'none' }, // Litchis, raw
  ber: { fdc: 168151, water: 77.9, rf: 'none' }, // Jujube, raw
  starfruit: { fdc: 171715, water: 91.4, rf: 'none' }, // Carambola (starfruit), raw
  orange: { fdc: 169097, water: 86.8, rf: 'none' }, // Oranges, raw, all commercial varieties
  orange_juice: { fdc: 169098, water: 88.3, rf: 'none' }, // Orange juice, raw
  pomegranate_juice: { fdc: 167787, water: 86, rf: 'none' }, // Pomegranate juice, bottled
  hard_candy: { fdc: 167990, water: 1.3, rf: 'none' }, // Candies, hard
  potato_chips: { fdc: 169677, water: 1.9, rf: 'none' }, // Snacks, potato chips, plain, salted
  malt_drink_powder: { fdc: 173220, water: 2, rf: 'none' }, // Malted drink mix, natural, powder, dairy based
  malt_drink_chocolate: { fdc: 174866, water: 1.3, rf: 'none' }, // Malted drink mix, chocolate, powder
  bathua: { fdc: 169244, water: 84.3, rf: 'leafy' }, // Lambsquarters, raw (bathua, chenopodium)
  trotter: { fdc: 167859, water: 64.2, rf: 'meat' }, // Pork, feet, raw: USDA has no goat trotter; the nearest skin-and-tendon row
  candied_fruit: { fdc: 167781, water: 16.7, rf: 'none' }, // Candied fruit (glazed cherries, tutti frutti)
  broccoli: { fdc: 170379, water: 89.3, rf: 'veg' }, // Broccoli, raw
  lemon_whole: { fdc: 167746, water: 89, rf: 'none' }, // Lemons, raw, without peel (pickle; the peel has no USDA row)
  banana_blossom: { fdc: 169205, water: 84.9, rf: 'veg', proxy: 'Artichokes, raw: USDA has no banana blossom (mocha, vazhaipoo); both are fibrous flower buds' },
  milk_chocolate: { fdc: 167587, water: 1.5, rf: 'none' }, // Candies, milk chocolate (535 kcal, 29.7 g fat; Dairy Milk’s label says 537 and 30.4)
  popcorn: { fdc: 167959, water: 3.3, rf: 'none' }, // Snacks, popcorn, air-popped
  strawberry: { fdc: 2346409, water: 90.8, rf: 'none' }, // Strawberries, raw
  plum: { fdc: 169949, water: 87.2, rf: 'none' }, // Plums, raw (aloo bukhara)
  pear: { fdc: 169118, water: 84, rf: 'none' }, // Pears, raw (nashpati)
  peach: { fdc: 169928, water: 88.9, rf: 'none' }, // Peaches, yellow, raw (aadu)
  kiwi: { fdc: 327046, water: 83.2, rf: 'none' }, // Kiwifruit, green, raw
  coffee_brewed: { fdc: 171890, water: 99.4, rf: 'none' }, // Coffee, brewed
  fig_fresh: { fdc: 173021, water: 79.1, rf: 'none' }, // Figs, raw (anjeer)
  egg_boiled: { fdc: 173424, water: 74.6, rf: 'none' }, // Egg, whole, cooked, hard-boiled
  corn_boiled: { fdc: 169999, water: 73.4, rf: 'none' }, // Corn, sweet, yellow, cooked, boiled, drained, without salt
  fries: { fdc: 170698, water: 38.6, rf: 'none' }, // Fast foods, potato, french fried in vegetable oil
  oats_dry: { fdc: 173904, water: 10.8, rf: 'grain' }, // Cereals, oats, regular and quick, not fortified, dry
  wheat_bread: { fdc: 172688, water: 38.7, rf: 'none' }, // Bread, whole-wheat, commercially prepared
  lamb_liver: { fdc: 172531, water: 71.4, rf: 'meat' }, // Lamb, variety meats and by-products, liver, raw (goat kaleji)
  chicken_liver: { fdc: 171060, water: 76.5, rf: 'poultry' }, // Chicken, liver, all classes, raw
  beef_mince: { fdc: 174036, water: 61.9, rf: 'meat' }, // Beef, ground, 80% lean meat / 20% fat, raw
  egg_white: { fdc: 172183, water: 87.6, rf: 'egg' }, // Egg, white, raw, fresh
  brown_rice_cooked: { fdc: 169704, water: 70.3, rf: 'none' }, // Rice, brown, long-grain, cooked
  squid: { fdc: 174223, water: 78.6, rf: 'fish' }, // Mollusks, squid, mixed species, raw
  clam: { fdc: 174214, water: 78.9, rf: 'fish' }, // Mollusks, clam, mixed species, raw
  duck: { fdc: 172410, water: 73.8, rf: 'poultry' }, // Duck, domesticated, meat only, raw (curries use it skinned)
  quinoa: { fdc: 168874, water: 13.3, rf: 'grain' }, // Quinoa, uncooked
  barley: { fdc: 170284, water: 10.1, rf: 'grain' }, // Barley, pearled, raw
  avocado: { fdc: 171705, water: 73.2, rf: 'none' }, // Avocados, raw, all commercial varieties
  peanut_butter: { fdc: 174266, water: 1.2, rf: 'none' }, // Peanut butter, smooth style, with salt
  tuna_canned: { fdc: 173709, water: 78.1, rf: 'none' }, // Fish, tuna, light, canned in water, drained solids
  granola: { fdc: 171646, water: 5.8, rf: 'none' }, // Cereals ready-to-eat, granola, homemade
  chorizo: { fdc: 173859, water: 53.6, rf: 'meat', proxy: 'Pork chorizo: USDA has no Goan sausage; both are fatty pork cured with vinegar and chilli' },
  dried_cranberries: { fdc: 171723, water: 15.8, rf: 'none' }, // Cranberries, dried, sweetened (Irani berry pulao uses barberries, which USDA does not have)
  chicken_breast_cooked: { fdc: 171477, water: 65.3, rf: 'none' }, // Chicken, broilers or fryers, breast, meat only, cooked, roasted
  grape_juice: { fdc: 173041, water: 84.5, rf: 'none' }, // Grape juice, unsweetened
  apple_juice: { fdc: 173933, water: 88.2, rf: 'none' }, // Apple juice, unsweetened
  whey_protein: { fdc: 173180, water: 5.2, rf: 'none' }, // Beverages, protein powder, whey based
  coconut_oil_in_base: { fdc: 171412, water: 0, rf: 'none' }, // Oil, coconut (mixed in, not a pan's fat)
  carrot_juice: { fdc: 170491, water: 88.9, rf: 'none' }, // Carrot juice, canned
  pineapple_juice: { fdc: 169947, water: 86.4, rf: 'none' }, // Pineapple juice, canned or bottled, unsweetened
  tamarind_nectar: { fdc: 167786, water: 85.1, rf: 'none' }, // Tamarind nectar, canned (imli sharbat)
  dried_apricots: { fdc: 173941, water: 30.9, rf: 'none' }, // Apricots, dried, sulfured, uncooked
  cream_cheese: { fdc: 173418, water: 52.6, rf: 'dairy' }, // Cheese, cream
  digestive_biscuit: { fdc: 174957, water: 3, rf: 'none', proxy: 'Graham crackers: USDA has no digestive biscuits; those have about twice the fat' }, // Cookies, graham crackers, plain or honey
  blackberries: { fdc: 173946, water: 88.2, rf: 'none', proxy: 'Blackberries: USDA has no phalsa' }, // Blackberries, raw
};
