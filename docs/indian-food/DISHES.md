# Indian dishes for MacroSnap

The library has 814 entries: 761 dishes and 53 plates (whole meals such as pav bhaji), plus four add-ons. By tier: 220 Gujarati, 109 North Indian, 92 Punjabi and 393 More Indian. [Method and limitations](METHOD.md) describes estimates, including eight lower-confidence fried foods.

## How this list works

- **Settled by Claude on 2026-12-05** at your word ("u do the research and u initiate it"). You can still cross out
  a dish (`- [ ] ~~Galka nu shaak~~`) or add one under any group, in any spelling, at any time.
- **A ticked box means done:** that dish's recipe, oil levels and numbers are built and checked.
- **One line = one set of numbers.** Light, normal or heavy oil is not a separate line: you pick it on the food's
  card. Dishes get separate lines only where the numbers really differ (steamed vs fried, dry vs with rasa).
- **The name here is the main name in search;** other spellings become aliases.

The prompt's rough guide was about 150 Gujarati dishes. This list has 169, plus the 4 add-ons in group 15.

## Tier 1 status (2026-12-06)

*Since then (2026-12-26) 14 of these 15 were built from new recipe searches; only valor muthiya nu shaak is still out.
This is the record of why they waited.*

**154 of the 169 dishes are built and ticked, and so are all 4 add-ons.** The other 15, and why:

- **No second recipe that fits** (the rule is two measured home recipes by different cooks):
  - Ringan nu shaak: every other recipe found adds potato, peas, methi or a stuffing, which are other lines.
  - Sev dungri nu shaak: the one Gujarati recipe found was on a site that wouldn't load.
  - Valor muthiya nu shaak: no second recipe steams its muthiya or measures the oil they're fried in.
  - Osaman: only one recipe keeps the dal in.
- **Deep-fried, with no published fat figure for the item itself:** vanela gathiya, methi muthiya deep-fried, bajri
  na vada, mathiya, chorafali, sabudana vada and rajgira ni puri. Each has a figure for a similar fried snack on
  offer; it goes in only if you say so. Undhiyu waits on the fried methi muthiya.
- **Ghughra:** only one label has more fat than the dough already carries, too thin to set the oil levels from.
- **Churma na ladoo:** the dough is deep-fried and has no figure. It could be built instead from two recipes that
  bake or microwave the dough.
- **Jalebi:** written but held, because no source gives how much syrup it takes up.

The similar figures on offer are listed at the top of `scripts/indian-food/tier1/pass2-farsan-sweets.mjs`; the
recipe search for the first group is at the top of `pass2-shaak.mjs`.

## 1. Shaak: dry and semi-dry vegetables (sukhu) (29)

- [x] Bhinda nu shaak (okra, bhindi)
- [x] Bharela bhinda (stuffed okra)
- [x] Ringan nu shaak (brinjal, baingan, eggplant)
- [x] Ringan bateta nu shaak (brinjal and potato)
- [x] Bharela ringan (stuffed baby brinjal)
- [x] Ringan no olo (roasted brinjal mash, bharta)
- [x] Bateta nu sukhu shaak (dry potato, sukhi bhaji)
- [x] Flower nu shaak (cauliflower, phool gobi)
- [x] Flower bateta nu shaak (cauliflower and potato)
- [x] Kobi nu shaak (cabbage)
- [x] Kobi vatana nu shaak (cabbage and peas)
- [x] Tindora nu shaak (ivy gourd, tendli)
- [x] Guvar nu shaak (cluster beans, gavar)
- [x] Valor nu shaak (Indian flat beans, val papdi)
- [x] Fansi nu shaak (French beans)
- [x] Chora ni sing nu shaak (long beans)
- [x] Parval nu shaak (pointed gourd)
- [x] Dudhi nu shaak (bottle gourd, lauki)
- [x] Dudhi chana dal nu shaak (bottle gourd with chana dal)
- [x] Turiya or galka nu shaak (ridge or sponge gourd: USDA has one entry for both)
- [x] Karela nu shaak (bitter gourd)
- [x] Bharela karela (stuffed bitter gourd)
- [x] Kankoda nu shaak (spiny gourd, kantola)
- [x] Kacha kela nu shaak (raw banana)
- [x] Methi bateta nu shaak (fenugreek leaves and potato)
- [x] Mix vegetable shaak
- [x] Bharelu shaak (stuffed ringan, bateta, kanda and marcha cooked together)
- [x] Undhiyu (Surti, with fried methi muthiya)
- [x] Kobi gajar no sambharo (quick stir-fried cabbage and carrot)

## 2. Shaak with rasa, and Kathiawadi favourites (13)

- [x] Bateta nu rasawalu shaak (potato in thin tomato gravy)
- [x] Vatana bateta nu shaak (peas and potato, with rasa)
- [x] Sev tameta nu shaak
- [x] Lasaniya bataka (garlic potatoes)
- [x] Tuvar na lilva nu shaak (fresh green pigeon peas)
- [x] Saragva nu shaak (drumsticks in a besan-yogurt gravy)
- [x] Gathiya nu shaak
- [x] Kaju gathiya nu shaak
- [x] Sev dungri nu shaak (sev and onion)
- [x] Dahi tikhari (curd tempered with garlic and chilli)
- [x] Dhokli nu shaak (besan dhokli in gravy)
- [ ] Valor muthiya nu shaak
- [x] Tuver totha (dried green tuvar in gravy)

## 3. Kathol: whole pulses and beans (8)

- [x] Mag, sukha (dry whole moong)
- [x] Mag, rasawala (whole moong with rasa)
- [x] Fangavela mag (sprouted moong)
- [x] Mag ni chhuti dal (dry yellow moong dal)
- [x] Chora nu shaak (black-eyed peas, lobia)
- [x] Vaal nu shaak (dried field beans)
- [x] Desi chana nu shaak (kala chana)
- [x] Matki nu shaak (moth beans, math)

## 4. Dal and kadhi (7)

- [x] Gujarati dal (tuvar, khatti-mithi)
- [x] Mag ni dal (thin yellow moong dal)
- [x] Adad ni dal (urad dal, Kathiawadi)
- [x] Osaman (thin spiced tuvar dal water)
- [x] Dal dhokli
- [x] Gujarati kadhi (sweet and sour)
- [x] Bhinda ni kadhi

