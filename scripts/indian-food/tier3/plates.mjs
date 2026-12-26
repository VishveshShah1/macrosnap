// Tier 3 plates (2026-12-26): Punjabi dishes with their bread or rice. The amounts on the plate are assumed.
import { combo } from '../two-recipes.mjs';

export const DISHES = [
  combo('Butter naan', ['butter naan', 'buttered naan', 'butter nan', 'naan with butter', 'बटर नान', 'બટર નાન', 'ਬਟਰ ਨਾਨ'], [['naan', 92.9], ['butter-on-top', 4.7]], { unit: 'naan', note: 'A teaspoon of butter on each.' }),
  combo('Butter roti', ['butter roti', 'tandoori butter roti', 'butter tandoori roti', 'roti with butter', 'बटर रोटी', 'બટર રોટી', 'ਬਟਰ ਰੋਟੀ'], [['tandoori-roti', 54], ['butter-on-top', 4.7]], { unit: 'roti', note: 'A teaspoon of butter on each.' }),
  combo('Chole bhature', ['chole bhature', 'chole bhatura', 'chhole bhature', 'chole bhatoore', 'chola bhatura', 'chana bhatura', 'channa bhatura', 'cholay bhature', 'छोले भटूरे', 'છોલે ભટુરે', 'ਛੋਲੇ ਭਟੂਰੇ'], [['chole', 212], ['bhatura', 147.6]], { label: '1 plate (2 bhature)' }),
  combo('Chole kulche', ['chole kulche', 'chole kulcha', 'chhole kulche', 'matar kulcha', 'matar kulche', 'kulcha chole', 'kulche chole', 'छोले कुलचे', 'मटर कुलचा', 'છોલે કુલચા', 'ਛੋਲੇ ਕੁਲਚੇ'], [['chole', 212], ['kulcha', 100]], { label: '1 plate (2 kulche)' }),
  combo('Chole chawal', ['chole chawal', 'chole rice', 'chana chawal', 'chana rice', 'chana masala rice', 'chhole chawal', 'chhole rice', 'छोले चावल', 'છોલે ચાવલ'], [['chole', 212], ['bhaat', 158]]),
  combo('Rajma chawal', ['rajma chawal', 'rajma rice', 'rajmah chawal', 'chawal rajma', 'rajma bhaat', 'राजमा चावल', 'રાજમા ચાવલ', 'ਰਾਜਮਾ ਚਾਵਲ'], [['rajma', 212], ['bhaat', 158]]),
  combo('Makki di roti sarson da saag', ['makki di roti sarson da saag', 'sarson da saag makki di roti', 'makki ki roti sarson ka saag', 'sarson ka saag makki ki roti', 'makki roti saag', 'saag makki roti', 'saag roti', 'मक्की की रोटी सरसों का साग', 'सरसों का साग मक्की की रोटी', 'મકાઈ ની રોટી સરસવ નું સાગ', 'ਮੱਕੀ ਦੀ ਰੋਟੀ ਸਰ੍ਹੋਂ ਦਾ ਸਾਗ'], [['makai-no-rotlo', 148.4], ['sarson-da-saag', 200], ['butter-on-top', 10]], { id: 'makki-roti-saag', label: '1 plate (2 roti)' }),
  combo('Samosa chole', ['samosa chole', 'chole samosa', 'samosa chhole', 'chana samosa', 'samosa chana', 'समोसा छोले', 'સમોસા છોલે'], [['samosa', 161.8], ['chole', 150]], { label: '1 plate (2 samosas)' }),
  combo('Punjabi thali', ['punjabi thali', 'north indian thali', 'veg thali', 'vegetarian thali', 'indian thali', 'पंजाबी थाली', 'પંજાબી થાળી', 'ਪੰਜਾਬੀ ਥਾਲੀ'], [
    ['tandoori-roti', 108], ['dal-makhani', 150], ['paneer-butter-masala', 150], ['jeera-rice', 135], ['boondi-raita', 100], ['kachumber', 60], ['papad-roasted', 9], ['gulab-jamun', 33.9],
  ], { label: '1 thali, eaten once through', note: 'Thalis differ and restaurants refill: change, add or remove what yours had.' }),
];
