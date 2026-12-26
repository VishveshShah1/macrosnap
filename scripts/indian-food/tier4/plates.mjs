// Tier 4 plates (2026-12-26): pav bhaji with its pav and butter, idli with its sambar and chutney. The amounts are assumed.
import { combo } from '../two-recipes.mjs';

export const DISHES = [
  combo('Pav bhaji', ['pav bhaji', 'pao bhaji', 'paav bhaji', 'pav bhaaji', 'pau bhaji', 'pavbhaji', 'mumbai pav bhaji', 'bombay pav bhaji', 'butter pav bhaji', 'amul pav bhaji', 'bhaji pav', 'pav bhaji plate', 'पाव भाजी', 'पावभाजी', 'પાવ ભાજી', 'પાવભાજી', 'பாவ் பாஜி'], [['pav-bhaji', 302], ['pav', 84], ['butter-on-top', 10]], { id: 'pav-bhaji-plate', label: '1 plate (bhaji, 2 pav, butter)', note: 'Two teaspoons of butter are counted for the pav and on top, besides the butter cooked into the bhaji.' }),
  combo('Misal pav', ['misal pav', 'missal pav', 'misal pao', 'kolhapuri misal pav', 'puneri misal pav', 'मिसळ पाव', 'मिसल पाव', 'મિસળ પાવ'], [['misal', 475], ['pav', 84]], { label: '1 plate (misal and 2 pav)' }),
  combo('Usal pav', ['usal pav', 'pav usal', 'matki usal pav', 'usal pao', 'उसळ पाव', 'ઉસળ પાવ'], [['matki-usal', 200], ['pav', 84]], { label: '1 plate (usal and 2 pav)' }),
  combo('Bhurji pav', ['bhurji pav', 'egg bhurji pav', 'anda bhurji pav', 'pav bhurji', 'bhurji pao', 'भुर्जी पाव', 'अंडा भुर्जी पाव', 'ભુરજી પાવ'], [['anda-bhurji', 201], ['pav', 84]], { label: '1 plate (bhurji and 2 pav)' }),
  combo('Keema pav', ['keema pav', 'kheema pav', 'mutton kheema pav', 'chicken keema pav', 'keema pao', 'kheema pao', 'खीमा पाव', 'कीमा पाव', 'કીમા પાવ'], [['keema-masala', 180], ['pav', 84], ['butter-on-top', 7]], { label: '1 plate (keema and 2 pav)' }),
  combo('Zunka bhakri', ['zunka bhakri', 'jhunka bhakri', 'zunka bhakar', 'jhunka bhakar', 'zunka bhakar kendra', 'झुणका भाकरी', 'झुणका भाकर', 'ઝુણકા ભાખરી'], [['zunka', 130], ['jowar-no-rotlo', 86.2]], { label: '1 plate (2 bhakri)' }),
  combo('Pithla bhakri', ['pithla bhakri', 'pitla bhakri', 'pithla bhakar', 'पिठलं भाकरी', 'पिठला भाकरी'], [['pithla', 203], ['jowar-no-rotlo', 86.2]], { label: '1 plate (2 bhakri)' }),
  combo('Varan bhaat', ['varan bhaat', 'varan bhat', 'amti bhaat', 'amti bhat', 'वरण भात', 'आमटी भात'], [['amti', 205], ['bhaat', 158]]),
  combo('Idli sambar', ['idli sambar', 'idli sambhar', 'idly sambar', 'idli sambar chutney', 'idli with sambar and chutney', 'sambar idli', 'idli plate', 'इडली सांभर', 'ઇડલી સાંભાર', 'ઈડલી સંભાર', 'இட்லி சாம்பார்'], [['idli', 67.2], ['sambar', 205], ['coconut-chutney', 30]], { label: '1 plate (2 idli)' }),
  combo('Vada sambar', ['vada sambar', 'sambar vada', 'medu vada sambar', 'vada sambhar', 'sambar vadai', 'sambhar vada', 'medu vada sambar chutney', 'वड़ा सांभर', 'सांभर वड़ा', 'વડા સંભાર', 'சாம்பார் வடை'], [['medu-vada', 70], ['sambar', 205], ['coconut-chutney', 30]], { label: '1 plate (2 vada)' }),
  combo('Idli vada', ['idli vada', 'idli vada sambar', 'idly vada', 'idli medu vada', 'इडली वड़ा', 'ઈડલી વડા', 'இட்லி வடை'], [['idli', 67.2], ['medu-vada', 35], ['sambar', 205], ['coconut-chutney', 30]], { label: '1 plate (2 idli, 1 vada)' }),
  combo('Dosa sambar', ['dosa sambar', 'dosa sambar chutney', 'plain dosa sambar', 'dosa plate', 'sada dosa sambar', 'डोसा सांभर', 'ઢોસા સંભાર', 'தோசை சாம்பார்'], [['plain-dosa', 91.2], ['sambar', 150], ['coconut-chutney', 30]], { label: '1 plate (2 home-size dosas)' }),
  combo('Sambar rice', ['sambar rice', 'sambar sadam', 'sambhar rice', 'sambar chawal', 'sambar saadam', 'rice sambar', 'सांभर चावल', 'સંભાર ભાત', 'சாம்பார் சாதம்'], [['sambar', 205], ['bhaat', 158]]),
  combo('Rasam rice', ['rasam rice', 'rasam sadam', 'rice rasam', 'rasam chawal', 'रसम चावल', 'ரசம் சாதம்'], [['tomato-rasam', 200], ['bhaat', 158]]),
  combo('Puttu kadala', ['puttu kadala', 'puttu kadala curry', 'puttu and kadala curry', 'kadala puttu', 'പുട്ട് കടല', 'പുട്ടും കടലയും'], [['puttu', 146], ['kadala-curry', 212]]),
  combo('Appam stew', ['appam stew', 'appam with stew', 'appam ishtu', 'appam vegetable stew', 'അപ്പം സ്റ്റ്യൂ', 'അപ്പവും സ്റ്റ്യൂവും'], [['appam', 103.6], ['kerala-vegetable-stew', 205]], { label: '1 plate (2 appam)' }),
  combo('Parotta kurma', ['parotta kurma', 'parotta korma', 'parotta with kurma', 'barotta kurma', 'porotta kurma', 'parotta salna', 'பரோட்டா குருமா', 'பரோட்டா சால்னா'], [['malabar-parotta', 125], ['veg-korma', 200]], { label: '1 plate (2 parotta)' }),
  combo('Luchi alur dom', ['luchi alur dom', 'luchi aloor dom', 'luchi aloo dum', 'luchi alu dom', 'luchi aloo', 'লুচি আলুর দম'], [['luchi', 140], ['dum-aloo', 205]], { label: '1 plate (4 luchi)' }),
  combo('Machher jhol bhaat', ['machher jhol bhaat', 'macher jhol bhaat', 'macher jhol bhat', 'machher jhol bhat', 'maach bhaat', 'mach bhat', 'macher jhol rice', 'মাছ ভাত', 'মাছের ঝোল ভাত'], [['machher-jhol', 183], ['bhaat', 158]]),
  combo('South Indian thali', ['south indian thali', 'south indian meals', 'tamil meals', 'veg meals', 'andhra meals', 'banana leaf meal', 'mini meals', 'दक्षिण भारतीय थाली', 'સાઉથ ઇન્ડિયન થાળી', 'தென்னிந்திய சாப்பாடு'], [
    ['bhaat', 240], ['sambar', 150], ['tomato-rasam', 100], ['kootu', 80], ['beans-poriyal', 60], ['dahi', 80], ['papad-fried', 11], ['payasam', 80],
  ], { label: '1 thali, eaten once through', note: 'Meals differ and restaurants refill: change, add or remove what yours had.' }),
];
