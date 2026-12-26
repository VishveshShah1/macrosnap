// Weights in grams. Both recipes inform the home version, with approximations identified per dish.
import { recipe, fried, cooked } from '../additional-recipe.mjs';

export const DISHES = [
  recipe('Paneer pakora', 'Paneer and sabzi', ['paneer pakoda', 'paneer pakoras', 'ਪਨੀਰ ਪਕੌੜਾ', 'पनीर पकोड़ा', 'paneer fritters'],
    ['https://hebbarskitchen.com/paneer-pakora-recipe-paneer-pakoda/', 'https://www.whiskaffair.com/paneer-pakora-recipe/', 'https://bbnow.bigbasket.com/pd/40321668/itc-master-chef-paneer-pakoda-275-g/'],
    { paneer: 225, besan: 92, rice_flour: 20, ginger: 1, garlic: 1.4, salt: 3, turmeric: .75, chilli_powder: .9 },
    fried(21, 'sunflower_oil'), 145, 420, 'piece', 12,
    'ITC Master Chef paneer pakoda label, 21% total fat. Paneer uses a fresh cheese proxy. Batter left behind and piece size vary.'),
  recipe('Malai kofta', 'Paneer and sabzi', ['malai koftas', 'paneer kofta curry', 'मलाई कोफ्ता', 'ਮਲਾਈ ਕੋਫਤਾ'],
    ['https://www.vegrecipesofindia.com/malai-kofta/', 'https://www.whiskaffair.com/malai-kofta-indian-cottage-cheese-dumplings-in-a-creamy-gravy/', 'https://www.mynetdiary.com/food/calories-in-minute-khana-malai-kofta-by-haldiram-s-gram-8072806-0.html'],
    { paneer: 135, potato: 125, cornstarch: 20, cashews: 52, almonds: 10, raisins: 7, onion: 125, tomato: 230,
      cream: 60, ginger: 6, garlic: 7, salt: 7, chilli_powder: 1.5, turmeric: .6, cumin: 1.5 },
    fried(100*19/142), 310, 1030, 'katori', 5,
    'Haldiram’s Minute Khana lists 19 g fat per 142 g including sauce. Oil levels cover both gravy and dumplings. Paneer is approximated by fresh cheese.'),
  recipe('Aloo wadiyan', 'Paneer and sabzi', ['aloo wadi', 'aloo vadi', 'aloo vadiyan', 'aloo wadia', 'आलू वड़ियां', 'ਆਲੂ ਵੜੀਆਂ', 'punjabi wadi', 'wadi aloo'],
    ['https://minalspiceworld.com/aloo-vadi-potato-and-lintel-dumpling-curry/', 'https://indianrecipes.com/recipe/Aloo-Matar-Wadiyan_mKjmNJOM0'],
    { urad_raw: 100, potato: 520, onion: 235, tomato: 335, ginger: 6, garlic: 3, green_chilli: 11, turmeric: 2.25,
      coriander_powder: 2.7, cumin: 3, chilli_powder: 1.35, salt: 8 },
    cooked(41), 520, 1560, 'katori', 8,
    'Both recipes weigh 100 g dried wadi. Whole urad stands in for spiced dal nuggets. Uses the plain potato version without peas and three tablespoons of oil.'),
  recipe('Amritsari fish', 'Tandoor, chicken and fish', ['fish amritsari', 'amritsari fish fry', 'amritsari fish pakora', 'अमृतसरी मछली', 'ਅੰਮ੍ਰਿਤਸਰੀ ਮੱਛੀ', 'fish pakora', 'fish pakoda'],
    ['https://www.chefkunalkapur.com/recipe/amritsari-fish-fry/', 'https://sinfullyspicy.com/amritsari-fish-indian-style-fried-fish/'],
    { fish_white: 500, besan: 22, maida: 6.5, rice_flour: 10, lemon_juice: 24, garlic: 9, ginger: 4,
      green_chilli: 3, turmeric: 1.4, chilli_powder: 1.8, salt: 4 },
    fried(100*25*4/560,'mustard_oil'), 0, 560, 'serving', 4,
    'Lower confidence. Sinfully Spicy estimates 25 g total fat per serving for four portions. Batter and uptake are uncertain. Tilapia stands in for white fish.'),
];
