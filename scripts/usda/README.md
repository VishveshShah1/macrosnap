# USDA nutrient data

`src/data/usda-foods.json` and `src/data/libraryUsda.ts` are generated. Do not hand-edit them.

## Rebuild the database

1. Download and unzip these CSV releases from <https://fdc.nal.usda.gov/download-datasets/>, outside the repo:
   - SR Legacy: `FoodData_Central_sr_legacy_food_csv_2018-04.zip`
   - Foundation Foods: the newest `FoodData_Central_foundation_food_csv_*.zip`
2. From `macrosnap/`:

   ```
   python -I scripts/usda/build_usda_db.py <sr_legacy_dir> <foundation_dir> src/data/usda-foods.json
   ```

   This prints how often USDA measured each nutrient. A nutrient USDA didn't measure is stored as `null`, never `0`.

## Re-match the menu library

Every `src/lib/foodLibrary.ts` item needs an entry in `library-spec.mjs`. Each entry lists USDA food names, a share of the item's grams, and an optional "fill" food that supplies only the nutrients the first food lacks. Then:

```
node --experimental-strip-types scripts/usda/resolve-library.mjs
```

The resolver fails on unknown names and flags items whose calories disagree with their match. Fix those by adjusting shares, so energy matches the published figure.