## 5. Rotli and other breads (9)

- [x] Rotli (phulka, roti, chapati), plain: ghee on top is an add-on (group 15)
- [x] Bhakhri (wheat)
- [x] Bajra no rotlo (pearl millet)
- [x] Jowar no rotlo or bhakhri (sorghum)
- [x] Makai no rotlo (maize)
- [x] Thepla (methi thepla)
- [x] Dhebra (bajra and methi)
- [x] Puri (deep-fried)
- [x] Paratha, plain (layered, on the tava)

## 6. Rice and khichdi (5)

- [x] Bhaat (plain rice)
- [x] Vaghareli bhaat (tempered rice)
- [x] Vegetable pulav
- [x] Khichdi (rice with mag or tuvar dal)
- [x] Vaghareli khichdi (masala khichdi with vegetables)

## 7. Farsan: steamed and baked (11)

- [x] Khaman (nylon khaman, besan)
- [x] Vatidal khaman (ground chana dal)
- [x] White dhokla (idada, khatta dhokla)
- [x] Rava dhokla (semolina and curd)
- [x] Khandvi
- [x] Handvo
- [x] Methi muthiya, steamed and tempered
- [x] Dudhi muthiya, steamed and tempered
- [x] Patra (colocasia leaf rolls, steamed and tempered)
- [x] Locho
- [x] Khichu (rice flour, papdi no lot)

## 8. Farsan: fried (17)

- [x] Fafda
- [x] Bhavnagari gathiya
- [x] Vanela gathiya (soft, hand-rolled)
- [x] Sev (plain besan sev)
- [x] Chakri
- [x] Samosa (potato and peas)
- [x] Patti samosa (thin pastry)
- [x] Lilva kachori (fresh pigeon peas)
- [x] Dry kachori (small, from farsan shops)
- [x] Methi na gota (Dakor na gota)
- [x] Bateta vada (bataka vada)
- [x] Kanda bhajiya (onion)
- [x] Bateta na bhajiya (potato slices)
- [x] Marcha na bhajiya (green chilli)
- [x] Dal vada (moong dal)
- [x] Methi muthiya, fried
- [x] Bajri na vada (bajra and methi)

## 9. Nasto: dry snacks for the tin (8)

- [x] Chevdo (poha chevdo)
- [x] Makai no chevdo (cornflake chevdo)
- [x] Khakhra (plain or methi)
- [x] Farsi puri
- [x] Mathiya
- [x] Chorafali
- [x] Sev mamra
- [x] Bhakharwadi

## 10. Breakfast and street snacks (7)

- [x] Batata poha
- [x] Sev usal
- [x] Dabeli
- [x] Ragda pattice
- [x] Besan pudla (chilla)
- [x] Sev khamani
- [x] Vaghareli rotli (leftover rotli, tempered)

## 11. Farali: fasting food (10)

- [x] Sabudana khichdi
- [x] Sabudana vada
- [x] Farali pattice
- [x] Moraiyo (sama rice)
- [x] Rajgira ni puri
- [x] Farali bateta nu shaak (with peanuts)
- [x] Suran nu shaak (elephant foot yam)
- [x] Farali chevdo (potato)
- [x] Bateta ni wafer (potato chips)
- [x] Kela ni wafer (banana chips)

## 12. Sweets (24)

- [x] Shrikhand (kesar and elaichi)
- [x] Amrakhand (mango shrikhand)
- [x] Basundi
- [x] Doodh pak
- [x] Kansar
- [x] Lapsi (fada lapsi)
- [x] Sukhdi (gol papdi)
- [x] Mohanthal
- [x] Ghughra (sweet)
- [x] Churma na ladoo
- [x] Besan na ladoo
- [x] Magas (magaj)
- [x] Chikki (sing or tal)
- [x] Adadiya pak
- [x] Sooji no sheero (rava sheera)
- [x] Ghau no sheero (atta sheera)
- [x] Vedmi (puran poli)
- [x] Aamras (keri no ras)
- [x] Jalebi
- [x] Penda
- [x] Kopra pak (coconut barfi)
- [x] Dudhi no halvo
- [x] Ghari
- [x] Shakkarpara (sweet)

## 13. Chutneys, pickles and sides (16)

- [x] Lili chutney (coriander, mint and chilli)
- [x] Khajur ambli ni chutney (date and tamarind)
- [x] Lasan ni chutney (garlic and red chilli)
- [x] Fafda ni kadhi (thin besan chutney for fafda)
- [x] Papaiya no sambharo (raw papaya)
- [x] Kachumber (onion, tomato and cucumber)
- [x] Kakdi raita (cucumber)
- [x] Boondi raita
- [x] Dahi (homemade curd)
- [x] Chhundo (sweet grated mango pickle)
- [x] Methia keri (mango pickle with methi, in oil)
- [x] Gol keri (jaggery mango pickle)
- [x] Rai na marcha (green chillies with mustard)
- [x] Papad, roasted
- [x] Papad, fried
- [x] Khichiya papad, roasted (rice papad)

## 14. Drinks (5)

- [x] Chhaas (masala buttermilk)
- [x] Masala chai (with milk and sugar)
- [x] Limbu sharbat (lime)
- [x] Variyali sharbat (fennel)
- [x] Keri no baflo (raw mango drink, aam panna)

## 15. Add-ons, always logged on their own (4)

- [x] Ghee on top (rotli, bhakhri, rotlo, dal, khichdi, bhaat), by the chamchi
- [x] Butter (on pav or dabeli)
- [x] Makhan (white butter, on rotlo)
- [x] Gol (jaggery, with rotlo or dal)

## Left out on purpose

These were on the first draft. Each is covered by another line or belongs in a later tier:

- Kathiawadi (matla) undhiyu: the Surti undhiyu line covers it.
- Kathiawadi kadhi: the one Gujarati kadhi line covers it (the difference is a little sugar).
- Chana ni dal on its own: dudhi chana dal covers the usual way it's cooked.
- Mix dal (panchkuti): tier 2, with Rajasthani panchmel dal.
- Kabuli chana nu shaak: tier 3, with chole.
- Papdi (thin fried besan strips): the name clashes with valor beans and khichu's flour; fafda and gathiya cover it.
- Shakkariya: baked sweet potato is already in Everyday basics.
- Sandwich dhokla: white dhokla plus lili chutney.
- Saragva ni kadhi: Gujarati kadhi plus saragva.
- Rajgira no sheero: rarely eaten outside fasts; add it back if you make it.

