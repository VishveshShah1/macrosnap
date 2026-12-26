// Tier 2 plates (2026-12-26): North Indian dishes eaten with their rice or bread. The amounts on the plate are assumed.
import { combo } from '../two-recipes.mjs';

export const DISHES = [
  combo('Dal chawal', ['dal chawal', 'daal chawal', 'dal rice', 'daal rice', 'rice dal', 'chawal dal', 'dal tadka rice', 'दाल चावल', 'દાળ ચાવલ'], [['arhar-dal', 205], ['bhaat', 158]]),
  combo('Kadhi chawal', ['kadhi chawal', 'kadhi rice', 'kadhi pakora chawal', 'kadhi pakoda chawal', 'kadhi pakora rice', 'punjabi kadhi chawal', 'कढ़ी चावल', 'કઢી ચાવલ'], [['kadhi-pakora', 205], ['bhaat', 158]]),
  combo('Dal roti', ['dal roti', 'daal roti', 'roti dal', 'dal chapati', 'dal rotli', 'rotli dal', 'दाल रोटी', 'દાળ રોટલી'], [['arhar-dal', 205], ['rotli', 77.4]], { label: '1 plate (3 roti)' }),
  combo('Puri bhaji', ['puri bhaji', 'poori bhaji', 'puri aloo', 'aloo puri', 'poori aloo', 'aloo poori', 'puri sabzi', 'poori sabzi', 'puri sabji', 'puri with potato bhaji', 'पूरी भाजी', 'पुरी भाजी', 'आलू पूरी', 'पूरी सब्जी', 'પુરી ભાજી', 'પૂરી ભાજી'], [['puri', 82.8], ['poori-masala', 170]], { label: '1 plate (4 puri)' }),
  combo('Bedmi aloo', ['bedmi aloo', 'bedmi poori aloo', 'bedmi puri aloo', 'bedmi puri sabzi', 'bedai aloo', 'बेड़मी आलू', 'बेड़मी पूरी आलू'], [['bedmi-poori', 124.2], ['aloo-tamatar-ki-sabzi', 205]], { label: '1 plate (2 bedmi poori)' }),
  combo('Kachori sabzi', ['kachori sabzi', 'kachori aloo', 'kachori aloo sabzi', 'kachori sabji', 'कचौरी सब्जी', 'કચોરી સબ્જી'], [['khasta-kachori', 100], ['aloo-tamatar-ki-sabzi', 150]]),
  combo('Dal baati churma', ['dal baati churma', 'dal bati churma', 'daal baati churma', 'daal bati churma', 'baati churma', 'rajasthani dal baati churma', 'दाल बाटी चूरमा', 'દાળ બાટી ચૂરમા'], [['panchmel-dal', 210], ['baati', 105], ['churma', 60]], { label: '1 plate (3 baati)' }),
  combo('Dal baati', ['dal baati', 'dal bati', 'daal baati', 'daal bati', 'दाल बाटी', 'દાળ બાટી'], [['panchmel-dal', 210], ['baati', 105]], { label: '1 plate (3 baati)' }),
  combo('Litti chokha', ['litti chokha', 'litti chokha plate', 'litti choka', 'liti chokha', 'bihari litti chokha', 'लिट्टी चोखा', 'લિટ્ટી ચોખા'], [['litti', 181.2], ['baingan-chokha', 120], ['aloo-chokha', 60]], { label: '1 plate (2 litti)' }),
  combo('Poha jalebi', ['poha jalebi', 'indori poha jalebi', 'jalebi poha', 'पोहा जलेबी', 'પૌંઆ જલેબી'], [['indori-poha', 174.4], ['jalebi', 60]], { label: '1 plate (2 jalebi)' }),
  combo('Rabri jalebi', ['rabri jalebi', 'jalebi rabri', 'jalebi with rabri', 'rabdi jalebi', 'jalebi rabdi', 'रबड़ी जलेबी', 'जलेबी रबड़ी', 'રબડી જલેબી', 'જલેબી રબડી'], [['jalebi', 60], ['rabri', 100]], { label: '1 plate (2 jalebi)' }),
  combo('Dal bafla', ['dal bafla', 'daal bafla', 'dal bafle', 'dal bafla plate', 'malwa dal bafla', 'दाल बाफला', 'दाल बाफले', 'દાળ બાફલા'], [['panchmel-dal', 210], ['bafla', 120], ['ghee-on-top', 8.6]], { label: '1 plate (2 bafla)', note: 'Two teaspoons of ghee are counted over the bafla; soaked in ghee, they hold much more.' }),
  combo('Himachali dham', ['himachali dham', 'kangri dham', 'dham', 'himachali thali', 'chamba dham', 'हिमाचली धाम', 'कांगड़ी धाम', 'धाम'], [['bhaat', 240], ['chana-madra', 150], ['maa-chole-di-dal', 150], ['meethe-chawal', 80]], { label: '1 plate, eaten once through', note: 'A dham has more dishes than these and refills: change, add or remove what yours had.' }),
];
