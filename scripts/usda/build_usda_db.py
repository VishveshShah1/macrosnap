"""
Builds MacroSnap's bundled nutrient database from USDA FoodData Central.

Inputs (passed as arguments, never imported): the extracted SR Legacy 2018-04
and Foundation Foods 2026-04-30 CSV folders. Output: one compact JSON file of
per-100 g values. A nutrient USDA did not measure is null, never 0, so the app
can tell "none" from "unknown" and report data quality honestly.

Usage: python -I build_usda_db.py <sr_dir> <foundation_dir> <out.json>
"""
import csv, json, math, sys
from collections import defaultdict

sr_dir, fnd_dir, out_path = sys.argv[1:4]

# nutrient_id -> column. Order is the column order in the output.
COLUMNS = [
    # energy + macros (for matching sanity and per-gram scaling checks)
    'kcal', 'protein_g', 'fat_g', 'carbs_g', 'sugar_g',
    # beyond the macros
    'fiber_g', 'saturated_fat_g', 'cholesterol_mg', 'omega3_g', 'omega6_g',
    'trans_fat_g', 'mufa_g', 'pufa_g',
    # minerals
    'calcium_mg', 'copper_mg', 'iron_mg', 'magnesium_mg', 'manganese_mg',
    'phosphorus_mg', 'potassium_mg', 'selenium_ug', 'sodium_mg', 'zinc_mg',
    # vitamins
    'vitamin_a_ug', 'vitamin_c_mg', 'vitamin_d_ug', 'vitamin_e_mg', 'vitamin_k_ug',
    'thiamin_mg', 'riboflavin_mg', 'niacin_mg', 'pantothenic_mg', 'vitamin_b6_mg',
    'folate_ug', 'vitamin_b12_ug', 'choline_mg',
    # antioxidants
    'beta_carotene_ug', 'lutein_zeaxanthin_ug', 'lycopene_ug',
    # other
    'caffeine_mg', 'alcohol_g',
    # essential amino acids (g)
    'histidine_g', 'isoleucine_g', 'leucine_g', 'lysine_g', 'met_cys_g', 'phe_tyr_g',
    'threonine_g', 'tryptophan_g', 'valine_g',
]

# Direct nutrient ids (FDC "nutrient.id", shared by both datasets).
DIRECT = {
    'protein_g': [1003], 'fat_g': [1004], 'carbs_g': [1005],
    'kcal': [1008, 2048, 2047],          # Foundation often reports only Atwater energy
    'sugar_g': [2000, 1063],
    'fiber_g': [1079], 'saturated_fat_g': [1258], 'cholesterol_mg': [1253],
    'calcium_mg': [1087], 'copper_mg': [1098], 'iron_mg': [1089], 'magnesium_mg': [1090],
    'manganese_mg': [1101], 'phosphorus_mg': [1091], 'potassium_mg': [1092],
    'selenium_ug': [1103], 'sodium_mg': [1093], 'zinc_mg': [1095],
    'vitamin_c_mg': [1162], 'vitamin_e_mg': [1109], 'vitamin_k_ug': [1185],
    'thiamin_mg': [1165], 'riboflavin_mg': [1166], 'niacin_mg': [1167],
    'pantothenic_mg': [1170], 'vitamin_b6_mg': [1175], 'vitamin_b12_ug': [1178],
    'choline_mg': [1180],
    'beta_carotene_ug': [1107], 'lutein_zeaxanthin_ug': [1123], 'lycopene_ug': [1122],
    'trans_fat_g': [1257], 'mufa_g': [1292], 'pufa_g': [1293],
    'caffeine_mg': [1057], 'alcohol_g': [1018],
    'histidine_g': [1221], 'isoleucine_g': [1212], 'leucine_g': [1213], 'lysine_g': [1214],
    'threonine_g': [1211], 'tryptophan_g': [1210], 'valine_g': [1219],
}

EXCLUDED_CATEGORIES = {'3', '26', '27'}  # baby foods, branded, QC materials


def load_foods(folder, data_type, id_file):
    ids = {row['fdc_id'] for row in csv.DictReader(open(f'{folder}/{id_file}', encoding='utf-8'))}
    foods = {}
    for row in csv.DictReader(open(f'{folder}/food.csv', encoding='utf-8')):
        if row['fdc_id'] in ids and row['food_category_id'] not in EXCLUDED_CATEGORIES:
            foods[row['fdc_id']] = {'desc': row['description'].strip(), 'cat': row['food_category_id'], 'src': data_type}
    values = defaultdict(dict)
    for row in csv.DictReader(open(f'{folder}/food_nutrient.csv', encoding='utf-8')):
        fid = row['fdc_id']
        if fid in foods and row['amount'] != '':
            values[fid][int(row['nutrient_id'])] = float(row['amount'])
    return foods, values