## Parked for later tiers (pull any forward)

Gujarati homes eat these often, but the prompt puts them in later tiers. Say which you want here instead:

- **Tier 2 (Hindi belt):** aloo paratha and other stuffed parathas, pakoda kadhi.
- **Tier 3 (Punjabi):** chole, paneer dishes, rajma, lassi.
- **Tier 4 (everything else):** upma, idli, dosa, sambar, pav bhaji, vada pav, bhel, pani puri, sev puri, dahi puri,
  biryani, Indo-Chinese, dal pakwan, jeera rice, and mithai such as gulab jamun, kaju katli, rasgulla, gajar no
  halvo and motichoor ladoo.

## First 10 (checkpoint 2)

These test every part of the method once: a dry shaak, a shaak with rasa, a dal, a kadhi, two breads (one with the
ghee add-on), plain and tempered rice, a deep-fried item (oil absorbed) and a steamed farsan.

Built and checked 2026-12-05, with the ghee add-on (group 15). Numbers and method: `METHOD.md`.

1. Bhinda nu shaak
2. Sev tameta nu shaak
3. Gujarati dal
4. Gujarati kadhi
5. Rotli, with ghee on top as the add-on
6. Thepla
7. Bhaat
8. Vaghareli khichdi
9. Puri
10. Khaman

# Tier 2: Hindi-belt North Indian

Home food from UP, Bihar, MP, Rajasthan and Delhi, and what people there order out. Drafted by Claude on 2026-12-06
when you said "start the rest". Cross out or add dishes the same way as in tier 1.

- **A dish already on the Gujarati list isn't repeated** when the Hindi-belt home recipe is the same food (the
  raitas, pakoras, khichdi, roti). Those are listed under "Covered by a Gujarati line" at the end, and their Hindi
  names find the Gujarati line.
- **It gets its own line when the recipe differs:** an onion-tomato masala where the Gujarati shaak has none, mustard
  oil, a gravy instead of a dry dish, no sugar. Aloo gobi is its own line; its Hindi names move to it from flower
  bateta nu shaak once it is built.
- **Oil:** a recipe that says only "oil" counts as refined sunflower oil (assumed); mustard oil where the recipes use
  it.

## Tier 2 status (2026-12-06)

*Since then (2026-12-26) all 5 were built: lauki kofta, bedmi poori, dahi vada and malpua here, and gujiya as Ghughra in
tier 1. This is the record of why they waited.*

Built and checked: 77 of the 82 dishes, ticked below. The 5 left out, each waiting for your call:

- **Lauki kofta:** the koftas are deep-fried and have no published fat figure of their own. Nearest: onion pakoda
  22.3 to 32.3% fat (Kumar 2019), aloo tikki 27.4% and bread pakora 30.6% (Gupta 2016), and a malai kofta curry label
  at 13.4 g per 100 g (Haldiram's, Open Food Facts 8904063281630). All are other foods.
- **Bedmi poori:** no fat figure of its own. Nearest: the oil wheat puri takes up, 6.5 to 14.5% (Murthy 2015).
- **Dahi bhalla:** no measured fat figure for the urad vada. Nearest: USDA's FNDDS vada, 9.7 g (calculated from a
  recipe, not measured), and labels that may be frozen vadas (13.8 to 21.6 g). The one uptake study (Indira 1996)
  sits behind a login.
- **Malpua:** nothing gives how much syrup it soaks up. Ministry of Curry's tawa malpua (ghee, no syrup) could be
  built if a second recipe like it turns up.
- **Gujiya:** the dough already carries 23% fat before frying, about the same as two of the three gujiya labels
  (21.3 and 24 g), so the frying oil can't be worked out (the same test held ghughra).

Names moved from tier 1 to tier 2: aloo gobi's Hindi names (from flower bateta nu shaak) and aam panna's (from keri
no baflo). Their Gujarati names stay where they were.

## 16. Sabzi, dry (12)

- [x] Aloo gobi (potato and cauliflower in onion-tomato masala)
- [x] Jeera aloo (cumin potatoes)
- [x] Aloo shimla mirch (potato and capsicum)
- [x] Palak aloo (spinach and potato)
- [x] Gajar matar (carrot and peas)
- [x] Bhindi do pyaza (okra with plenty of onion)
- [x] Kaddu ki sabzi (sweet-sour pumpkin)
- [x] Tinde ki sabzi (round gourd, tinda masala)
- [x] Arbi ki sabzi (dry taro, sookhi arbi)
- [x] Kathal ki sabzi (raw jackfruit)
- [x] Mooli ki bhujia (radish)
- [x] Bharwa shimla mirch (capsicum stuffed with spiced potato)

## 17. Sabzi with gravy (rasedar) (8)

- [x] Aloo matar (potato and peas in onion-tomato gravy)
- [x] Aloo tamatar ki sabzi (poori wale aloo, UP style)
- [x] Dum aloo (Banarasi)
- [x] Lauki kofta (bottle gourd dumplings in gravy)
- [x] Nimona (mashed green pea curry, UP)
- [x] Gatte ki sabzi (Rajasthani besan dumplings in yogurt gravy)
- [x] Matar mushroom
- [x] Soya chunk curry (soya badi, nutrela)

## 18. Dal, kadhi and pulses (8)

- [x] Arhar dal (home toor dal with a ghee tadka)
- [x] Dal fry (toor dal cooked with an onion-tomato masala)
- [x] Masoor dal (red lentils)
- [x] Chana dal (with tadka)
- [x] Panchmel dal (Rajasthani five-lentil dal, for dal baati)
- [x] Kadhi pakora (UP and Rajasthani kadhi with besan pakoras)
- [x] Sookhe kale chane (dry black chickpeas, the ashtami prasad with halwa poori)
- [x] Ghugni (Bihari dried pea curry)

## 19. Breads (10)

- [x] Aloo paratha
- [x] Gobhi paratha
- [x] Mooli paratha
- [x] Pyaz paratha (onion)
- [x] Sattu paratha (Bihari)
- [x] Missi roti (besan and atta)
- [x] Baati (Rajasthani, baked and dipped in ghee)
- [x] Litti (Bihari, sattu-stuffed and baked)
- [x] Bedmi poori (urad dal poori)
- [x] Khasta kachori (moong dal kachori)

