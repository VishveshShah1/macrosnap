// Tier 1 plates (2026-12-26): what "dal bhaat" or "ras puri" means on a Gujarati table. Each is dishes of this library side
// by side; the amounts on the plate are assumed (a katori of dal, a cup of rice, 4 puri, 3 rotli).
import { combo } from '../two-recipes.mjs';

export const DISHES = [
  combo('Ghee rotli', ['ghee rotli', 'ghee roti', 'rotli with ghee', 'ghee wali roti', 'ghee chopdi rotli', 'ghee chapati', 'chopad roti', 'ઘી વાળી રોટલી', 'ઘી રોટલી', 'घी रोटी'], [['rotli', 25.8], ['ghee-on-top', 2.2]], { unit: 'rotli', note: 'Half a teaspoon of ghee on each.' }),
  combo('Dal bhaat', ['dal bhaat', 'dal bhat', 'daal bhaat', 'daal bhat', 'gujarati dal bhaat', 'dal ne bhaat', 'દાળ ભાત'], [['gujarati-dal', 205], ['bhaat', 158]]),
  combo('Kadhi bhaat', ['kadhi bhaat', 'kadhi bhat', 'gujarati kadhi bhaat', 'kadhi ne bhaat', 'કઢી ભાત'], [['gujarati-kadhi', 205], ['bhaat', 158]]),
  combo('Khichdi kadhi', ['khichdi kadhi', 'kadhi khichdi', 'khichadi kadhi', 'kadhi khichadi', 'khichdi ne kadhi', 'ખીચડી કઢી', 'કઢી ખીચડી', 'खिचड़ी कढ़ी', 'कढ़ी खिचड़ी'], [['khichdi', 250], ['gujarati-kadhi', 205]]),
  combo('Rotli shaak', ['rotli shaak', 'shaak rotli', 'rotli ne shaak', 'roti shaak', 'shaak roti', 'rotli shak', 'shak rotli', 'roti sabzi', 'sabzi roti', 'roti sabji', 'sabji roti', 'chapati sabzi', 'chapati bhaji', 'રોટલી શાક', 'શાક રોટલી', 'रोटी सब्जी'], [['rotli', 77.4], ['mix-vegetable-shaak', 154]], { label: '1 plate (3 rotli)', note: 'Which shaak it was isn’t said, so a mixed vegetable one is counted: name yours for closer numbers.' }),
  combo('Dal bhaat rotli shaak', ['dal bhaat rotli shaak', 'dal bhaat shaak rotli', 'rotli shaak dal bhaat', 'shaak rotli dal bhaat', 'dal bhat rotli shaak', 'dal bhat shaak rotli', 'dal bhat shak rotli', 'rotli dal bhaat shaak', 'dal chawal roti sabzi', 'roti sabzi dal chawal', 'dal roti sabzi chawal', 'દાળ ભાત રોટલી શાક', 'દાળ ભાત શાક રોટલી', 'રોટલી શાક દાળ ભાત', 'दाल चावल रोटी सब्जी'], [['gujarati-dal', 205], ['bhaat', 133], ['mix-vegetable-shaak', 120], ['rotli', 77.4]], { label: '1 plate (3 rotli)', note: 'Which shaak it was isn’t said, so a mixed vegetable one is counted: name yours for closer numbers.' }),
  combo('Puri shaak', ['puri shaak', 'puri shak', 'poori shaak', 'puri bateta nu shaak', 'bateta nu shaak puri', 'puri ne shaak', 'પૂરી શાક', 'પુરી શાક', 'પૂરી ને શાક'], [['puri', 82.8], ['bateta-nu-rasawalu-shaak', 205]], { label: '1 plate (4 puri)' }),
  combo('Shrikhand puri', ['shrikhand puri', 'puri shrikhand', 'shrikhand poori', 'shreekhand puri', 'shrikhand ne puri', 'શ્રીખંડ પૂરી', 'શ્રીખંડ પુરી', 'श्रीखंड पूरी'], [['puri', 82.8], ['shrikhand', 148]], { label: '1 plate (4 puri)' }),
  combo('Ras puri', ['ras puri', 'aamras puri', 'puri ras', 'keri no ras puri', 'ras ne puri', 'aam ras poori', 'aamras poori', 'રસ પૂરી', 'રસ પુરી', 'કેરી નો રસ પૂરી', 'आमरस पूरी', 'आमरस पुरी'], [['puri', 82.8], ['aamras', 212]], { label: '1 plate (4 puri)' }),
  combo('Undhiyu puri', ['undhiyu puri', 'undhiyu poori', 'puri undhiyu', 'oondhiyu puri', 'undhiya puri', 'ઊંધિયું પૂરી', 'ઉંધિયું પુરી'], [['puri', 82.8], ['undhiyu', 175]], { label: '1 plate (4 puri)' }),
  combo('Olo rotlo', ['olo rotlo', 'rotlo olo', 'ringan no olo rotlo', 'ringan no olo ane rotlo', 'rotlo ne olo', 'rotla olo', 'olo ne rotlo', 'ઓળો રોટલો', 'રોટલો ઓળો', 'રીંગણ નો ઓળો રોટલો', 'rotlo ane ringan no olo'], [['bajra-no-rotlo', 111], ['ringan-no-olo', 195]], { label: '1 plate (2 small rotla)' }),
  combo('Fafda jalebi', ['fafda jalebi', 'jalebi fafda', 'fafda jalebi plate', 'fafda ne jalebi', 'ફાફડા જલેબી', 'જલેબી ફાફડા', 'फाफड़ा जलेबी'], [['fafda', 60], ['jalebi', 60]], { label: '1 plate (60 g fafda, 2 jalebi)' }),
  combo('Gujarati thali', ['gujarati thali', 'gujrati thali', 'kathiyawadi thali', 'full gujarati thali', 'ગુજરાતી થાળી', 'કાઠિયાવાડી થાળી', 'गुजराती थाली'], [
    ['rotli', 77.4], ['bateta-nu-sukhu-shaak', 100], ['mag-rasawala', 120], ['gujarati-dal', 150], ['bhaat', 100], ['khaman', 75], ['kachumber', 60], ['shrikhand', 60], ['papad-roasted', 9], ['chhaas', 245],
  ], { label: '1 thali, eaten once through', note: 'Thalis differ and restaurants refill: change, add or remove what yours had.' }),
];