def derive(v):
    """One food's nutrient map -> output columns. None means not measured."""
    out = {}
    for col, ids in DIRECT.items():
        out[col] = next((v[i] for i in ids if i in v), None)

    # Vitamin A as RAE; Foundation often gives only retinol and carotenoids.
    if 1106 in v:
        out['vitamin_a_ug'] = v[1106]
    elif 1105 in v or 1107 in v:
        out['vitamin_a_ug'] = v.get(1105, 0) + v.get(1107, 0) / 12 + v.get(1108, 0) / 24 + v.get(1120, 0) / 24
    else:
        out['vitamin_a_ug'] = None

    # Vitamin D in micrograms; fall back to IU / 40.
    out['vitamin_d_ug'] = v[1114] if 1114 in v else (v[1110] / 40 if 1110 in v else None)

    # Folate as dietary folate equivalents: food folate + 1.7 x folic acid.
    if 1190 in v:
        out['folate_ug'] = v[1190]
    elif 1177 in v:
        folic = v.get(1186, 0)
        out['folate_ug'] = (v[1177] - folic) + 1.7 * folic
    else:
        out['folate_ug'] = None

    # Omega-3 = ALA + EPA + DPA + DHA; omega-6 = LA + arachidonic acid.
    ala = v.get(1404, v.get(1270))
    n3_parts = [ala, v.get(1278), v.get(1280), v.get(1272)]
    out['omega3_g'] = None if all(p is None for p in n3_parts) else sum(p or 0 for p in n3_parts)
    la = v.get(1316, v.get(1269))
    n6_parts = [la, v.get(1271)]
    out['omega6_g'] = None if all(p is None for p in n6_parts) else sum(p or 0 for p in n6_parts)

    # The DRIs pair these amino acids; report a pair only when both were measured.
    out['met_cys_g'] = v[1215] + v[1216] if 1215 in v and 1216 in v else None
    out['phe_tyr_g'] = v[1217] + v[1218] if 1217 in v and 1218 in v else None
    return out


def sig(x):
    """3 significant figures keeps the file small without losing real precision."""
    if x is None:
        return None
    if x == 0:
        return 0
    digits = 3 - int(math.floor(math.log10(abs(x)))) - 1
    r = round(x, max(digits, 0))
    return int(r) if r == int(r) else r


rows = []
counts = {}
for folder, dtype, idfile in [(fnd_dir, 'F', 'foundation_food.csv'), (sr_dir, 'S', 'sr_legacy_food.csv')]:
    foods, values = load_foods(folder, dtype, idfile)
    kept = 0
    for fid, meta in foods.items():
        cols = derive(values.get(fid, {}))
        if cols['kcal'] is None and cols['protein_g'] is None:
            continue  # no usable data at all
        rows.append([int(fid), meta['desc'], int(meta['cat']), dtype] + [sig(cols[c]) for c in COLUMNS])
        kept += 1
    counts[dtype] = kept

rows.sort(key=lambda r: (r[3] != 'F', r[1].lower()))
categories = {r['id']: r['description'] for r in csv.DictReader(open(f'{sr_dir}/food_category.csv', encoding='utf-8'))}
out = {
    'version': 1,
    'source': 'USDA FoodData Central: Foundation Foods (2026-04-30) and SR Legacy (2018-04). Public domain. Values per 100 g; null = not measured.',
    'columns': COLUMNS,
    'categories': {int(k): v for k, v in categories.items()},
    'foods': rows,
}
with open(out_path, 'w', encoding='utf-8') as f:
    json.dump(out, f, ensure_ascii=False, separators=(',', ':'))

import os
print(f"foundation={counts['F']} sr_legacy={counts['S']} total={len(rows)} size={os.path.getsize(out_path)/1024:.0f} KB")
# coverage report: share of foods with each nutrient measured
for i, c in enumerate(COLUMNS):
    have = sum(1 for r in rows if r[4 + i] is not None)
    print(f'  {c:22s} {100*have/len(rows):5.1f}%')