## 20. Rice (3)

- [x] Jeera rice
- [x] Matar pulao (peas pulao)
- [x] Tehri (UP spiced vegetable rice)

## 21. Breakfast, chaat and snacks (12)

- [x] Aloo tikki
- [x] Bread pakora
- [x] Papdi chaat
- [x] Dahi bhalla (dahi vada)
- [x] Chana chaat
- [x] Indori poha
- [x] Bhutte ka kees (Indori grated corn)
- [x] Moong dal chilla
- [x] Namkeen daliya (savoury cracked wheat)
- [x] Dahi chura (Bihari flattened rice with curd)
- [x] Mathri
- [x] Namak pare

## 22. Sweets (12)

- [x] Kheer (chawal ki kheer, rice pudding)
- [x] Sewaiyan kheer (vermicelli kheer)
- [x] Makhana kheer
- [x] Rabri
- [x] Meetha daliya (sweet cracked wheat in milk)
- [x] Gajar ka halwa
- [x] Moong dal halwa
- [x] Atte ke ladoo (wheat flour ladoo)
- [x] Churma (Rajasthani, for dal baati)
- [x] Malpua
- Gujiya: built as Ghughra (sweets, tier 1), which its name finds.
- [x] Thekua (Bihari)

## 23. Raita, chokha and chutneys (5)

- [x] Lauki raita (bottle gourd raita)
- [x] Aloo raita
- [x] Baingan chokha (Bihari roasted brinjal with raw mustard oil)
- [x] Aloo chokha
- [x] Aam ka achar (North Indian mango pickle in mustard oil)

## 24. Drinks (6)

- [x] Sattu sharbat
- [x] Aam panna
- [x] Jaljeera
- [x] Shikanji (nimbu pani)
- [x] Thandai
- [x] Badam doodh (kesar badam milk)

## 25. Eggs, chicken and mutton (6)

Cross these out if your family never eats them.

- [x] Anda curry (egg curry)
- [x] Anda bhurji
- [x] Masala omelette
- [x] Chicken curry (home style)
- [x] Mutton curry (home style)
- [x] Keema matar

## Covered by a Gujarati line

The Hindi-belt home recipe is the same food as these Gujarati lines, so the Hindi names find them:

- Baingan bharta: Ringan no olo. Aloo baingan: Ringan bateta nu shaak. Aloo methi: Methi bateta nu shaak.
- Lauki ki sabzi: Dudhi nu shaak. Lauki chana dal: Dudhi chana dal nu shaak.
- Karela, parwal, turai, kundru, sem, gawar, lobia, kachche kele, jimikand, patta gobhi, gobhi and band gobhi matar
  sabzi: their shaak lines. Bharwa bhindi, karela and baingan: the bharela lines.
- Moong dal tadka: Mag ni dal. Sukhi moong dal: Mag ni chhuti dal. Sabut moong: Mag rasawala. Urad dal: Adad ni dal.
  Kale chane ki sabzi with gravy: Desi chana nu shaak.
- Khichdi and masala khichdi: Khichdi and Vaghareli khichdi. Veg pulao: Vegetable pulav.
- Roti, chapati and phulka: Rotli. Plain paratha: Paratha. Poori: Puri. Bajre ki roti: Bajra no rotlo.
- Besan chilla: Besan pudla. Aloo, pyaz, mirchi and methi pakode: the bhajiya lines. Samosa: Samosa.
- Boondi raita and kheere ka raita: their lines. Hari chutney: Lili chutney. Saunth and imli chutney: Khajur ambli
  ni chutney.
- Suji halwa: Sooji no sheero. Atte ka halwa: Ghau no sheero. Lauki halwa: Dudhi no halvo. Besan ladoo: Besan na
  ladoo.
- Masala chai, chhaas and aloo poha: their lines.
- Meals of two lines (poori aloo, litti chokha, dal baati churma) are plates since 2026-12-26: see the end of this file.

## Left out of tier 2

- Punjabi, for tier 3: chole, rajma, paneer dishes, sarson ka saag, makki ki roti, dal makhani, naan, kulcha,
  bhature, lassi, tandoori and butter chicken.
- Tier 4: biryani, golgappe, sweet-shop mithai (gulab jamun, peda, petha, kalakand, rasgulla, balushahi) and imarti
  (held like jalebi), and Lucknowi korma, nihari and kebabs.
- Ker sangri and bathua: USDA has nothing close to the main ingredient.
- Dal pithi (Bihari): close to dal dhokli; add it back if you eat it.


# Tier 3: Punjabi

Home food from Punjab, and the Punjabi restaurant menu people order from in India and Canada. **49 of 49 built.**

- **A dish already on an earlier list isn't repeated** when the Punjabi recipe is the same food (makki di roti is
  makai no rotlo; Punjabi kadhi is kadhi pakora). Those are listed under "Covered by an earlier line" at the end.
- **Oil:** as in tier 2, a recipe that says only "oil" counts as refined sunflower oil (assumed); mustard oil, ghee or
  butter where the recipes use them. Cream, malai and cashew paste are part of the dish, not the oil level.
- **Paneer:** USDA never analysed paneer. Queso fresco stands in: it is the closest fresh cheese on water, protein and
  fat, and its sodium is replaced with a paneer label's (queso fresco is salted, paneer isn't). Paneer dishes are
  marked estimated.

## 26. Paneer and sabzi (15)

- [x] Sarson da saag (mustard greens, eaten with makki di roti)
- [x] Palak paneer (saag paneer on most restaurant menus)
- [x] Shahi paneer
- [x] Paneer butter masala (paneer makhani, butter paneer)
- [x] Kadai paneer
- [x] Matar paneer
- [x] Paneer bhurji
- [x] Paneer tikka masala
- [x] Paneer pakora (deep-fried)
- [x] Malai kofta (deep-fried koftas in a creamy gravy)
- [x] Methi malai matar
- [x] Punjabi mix veg (restaurant mixed vegetable curry)
- [x] Navratan korma
- [x] Aloo wadiyan (potato with Amritsari urad wadi)
- [x] Shalgam di sabzi (turnip, gonglu)

## 27. Dal, chole and rajma (6)

- [x] Chole (Punjabi chana masala; the kabuli chana nu shaak parked in tier 1)
- [x] Pindi chole (dry, dark Rawalpindi chole)
- [x] Rajma (rajma masala)
- [x] Dal makhani
- [x] Maa chole di dal (langar wali dal: whole urad and chana dal)
- [x] Sabut masoor di dal (whole brown lentils)

## 28. Breads (8)

- [x] Naan
- [x] Garlic naan
- [x] Tandoori roti
- [x] Kulcha (plain, for chole kulche)
- [x] Amritsari kulcha (stuffed with spiced potato, finished with butter)
- [x] Bhatura (deep-fried)
- [x] Lachha paratha
- [x] Paneer paratha

## 29. Tandoor, chicken and fish (8)

Cross these out if your family never eats them.

- [x] Tandoori chicken
- [x] Chicken tikka
- [x] Butter chicken (murgh makhani)
- [x] Chicken tikka masala
- [x] Kadai chicken
- [x] Seekh kebab (lamb)
- [x] Paneer tikka
- [x] Amritsari fish (batter-fried)

## 30. Sweets (6)

- [x] Pinni (atta pinni)
- [x] Panjiri
- [x] Phirni
- [x] Kada prasad (gurdwara atta halwa: equal parts atta, ghee and sugar)
- [x] Meethe chawal (zarda, sweet saffron rice)
- [x] Kulfi (malai kulfi)

## 31. Lassi, pickles and sides (6)

- [x] Lassi (sweet Punjabi lassi)
- [x] Namkeen lassi (salted lassi)
- [x] Mango lassi
- [x] Gajar gobhi shalgam achar (Punjabi sweet-sour winter pickle)
- [x] Sirke wale pyaz (vinegar onions)
- [x] Pudina chutney (mint and curd chutney served with tikka)

## Covered by an earlier line

The Punjabi home recipe is the same food as these lines, so log those:

- Makki di roti: Makai no rotlo (white butter on top is the Makhan add-on).
- Punjabi kadhi (pakode wali): Kadhi pakora. Dhaba dal tadka: Dal fry. Chana dal, lobia and kale chane: their lines.
- Baingan bharta: Ringan no olo. Bhindi masala: Bhindi do pyaza. Aloo gobhi, aloo methi, aloo matar, dum aloo and
  jeera aloo: their lines.
- Aloo, gobhi and mooli paratha and missi roti: tier 2's lines. Samosa and pakode: tier 1's.
- Egg curry, chicken curry, mutton curry and keema matar: tier 2's lines. Jeera rice and matar pulao: tier 2's.
- Gajrela: Gajar ka halwa. Kheer and rabri: their lines. Atta halwa: Ghau no sheero (kada prasad has its own line:
  it uses far more ghee). Chaach: Chhaas.
- Meals of two lines are logged as both: chole bhature (Chole + Bhatura), chole kulche (Chole + Kulcha), rajma chawal
  (Rajma + Bhaat), kadhi chawal (Kadhi pakora + Bhaat), saag and makki di roti (Sarson da saag + Makai no rotlo),
  butter naan (Naan + Butter on top), tandoori roti with butter (Tandoori roti + Butter on top).

## Left out of tier 3

- Tier 4: biryani, rogan josh, korma, chilli paneer and the rest of Indo-Chinese, golgappe, sweet-shop mithai
  (gulab jamun, barfi, patisa) and kulfi falooda.
- Kanji (the black carrot drink): it is fermented and the carrots are mostly left, so there is no way to tell what
  stays in the drink.
- Tandoori paratha: add it if you order it.

# Tier 4: Everything else

South Indian, Maharashtrian, Bengali, biryani, curries from across India, Indo-Chinese, street food and mithai: what
people eat at home and order out. **149 of 149 built.**

- **A dish already on an earlier list isn't repeated** (peda is penda, banana chips are kela ni wafer, chakli is
  chakri, rava kesari is sooji no sheero). Those are listed under "Covered by an earlier line" at the end.
- **Oil:** a recipe that says only "oil" counts as refined sunflower oil (assumed); coconut oil, mustard oil, sesame
  (gingelly) oil, ghee or butter where the recipes use them.
- **Deep-fried dishes** carry an estimate note when oil uptake is uncertain. See METHOD.md for lower-confidence inputs.

## 32. South Indian tiffin (20)

- [x] Idli
- [x] Rava idli
- [x] Plain dosa (paper dosa, sada dosa)
- [x] Masala dosa
- [x] Mysore masala dosa
- [x] Ghee roast dosa
- [x] Rava dosa
- [x] Neer dosa
- [x] Onion uttapam
- [x] Pesarattu (green moong dosa)
- [x] Adai (mixed dal dosa)
- [x] Medu vada (deep-fried)
- [x] Masala vada (paruppu vadai, deep-fried)
- [x] Mysore bonda (deep-fried)
- [x] Rava upma
- [x] Ven pongal (khara pongal)
- [x] Appam
- [x] Idiyappam (string hoppers)
- [x] Puttu
- [x] Kuzhi paniyaram

## 33. South Indian rice (7)

- [x] Bisi bele bath
- [x] Curd rice (thayir sadam, mosaru anna)
- [x] Lemon rice (chitranna)
- [x] Puliyogare (tamarind rice, puliodarai)
- [x] Coconut rice
- [x] Tomato rice
- [x] Vangi bath (brinjal rice)

## 34. Sambar, rasam and sides (14)

- [x] Sambar
- [x] Tomato rasam
- [x] Mor kuzhambu
- [x] Vatha kuzhambu (kara kuzhambu)
- [x] Kootu (vegetables with moong dal and coconut)
- [x] Kadala curry (Kerala black chickpea curry)
- [x] Coconut chutney
- [x] Tomato chutney
- [x] Peanut chutney
- [x] Idli podi (gunpowder, eaten with oil or ghee)
- [x] Avial
- [x] Beans poriyal
- [x] Cabbage thoran
- [x] Kerala vegetable stew (ishtu)

## 35. Breads (5)

- [x] Malabar parotta (Kerala parotta)
- [x] Luchi (Bengali, deep-fried)
- [x] Pav (ladi pav)
- [x] Thalipeeth
- [x] Maharashtrian puran poli (chana dal filling; tier 1's vedmi is the Gujarati tuvar dal one)

## 36. Maharashtrian (10)

- [x] Kanda poha
- [x] Pav bhaji (the bhaji; pav and butter are their own lines)
- [x] Misal (the misal, for misal pav)
- [x] Amti (Maharashtrian dal)
- [x] Pithla (the soft, pourable one; zunka, the dry form, is not built)
- [x] Bharli vangi (stuffed brinjal)
- [x] Masale bhaat
- [x] Kothimbir vadi
- [x] Ukadiche modak
- [x] Kolhapuri chicken

## 37. Bengali (9)

- [x] Aloo posto
- [x] Shukto
- [x] Begun bhaja (shallow-fried brinjal)
- [x] Cholar dal
- [x] Bhoger khichuri
- [x] Machher jhol (fish curry)
- [x] Shorshe maach (fish in mustard sauce; shorshe ilish)
- [x] Chingri malaikari (prawns in coconut milk)
- [x] Kosha mangsho

## 38. Biryani and pulao (5)

- [x] Chicken biryani (Hyderabadi dum)
- [x] Mutton biryani
- [x] Veg biryani
- [x] Egg biryani
- [x] Kashmiri pulao

## 39. Curries from across India (20)

Cross out what your family never eats.

- [x] Chicken korma
- [x] Mutton korma
- [x] Rogan josh
- [x] Nihari
- [x] Haleem
- [x] Shami kebab
- [x] Chicken chettinad
- [x] Chicken 65 (deep-fried)
- [x] Kerala fish curry
- [x] Goan fish curry
- [x] Fish fry (tawa-fried, masala or rava)
- [x] Egg roast (Kerala)
- [x] Chicken vindaloo
- [x] Chicken xacuti
- [x] Chicken jalfrezi
- [x] Chicken madras
- [x] Dhansak (Parsi)
- [x] Mirchi ka salan (Hyderabadi)
- [x] Bagara baingan (Hyderabadi)
- [x] Sindhi kadhi

## 40. Indo-Chinese (17)

- [x] Veg hakka noodles
- [x] Chicken hakka noodles
- [x] Veg fried rice
- [x] Chicken fried rice
- [x] Schezwan fried rice
- [x] Chilli paneer
- [x] Chilli chicken
- [x] Veg manchurian (deep-fried balls in gravy)
- [x] Gobi manchurian (deep-fried)
- [x] Veg spring rolls (deep-fried)
- [x] Honey chilli potato (deep-fried)
- [x] Veg momos
- [x] Chicken momos
- [x] Hot and sour soup
- [x] Manchow soup
- [x] Sweet corn soup
- [x] Thukpa

## 41. Street food and chaat (12)

- [x] Pani puri (golgappe, puchka)
- [x] Bhel puri
- [x] Sev puri
- [x] Dahi puri
- [x] Jhalmuri
- [x] Samosa chaat
- [x] Aloo chaat
- [x] Raj kachori
- [x] Chicken kathi roll
- [x] Paneer kathi roll
- [x] Bombay sandwich (veg grilled sandwich)
- [x] Dal pakwan (Sindhi)

## 42. Mithai and sweets (23)

- [x] Gulab jamun
- [x] Rasgulla
- [x] Rasmalai
- [x] Sandesh
- [x] Cham cham
- [x] Mishti doi
- [x] Kaju katli
- [x] Milk barfi (khoya barfi)
- [x] Kalakand
- [x] Milk cake
- [x] Mysore pak
- [x] Soan papdi
- [x] Motichoor ladoo
- [x] Coconut ladoo
- [x] Rava ladoo
- [x] Balushahi
- [x] Ghevar
- [x] Petha (Agra)
- [x] Double ka meetha
- [x] Shahi tukda
- [x] Qubani ka meetha
- [x] Payasam (palada, Kerala)
- [x] Sakkarai pongal (sweet pongal)

## 43. Drinks (7)

- [x] Filter coffee
- [x] Rose milk
- [x] Falooda (kulfi falooda)
- [x] Sol kadhi
- [x] Kokum sharbat
- [x] Kahwa
- [x] Jigarthanda

## Covered by an earlier line

- Peda: Penda. Coconut barfi: Kopra pak. Banana chips: Kela ni wafer. Chakli and murukku: Chakri. Rava kesari and
  kesari bath: Sooji no sheero. Alu vadi: Patra. Batata vada: Bateta vada. Shrikhand, basundi and aamras: their lines.
- Sabudana khichdi, ragda pattice, dabeli, sev usal and chevdo: their lines. Matki usal: Matki nu shaak. Bengali ghugni: Ghugni. Payesh and paal
  payasam: Kheer. Semiya payasam and sheer khurma: Sewaiyan kheer. Varan and pappu: Arhar dal. Mirchi bajji: Marcha na
  bhajiya. Onion pakoda: Kanda bhajiya. Neer mor: Chhaas.
- Meals of two lines (pav bhaji, misal pav, idli sambar) are plates since 2026-12-26: see the end of this file.

## Left out of tier 4

- Karanji: Ghughra covers it. Shankarpali: Shakkarpara covers it.
- Beef and pork dishes (Kerala beef fry, sorpotel, pork vindaloo): add them if you eat them.
- Galouti kebab. (Reshmi kebab, chicken lollipop, American chopsuey, bebinca and the namkeen were added on 2026-12-26.)

# The 2026-12-26 round

You asked for "all the other indian foods and sweets and snacks and stuff you missed, including things like pav bhaji".

- **¹ = one recipe only.** No second measured recipe could be read, so the food card says "Only one home recipe was found."
- **Plates** are whole meals made of other lines. Pav bhaji now means bhaji, 2 pav and butter (about 530 kcal, not 198 for the
  bhaji alone). The food card lists the parts, so any of them can be changed or taken off. The amounts are assumed.

# Tier 1, added 2026-12-26

More Gujarati food: the held-back lines above are built too, and ticked where they stand.

## 44. Shaak with rasa (1)

- [x] Rasiya muthiya

## 45. Breakfast and street snacks (3)

- [x] Vagharelo rotlo
- [x] Sukha bhel
- [x] Bhungla bateta

## 46. Farali (3)

- [x] Rajgira na ladoo
- [x] Rajgira no sheero
- [x] Shakkariya no sheero

## 47. Nasto (17)

- [x] Nylon sev
- [x] Aloo bhujia
- [x] Bikaneri bhujia
- [x] Mixture
- [x] Bombay mix
- [x] Masala peanuts
- [x] Khari sing
- [x] Roasted chana
- [x] Chana jor garam
- [x] Chana dal namkeen
- [x] Moong dal namkeen
- [x] Masala makhana
- [x] Tikha gathiya
- [x] Papdi gathiya
- [x] Ratlami sev
- [x] Fulvadi
- [x] Lilo chevdo (¹)

## 48. Sweets (10)

- [x] Nankhatai
- [x] Tal na ladoo
- [x] Tal ni chikki
- [x] Shing na ladoo
- [x] Gundar pak
- [x] Gond na ladoo
- [x] Methi na ladoo (¹)
- [x] Khajur pak
- [x] Dry fruit ladoo
- [x] Thabdi penda (¹)

## 49. Breads (1)

- [x] Gol ni rotli (¹)

## 50. Plates (13)

- [x] Ghee rotli
- [x] Dal bhaat
- [x] Kadhi bhaat
- [x] Khichdi kadhi
- [x] Rotli shaak
- [x] Dal bhaat rotli shaak
- [x] Puri shaak
- [x] Shrikhand puri
- [x] Ras puri
- [x] Undhiyu puri
- [x] Olo rotlo
- [x] Fafda jalebi
- [x] Gujarati thali

# Tier 2, added 2026-12-26

More North Indian food.

## 51. Breads (12)

- [x] Methi paratha
- [x] Palak paratha
- [x] Dal paratha
- [x] Ajwain paratha
- [x] Cheese paratha
- [x] Mix veg paratha
- [x] Matar paratha
- [x] Egg paratha (¹)
- [x] Mughlai paratha (¹)
- [x] Palak puri
- [x] Masala puri
- [x] Kuttu ki puri

## 52. Breakfast, chaat and snacks (6)

- [x] Dahi vada
- [x] Pyaz kachori
- [x] Matar kachori
- [x] Aloo kachori
- [x] Ram ladoo
- [x] Lachha tokri chaat (¹)

## 53. Plates (11)

- [x] Dal chawal
- [x] Kadhi chawal
- [x] Dal roti
- [x] Puri bhaji
- [x] Bedmi aloo
- [x] Kachori sabzi
- [x] Dal baati churma
- [x] Dal baati
- [x] Litti chokha
- [x] Poha jalebi
- [x] Rabri jalebi

# Tier 3, added 2026-12-26

More Punjabi and restaurant food.

## 54. Breads (4)

- [x] Cheese naan
- [x] Onion kulcha
- [x] Paneer kulcha
- [x] Keema naan

## 55. Paneer and sabzi (15)

- [x] Paneer lababdar
- [x] Paneer do pyaza
- [x] Paneer pasanda
- [x] Paneer handi
- [x] Kaju masala
- [x] Veg kolhapuri
- [x] Veg kofta
- [x] Mushroom masala
- [x] Corn palak
- [x] Corn masala
- [x] Veg makhanwala
- [x] Veg jalfrezi
- [x] Soya chaap masala
- [x] Soya keema
- [x] Aloo beans

## 56. Tandoor, chicken and fish (12)

- [x] Tandoori soya chaap (¹)
- [x] Chicken handi (¹)
- [x] Methi chicken
- [x] Saag chicken
- [x] Chicken malai tikka
- [x] Chicken seekh kebab
- [x] Fish tikka
- [x] Tandoori prawns
- [x] Dhaba chicken
- [x] Chicken bhuna
- [x] Chicken do pyaza
- [x] Achari chicken

## 57. Dal, chole and rajma (3)

- [x] Chana palak
- [x] Dal palak
- [x] Methi dal

## 58. Plates (9)

- [x] Butter naan
- [x] Butter roti
- [x] Chole bhature
- [x] Chole kulche
- [x] Chole chawal
- [x] Rajma chawal
- [x] Makki di roti sarson da saag
- [x] Samosa chole
- [x] Punjabi thali

# Tier 4, added 2026-12-26

South Indian, Maharashtrian, Bengali, Indo-Chinese, street food, mithai and drinks.

## 59. Breads (7)

- [x] Rumali roti
- [x] Koki
- [x] Sheermal
- [x] Pathiri (¹)
- [x] Ragi mudde (¹)
- [x] Ragi roti
- [x] Akki roti

## 60. Indo-Chinese (16)

- [x] Schezwan noodles
- [x] Chilli garlic noodles
- [x] Triple schezwan rice (¹)
- [x] Paneer Manchurian
- [x] Chicken Manchurian (¹)
- [x] American chopsuey
- [x] Chilli mushroom
- [x] Chilli baby corn
- [x] Crispy corn
- [x] Chinese bhel
- [x] Paneer 65
- [x] Gobi 65
- [x] Schezwan chutney
- [x] Chicken lollipop
- [x] Fried momos (¹)
- [x] Tandoori momos

## 61. Biryani and pulao (15)

- [x] Paneer pulao
- [x] Chicken pulao
- [x] Mutton pulao (¹)
- [x] Pudina rice
- [x] Corn pulao
- [x] Methi pulao
- [x] Palak rice
- [x] Palak khichdi
- [x] Bajra khichdi
- [x] Mushroom biryani
- [x] Prawn biryani
- [x] Fish biryani (¹)
- [x] Paneer biryani
- [x] Kolkata biryani (¹)
- [x] Soya biryani

## 62. South Indian rice (4)

- [x] Ghee rice
- [x] Capsicum rice
- [x] Coconut milk rice
- [x] Raw mango rice

## 63. Drinks (17)

- [x] Haldi doodh
- [x] Cold coffee
- [x] Mango shake
- [x] Banana shake (¹)
- [x] Chikoo shake (¹)
- [x] Dates shake
- [x] Rose lassi (¹)
- [x] Piyush
- [x] Mohabbat ka sharbat (¹)
- [x] Rooh afza milk (¹)
- [x] Rooh afza sharbat (¹)
- [x] Fresh lime soda (¹)
- [x] Ragi malt
- [x] Hot chocolate
- [x] Watermelon juice (¹)
- [x] Sugarcane juice
- [x] Coconut water

## 64. Mithai and sweets (53)

- [x] Imarti
- [x] Boondi ladoo
- [x] Sweet boondi
- [x] Moong dal ladoo
- [x] Sunnundalu
- [x] Malai ladoo
- [x] Besan barfi
- [x] Pista barfi
- [x] Badam barfi
- [x] Badam katli
- [x] Chocolate barfi
- [x] Mango barfi
- [x] Moong dal barfi (¹)
- [x] Kaju pista roll
- [x] Kala jamun
- [x] Bread gulab jamun
- [x] Rajbhog (¹)
- [x] Chhena poda
- [x] Karachi halwa
- [x] Badam halwa
- [x] Beetroot halwa
- [x] Besan halwa
- [x] Banana halwa
- [x] Dates halwa
- [x] Bread halwa
- [x] Ashoka halwa
- [x] Rava kesari
- [x] Pineapple sheera (¹)
- [x] Khaja
- [x] Chandrakala
- [x] Lavang latika (¹)
- [x] Adhirasam
- [x] Narkel naru (¹)
- [x] Fruit custard
- [x] Fruit cream
- [x] Sitaphal basundi
- [x] Carrot kheer
- [x] Sabudana kheer
- [x] Ada pradhaman
- [x] Moong dal payasam (¹)
- [x] Paneer kheer
- [x] Lauki kheer
- [x] Badam kheer
- [x] Dharwad peda (¹)
- [x] Mathura peda (¹)
- [x] Mawa modak
- [x] Fried modak
- [x] Mawa cake
- [x] Bebinca (¹)
- [x] Aam papad (¹)
- [x] Revdi
- [x] Mukhwas
- [x] Gulkand

## 65. Maharashtrian (6)

- [x] Tilachi poli (¹)
- [x] Matki usal
- [x] Chawli usal (¹)
- [x] Zunka
- [x] Shev bhaji (¹)
- [x] Thecha

## 66. Curries from across India (24)

- [x] Kashmiri dum aloo
- [x] Lauki yakhni (¹)
- [x] Veg korma
- [x] Dalma
- [x] Sai bhaji (¹)
- [x] Papad ki sabzi (¹)
- [x] Egg masala
- [x] Akuri
- [x] Egg fry
- [x] Pepper chicken
- [x] Andhra chicken curry (¹)
- [x] Andhra chicken fry (¹)
- [x] Chicken ghee roast
- [x] Chicken sukka
- [x] Chicken cafreal
- [x] Kerala chicken curry
- [x] Chicken changezi (¹)
- [x] Chicken keema
- [x] Keema masala
- [x] Laal maas
- [x] Bhuna gosht (¹)
- [x] Prawn masala
- [x] Fish molee
- [x] Crab curry (¹)

## 67. Sambar, rasam and sides (10)

- [x] Potato roast
- [x] Paruppu usili (¹)
- [x] Tomato pachadi (¹)
- [x] Erissery
- [x] Olan
- [x] Parippu curry
- [x] Tomato pappu
- [x] Lemon rasam
- [x] Poondu kuzhambu
- [x] Poori masala

## 68. Bengali (4)

- [x] Chanar dalna (¹)
- [x] Beguni (¹)
- [x] Aloo chop (¹)
- [x] Vegetable chop (¹)

## 69. South Indian tiffin (26)

- [x] Murukku
- [x] Thattai
- [x] Ribbon pakoda
- [x] Kodubale (¹)
- [x] Kara boondi
- [x] Maddur vada
- [x] Goli baje
- [x] Mangalore buns
- [x] Punugulu (¹)
- [x] Pazham pori (¹)
- [x] Raw banana bajji
- [x] Cheese dosa
- [x] Paneer dosa
- [x] Set dosa
- [x] Ragi dosa
- [x] Podi idli
- [x] Kanchipuram idli
- [x] Idli upma
- [x] Semiya upma
- [x] Bread upma
- [x] Rava khichdi
- [x] Kothu parotta (¹)
- [x] Chickpea sundal (¹)
- [x] Unniyappam
- [x] Vada curry
- [x] Masala idli

## 70. Street food and chaat (46)

- [x] Dahi kebab
- [x] Sprouts salad
- [x] Bread omelette (¹)
- [x] Egg sandwich (¹)
- [x] Bun maska
- [x] Cheese chutney sandwich (¹)
- [x] Chutney sandwich (¹)
- [x] Veg mayo sandwich
- [x] Chicken sandwich (¹)
- [x] Bread pizza
- [x] Masala pasta
- [x] White sauce pasta
- [x] Khow suey (¹)
- [x] Tameta na bhajiya (¹)
- [x] Rusk
- [x] Khari biscuit
- [x] Vada pav
- [x] Masala pav
- [x] Egg roll
- [x] Veg frankie
- [x] Bread roll
- [x] Veg cutlet
- [x] Hara bhara kabab
- [x] Veg puff
- [x] Egg puff (¹)
- [x] Paneer puff
- [x] Chilli cheese toast
- [x] Masala toast sandwich
- [x] Cheese masala toast
- [x] Paneer sandwich
- [x] Masala corn
- [x] Masala papad
- [x] Aloo tikki chaat
- [x] Mirchi vada
- [x] Paneer samosa (¹)
- [x] Keema samosa
- [x] Masala Maggi
- [x] Aloo tikki burger
- [x] Corn cheese balls
- [x] Chicken pakora
- [x] Egg pakora
- [x] Corn pakora
- [x] Palak pakora
- [x] Gobi pakora
- [x] Chicken cutlet
- [x] Fish cutlet

## 71. Plates (19)

- [x] Misal pav
- [x] Usal pav
- [x] Bhurji pav
- [x] Keema pav
- [x] Zunka bhakri
- [x] Pithla bhakri
- [x] Varan bhaat
- [x] Idli sambar
- [x] Vada sambar
- [x] Idli vada
- [x] Dosa sambar
- [x] Sambar rice
- [x] Rasam rice
- [x] Puttu kadala
- [x] Appam stew
- [x] Parotta kurma
- [x] Luchi alur dom
- [x] Machher jhol bhaat
- [x] South Indian thali

## Looked for and left out (2026-12-26)

- **No page with weights that could be read:** doi maach, macher kalia, bhapa ilish, chapli and galouti kebab, salli boti,
  kand puri, dal pithi, meetha paan, patishapta, nolen gur sandesh, kheer kadam.
- **USDA has nothing close to the main ingredient:** ker sangri, bathua, singhara.
- **Not looked for:** beef and pork dishes, packaged biscuits and soft drinks (scan the barcode for those).
