import { foodKey, plateItems, recipes, recipeFood, recipeNamed, type Recipe } from './indianFood';
import type { FoodItem, ProcessingLevel } from './types';
import { LIBRARY_USDA, type UsdaPart } from '../data/libraryUsda';

/**
 * Whole-item foods, portioned the way people actually think about them.
 *
 * Nobody knows what a Big Mac weighs, and nobody should have to. These entries
 * are counted in items — one burger, one large fries, two eggs — and the grams
 * ride along underneath so the rest of the app keeps working unchanged.
 *
 * ACCURACY: figures come from published nutrition information and are rounded.
 * Chains reformulate and portions differ by country, so treat these as good
 * estimates rather than gospel. A barcode scan or USDA lookup, where one exists,
 * is more authoritative than this table.
 */
export interface LibraryItem {
  recipe?: Recipe;
  name: string;
  /** What one unit is called: "burger", "large fries", "egg". */
  unit: string;
  /** Mass of a single unit, so gram-based maths still works downstream. */
  grams: number;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  sugar_g: number;
  sodium_mg: number;
  /** Only filled where it is genuinely known; 0 means unpublished. */
  potassium_mg: number;
  processing: ProcessingLevel;
  refined_carbs: boolean;
  /**
   * True when the figures are a considered estimate rather than published
   * nutrition data — limited-time items and regional specials often are not
   * published at all. Shown in the UI so you know which numbers to trust less.
   */
  estimated?: boolean;
  /** Curated USDA match for vitamins and minerals (src/data/libraryUsda.ts). */
  usdaParts?: UsdaPart[];
}

export interface FoodSource {
  id: string;
  name: string;
  kind: 'restaurant' | 'basics';
  /** Shown under the name in the picker. */
  note?: string;
  items: LibraryItem[];
}

const UP: ProcessingLevel = 'ultra_processed';
const PR: ProcessingLevel = 'processed';
const WH: ProcessingLevel = 'whole';

export const FOOD_SOURCES: FoodSource[] = [
  {
    id: 'basics',
    name: 'Everyday basics',
    kind: 'basics',
    note: 'Counted per item, not per gram',
    items: [
      { name: 'Large egg', unit: 'egg', grams: 50, calories: 72, protein_g: 6.3, carbs_g: 0.4, fat_g: 4.8, sugar_g: 0.2, sodium_mg: 71, potassium_mg: 69, processing: WH, refined_carbs: false },
      { name: 'Egg white', unit: 'white', grams: 33, calories: 17, protein_g: 3.6, carbs_g: 0.2, fat_g: 0.1, sugar_g: 0.2, sodium_mg: 55, potassium_mg: 54, processing: WH, refined_carbs: false },
      { name: 'Banana', unit: 'banana', grams: 118, calories: 105, protein_g: 1.3, carbs_g: 27, fat_g: 0.4, sugar_g: 14, sodium_mg: 1, potassium_mg: 422, processing: WH, refined_carbs: false },
      { name: 'Apple', unit: 'apple', grams: 182, calories: 95, protein_g: 0.5, carbs_g: 25, fat_g: 0.3, sugar_g: 19, sodium_mg: 2, potassium_mg: 195, processing: WH, refined_carbs: false },
      { name: 'Orange', unit: 'orange', grams: 131, calories: 62, protein_g: 1.2, carbs_g: 15, fat_g: 0.2, sugar_g: 12, sodium_mg: 0, potassium_mg: 237, processing: WH, refined_carbs: false },
      { name: 'Avocado', unit: 'avocado', grams: 201, calories: 322, protein_g: 4, carbs_g: 17, fat_g: 29, sugar_g: 1.3, sodium_mg: 14, potassium_mg: 975, processing: WH, refined_carbs: false },
      { name: 'Slice of white bread', unit: 'slice', grams: 29, calories: 77, protein_g: 2.6, carbs_g: 14, fat_g: 1, sugar_g: 1.6, sodium_mg: 142, potassium_mg: 37, processing: PR, refined_carbs: true },
      { name: 'Slice of whole wheat bread', unit: 'slice', grams: 32, calories: 82, protein_g: 4, carbs_g: 14, fat_g: 1.1, sugar_g: 1.4, sodium_mg: 144, potassium_mg: 81, processing: PR, refined_carbs: false },
      { name: 'Bagel, plain', unit: 'bagel', grams: 98, calories: 257, protein_g: 10, carbs_g: 50, fat_g: 1.5, sugar_g: 5, sodium_mg: 439, potassium_mg: 96, processing: PR, refined_carbs: true },
      { name: 'Chicken breast, cooked', unit: 'breast', grams: 174, calories: 284, protein_g: 53, carbs_g: 0, fat_g: 6.2, sugar_g: 0, sodium_mg: 127, potassium_mg: 440, processing: WH, refined_carbs: false },
      { name: 'Scoop of whey protein', unit: 'scoop', grams: 31, calories: 120, protein_g: 24, carbs_g: 3, fat_g: 1.5, sugar_g: 2, sodium_mg: 60, potassium_mg: 160, processing: UP, refined_carbs: false },
      { name: 'Cup of white rice, cooked', unit: 'cup', grams: 186, calories: 242, protein_g: 4.4, carbs_g: 53, fat_g: 0.4, sugar_g: 0.1, sodium_mg: 0, potassium_mg: 55, processing: PR, refined_carbs: true },
      { name: 'Cup of oats, cooked', unit: 'cup', grams: 234, calories: 166, protein_g: 5.9, carbs_g: 28, fat_g: 3.6, sugar_g: 0.6, sodium_mg: 9, potassium_mg: 164, processing: WH, refined_carbs: false },
      { name: 'Cup of milk, 2%', unit: 'cup', grams: 244, calories: 122, protein_g: 8.1, carbs_g: 12, fat_g: 4.8, sugar_g: 12, sodium_mg: 115, potassium_mg: 342, processing: PR, refined_carbs: false },
      { name: 'Greek yogurt, plain', unit: 'cup', grams: 245, calories: 146, protein_g: 25, carbs_g: 9, fat_g: 3.8, sugar_g: 9, sodium_mg: 90, potassium_mg: 350, processing: PR, refined_carbs: false },
      { name: 'Tablespoon of peanut butter', unit: 'tbsp', grams: 16, calories: 94, protein_g: 3.6, carbs_g: 3.5, fat_g: 8, sugar_g: 1.7, sodium_mg: 74, potassium_mg: 104, processing: PR, refined_carbs: false },
      { name: 'Tablespoon of olive oil', unit: 'tbsp', grams: 14, calories: 119, protein_g: 0, carbs_g: 0, fat_g: 14, sugar_g: 0, sodium_mg: 0, potassium_mg: 0, processing: PR, refined_carbs: false },
      { name: 'Medium potato, baked', unit: 'potato', grams: 173, calories: 161, protein_g: 4.3, carbs_g: 37, fat_g: 0.2, sugar_g: 2, sodium_mg: 17, potassium_mg: 926, processing: WH, refined_carbs: false },
      { name: 'Sweet potato, baked', unit: 'potato', grams: 114, calories: 103, protein_g: 2.3, carbs_g: 24, fat_g: 0.2, sugar_g: 7, sodium_mg: 41, potassium_mg: 542, processing: WH, refined_carbs: false },
      { name: 'Can of tuna, drained', unit: 'can', grams: 142, calories: 191, protein_g: 42, carbs_g: 0, fat_g: 1.4, sugar_g: 0, sodium_mg: 560, potassium_mg: 401, processing: PR, refined_carbs: false },
    ],
  },
  {
    id: 'mcdonalds',
    name: "McDonald's",
    kind: 'restaurant',
    note: 'Canadian menu',
    items: [
      { name: 'Junior Chicken', unit: 'sandwich', grams: 148, calories: 380, protein_g: 15, carbs_g: 38, fat_g: 18, sugar_g: 4, sodium_mg: 690, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'McChicken', unit: 'sandwich', grams: 174, calories: 480, protein_g: 17, carbs_g: 45, fat_g: 26, sugar_g: 5, sodium_mg: 830, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Big Mac', unit: 'burger', grams: 219, calories: 580, protein_g: 25, carbs_g: 46, fat_g: 33, sugar_g: 9, sodium_mg: 1010, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Quarter Pounder with Cheese', unit: 'burger', grams: 202, calories: 520, protein_g: 30, carbs_g: 41, fat_g: 26, sugar_g: 10, sodium_mg: 1110, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Double Quarter Pounder with Cheese', unit: 'burger', grams: 283, calories: 740, protein_g: 48, carbs_g: 42, fat_g: 42, sugar_g: 10, sodium_mg: 1360, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Cheeseburger', unit: 'burger', grams: 114, calories: 300, protein_g: 15, carbs_g: 32, fat_g: 13, sugar_g: 7, sodium_mg: 700, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Hamburger', unit: 'burger', grams: 100, calories: 250, protein_g: 12, carbs_g: 31, fat_g: 9, sugar_g: 6, sodium_mg: 480, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'McDouble', unit: 'burger', grams: 151, calories: 400, protein_g: 22, carbs_g: 33, fat_g: 20, sugar_g: 7, sodium_mg: 850, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Filet-O-Fish', unit: 'sandwich', grams: 142, calories: 390, protein_g: 16, carbs_g: 39, fat_g: 19, sugar_g: 5, sodium_mg: 580, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'McNuggets, 6 piece', unit: 'order', grams: 100, calories: 260, protein_g: 15, carbs_g: 16, fat_g: 16, sugar_g: 0, sodium_mg: 500, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'McNuggets, 10 piece', unit: 'order', grams: 167, calories: 440, protein_g: 24, carbs_g: 26, fat_g: 27, sugar_g: 0, sodium_mg: 830, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Fries, small', unit: 'order', grams: 71, calories: 230, protein_g: 3, carbs_g: 30, fat_g: 11, sugar_g: 0, sodium_mg: 190, potassium_mg: 400, processing: UP, refined_carbs: true },
      { name: 'Fries, medium', unit: 'order', grams: 111, calories: 350, protein_g: 4, carbs_g: 45, fat_g: 17, sugar_g: 0, sodium_mg: 290, potassium_mg: 620, processing: UP, refined_carbs: true },
      { name: 'Fries, large', unit: 'order', grams: 154, calories: 490, protein_g: 6, carbs_g: 63, fat_g: 23, sugar_g: 0, sodium_mg: 400, potassium_mg: 860, processing: UP, refined_carbs: true },
      { name: 'Egg McMuffin', unit: 'sandwich', grams: 136, calories: 300, protein_g: 17, carbs_g: 30, fat_g: 12, sugar_g: 3, sodium_mg: 730, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Sausage McMuffin with Egg', unit: 'sandwich', grams: 163, calories: 480, protein_g: 20, carbs_g: 30, fat_g: 31, sugar_g: 2, sodium_mg: 830, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Hash Brown', unit: 'piece', grams: 53, calories: 150, protein_g: 1, carbs_g: 16, fat_g: 9, sugar_g: 0, sodium_mg: 300, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Hazelnut McPop', unit: 'cup', grams: 200, calories: 330, protein_g: 6, carbs_g: 50, fat_g: 11, sugar_g: 41, sodium_mg: 135, potassium_mg: 0, processing: UP, refined_carbs: true, estimated: true },
      { name: 'Vanilla cone', unit: 'cone', grams: 105, calories: 200, protein_g: 5, carbs_g: 32, fat_g: 5, sugar_g: 25, sodium_mg: 90, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'McFlurry with Oreo', unit: 'regular', grams: 285, calories: 580, protein_g: 13, carbs_g: 88, fat_g: 20, sugar_g: 68, sodium_mg: 300, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Coca-Cola, medium', unit: 'drink', grams: 450, calories: 190, protein_g: 0, carbs_g: 51, fat_g: 0, sugar_g: 51, sodium_mg: 15, potassium_mg: 0, processing: UP, refined_carbs: true },
    ],
  },
  {
    id: 'timhortons',
    name: 'Tim Hortons',
    kind: 'restaurant',
    items: [
      { name: 'Double Double, medium', unit: 'coffee', grams: 414, calories: 180, protein_g: 3, carbs_g: 24, fat_g: 8, sugar_g: 23, sodium_mg: 65, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Black coffee, medium', unit: 'coffee', grams: 414, calories: 5, protein_g: 0, carbs_g: 1, fat_g: 0, sugar_g: 0, sodium_mg: 5, potassium_mg: 116, processing: WH, refined_carbs: false },
      { name: 'French Vanilla, medium', unit: 'drink', grams: 414, calories: 250, protein_g: 3, carbs_g: 40, fat_g: 9, sugar_g: 32, sodium_mg: 260, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Iced Capp, small', unit: 'drink', grams: 295, calories: 290, protein_g: 3, carbs_g: 44, fat_g: 11, sugar_g: 39, sodium_mg: 65, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Iced Capp, medium', unit: 'drink', grams: 414, calories: 400, protein_g: 4, carbs_g: 60, fat_g: 16, sugar_g: 54, sodium_mg: 90, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Iced Capp, large', unit: 'drink', grams: 591, calories: 570, protein_g: 6, carbs_g: 86, fat_g: 23, sugar_g: 77, sodium_mg: 130, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Oreo Iced Capp, small', unit: 'drink', grams: 310, calories: 400, protein_g: 4, carbs_g: 58, fat_g: 16, sugar_g: 45, sodium_mg: 150, potassium_mg: 0, processing: UP, refined_carbs: true, estimated: true },
      { name: 'Oreo Iced Capp, medium', unit: 'drink', grams: 435, calories: 530, protein_g: 6, carbs_g: 77, fat_g: 21, sugar_g: 60, sodium_mg: 200, potassium_mg: 0, processing: UP, refined_carbs: true, estimated: true },
      { name: 'Oreo Iced Capp, large', unit: 'drink', grams: 620, calories: 730, protein_g: 8, carbs_g: 107, fat_g: 30, sugar_g: 84, sodium_mg: 280, potassium_mg: 0, processing: UP, refined_carbs: true, estimated: true },
      { name: 'Mocha Iced Capp, small', unit: 'drink', grams: 305, calories: 330, protein_g: 3, carbs_g: 51, fat_g: 12, sugar_g: 44, sodium_mg: 95, potassium_mg: 0, processing: UP, refined_carbs: true, estimated: true },
      { name: 'Mocha Iced Capp, medium', unit: 'drink', grams: 425, calories: 450, protein_g: 5, carbs_g: 69, fat_g: 17, sugar_g: 60, sodium_mg: 130, potassium_mg: 0, processing: UP, refined_carbs: true, estimated: true },
      { name: 'Mocha Iced Capp, large', unit: 'drink', grams: 600, calories: 630, protein_g: 7, carbs_g: 97, fat_g: 24, sugar_g: 85, sodium_mg: 180, potassium_mg: 0, processing: UP, refined_carbs: true, estimated: true },
      { name: 'Boston Cream donut', unit: 'donut', grams: 76, calories: 250, protein_g: 4, carbs_g: 34, fat_g: 11, sugar_g: 14, sodium_mg: 240, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Honey Dip donut', unit: 'donut', grams: 66, calories: 230, protein_g: 4, carbs_g: 33, fat_g: 9, sugar_g: 13, sodium_mg: 240, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Chocolate chip muffin', unit: 'muffin', grams: 113, calories: 430, protein_g: 6, carbs_g: 60, fat_g: 19, sugar_g: 32, sodium_mg: 450, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Bagel BELT', unit: 'sandwich', grams: 213, calories: 520, protein_g: 22, carbs_g: 58, fat_g: 22, sugar_g: 7, sodium_mg: 1080, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Farmer’s Wrap, sausage', unit: 'wrap', grams: 180, calories: 470, protein_g: 19, carbs_g: 38, fat_g: 27, sugar_g: 3, sodium_mg: 1000, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Everything Bagel', unit: 'bagel', grams: 105, calories: 300, protein_g: 11, carbs_g: 57, fat_g: 4, sugar_g: 5, sodium_mg: 570, potassium_mg: 0, processing: PR, refined_carbs: true },
      { name: 'Everything Bagel with cream cheese', unit: 'bagel', grams: 140, calories: 410, protein_g: 13, carbs_g: 59, fat_g: 14, sugar_g: 7, sodium_mg: 675, potassium_mg: 0, processing: PR, refined_carbs: true },
      { name: 'Cream cheese spread', unit: 'portion', grams: 35, calories: 110, protein_g: 2, carbs_g: 2, fat_g: 10, sugar_g: 2, sodium_mg: 105, potassium_mg: 0, processing: PR, refined_carbs: false },
      { name: 'Cheese Flatbread Pizza', unit: 'flatbread', grams: 150, calories: 370, protein_g: 17, carbs_g: 44, fat_g: 14, sugar_g: 4, sodium_mg: 790, potassium_mg: 0, processing: UP, refined_carbs: true, estimated: true },
      { name: 'Chicken Noodle Soup', unit: 'bowl', grams: 284, calories: 110, protein_g: 5, carbs_g: 18, fat_g: 2, sugar_g: 2, sodium_mg: 700, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Timbit, assorted', unit: 'timbit', grams: 20, calories: 70, protein_g: 1, carbs_g: 10, fat_g: 3, sugar_g: 4, sodium_mg: 75, potassium_mg: 0, processing: UP, refined_carbs: true },
    ],
  },
  {
    id: 'subway',
    name: 'Subway',
    kind: 'restaurant',
    note: '6-inch on white unless noted',
    items: [
      { name: 'Turkey Breast, 6 inch', unit: 'sub', grams: 219, calories: 280, protein_g: 18, carbs_g: 46, fat_g: 3.5, sugar_g: 7, sodium_mg: 760, potassium_mg: 0, processing: PR, refined_carbs: true },
      { name: 'Chicken Teriyaki, 6 inch', unit: 'sub', grams: 260, calories: 370, protein_g: 26, carbs_g: 59, fat_g: 4.5, sugar_g: 17, sodium_mg: 800, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Italian B.M.T., 6 inch', unit: 'sub', grams: 234, calories: 410, protein_g: 20, carbs_g: 44, fat_g: 17, sugar_g: 8, sodium_mg: 1260, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Steak and Cheese, 6 inch', unit: 'sub', grams: 250, calories: 380, protein_g: 26, carbs_g: 45, fat_g: 10, sugar_g: 8, sodium_mg: 900, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Meatball Marinara, 6 inch', unit: 'sub', grams: 296, calories: 460, protein_g: 20, carbs_g: 59, fat_g: 17, sugar_g: 12, sodium_mg: 1010, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Veggie Delite, 6 inch', unit: 'sub', grams: 165, calories: 200, protein_g: 8, carbs_g: 40, fat_g: 2, sugar_g: 6, sodium_mg: 340, potassium_mg: 0, processing: PR, refined_carbs: true },
      { name: 'Footlong Turkey Breast', unit: 'sub', grams: 438, calories: 560, protein_g: 36, carbs_g: 92, fat_g: 7, sugar_g: 14, sodium_mg: 1520, potassium_mg: 0, processing: PR, refined_carbs: true },
    ],
  },
  {
    id: 'aw',
    name: 'A&W',
    kind: 'restaurant',
    items: [
      { name: 'Teen Burger', unit: 'burger', grams: 253, calories: 640, protein_g: 30, carbs_g: 42, fat_g: 39, sugar_g: 9, sodium_mg: 1080, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Mama Burger', unit: 'burger', grams: 179, calories: 450, protein_g: 21, carbs_g: 39, fat_g: 24, sugar_g: 8, sodium_mg: 700, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Chubby Chicken Burger', unit: 'burger', grams: 205, calories: 570, protein_g: 25, carbs_g: 47, fat_g: 31, sugar_g: 6, sodium_mg: 1030, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Bacon & Egger', unit: 'sandwich', grams: 148, calories: 380, protein_g: 18, carbs_g: 33, fat_g: 19, sugar_g: 4, sodium_mg: 810, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Onion Rings, regular', unit: 'order', grams: 105, calories: 350, protein_g: 4, carbs_g: 41, fat_g: 19, sugar_g: 4, sodium_mg: 640, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Sweet Potato Fries', unit: 'order', grams: 113, calories: 380, protein_g: 3, carbs_g: 45, fat_g: 20, sugar_g: 8, sodium_mg: 560, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Root Beer, medium', unit: 'drink', grams: 473, calories: 220, protein_g: 0, carbs_g: 58, fat_g: 0, sugar_g: 58, sodium_mg: 55, potassium_mg: 0, processing: UP, refined_carbs: true },
    ],
  },
  {
    // Canadian menu: the nutrition panel on each item's page at order.wendys.com/ca (read 2026-11-13).
    // Potassium is published as % Daily Value; converted with Canada's 3400 mg DV, rounded to 10 mg.
    // Wendy's Canada publishes no serving weights, so grams are approximate (they only matter if you
    // edit a portion by weight). Medium fries and the small Frosty aren't shown online in Canada;
    // those two keep the earlier figures.
    id: 'wendys',
    name: "Wendy's",
    kind: 'restaurant',
    items: [
      { name: 'Dave’s Single', unit: 'burger', grams: 227, calories: 560, protein_g: 29, carbs_g: 35, fat_g: 34, sugar_g: 7, sodium_mg: 1120, potassium_mg: 440, processing: UP, refined_carbs: true },
      { name: 'Dave’s Double', unit: 'burger', grams: 330, calories: 810, protein_g: 49, carbs_g: 35, fat_g: 53, sugar_g: 7, sodium_mg: 1320, potassium_mg: 750, processing: UP, refined_carbs: true },
      { name: 'Baconator', unit: 'burger', grams: 328, calories: 900, protein_g: 58, carbs_g: 34, fat_g: 59, sugar_g: 7, sodium_mg: 1540, potassium_mg: 750, processing: UP, refined_carbs: true },
      { name: 'Junior Bacon Cheeseburger', unit: 'burger', grams: 155, calories: 370, protein_g: 19, carbs_g: 25, fat_g: 22, sugar_g: 5, sodium_mg: 660, potassium_mg: 270, processing: UP, refined_carbs: true },
      { name: 'Spicy Chicken Sandwich', unit: 'sandwich', grams: 225, calories: 450, protein_g: 24, carbs_g: 45, fat_g: 20, sugar_g: 5, sodium_mg: 1110, potassium_mg: 370, processing: UP, refined_carbs: true },
      { name: 'Classic Chicken Sandwich', unit: 'sandwich', grams: 225, calories: 460, protein_g: 24, carbs_g: 46, fat_g: 21, sugar_g: 5, sodium_mg: 1320, potassium_mg: 410, processing: UP, refined_carbs: true },
      { name: 'Chicken Nuggets, 10 piece', unit: 'order', grams: 150, calories: 320, protein_g: 18, carbs_g: 21, fat_g: 18, sugar_g: 1, sodium_mg: 880, potassium_mg: 310, processing: UP, refined_carbs: true },
      { name: 'Fries, kids', unit: 'order', grams: 85, calories: 260, protein_g: 4, carbs_g: 35, fat_g: 12, sugar_g: 0, sodium_mg: 380, potassium_mg: 610, processing: UP, refined_carbs: true },
      { name: 'Fries, medium', unit: 'order', grams: 130, calories: 350, protein_g: 5, carbs_g: 47, fat_g: 16, sugar_g: 0, sodium_mg: 400, potassium_mg: 720, processing: UP, refined_carbs: true },
      { name: 'Poutine, small', unit: 'order', grams: 170, calories: 330, protein_g: 11, carbs_g: 32, fat_g: 18, sugar_g: 0, sodium_mg: 800, potassium_mg: 510, processing: UP, refined_carbs: true },
      { name: 'Chili, small', unit: 'bowl', grams: 227, calories: 230, protein_g: 18, carbs_g: 14, fat_g: 11, sugar_g: 5, sodium_mg: 870, potassium_mg: 480, processing: PR, refined_carbs: false },
      { name: 'Baked potato, plain', unit: 'potato', grams: 285, calories: 260, protein_g: 7, carbs_g: 60, fat_g: 0.4, sugar_g: 3, sodium_mg: 30, potassium_mg: 1530, processing: WH, refined_carbs: false },
      { name: 'Frosty, junior chocolate', unit: 'cup', grams: 170, calories: 190, protein_g: 5, carbs_g: 31, fat_g: 6, sugar_g: 27, sodium_mg: 105, potassium_mg: 270, processing: UP, refined_carbs: true },
      { name: 'Frosty, small', unit: 'cup', grams: 227, calories: 340, protein_g: 8, carbs_g: 56, fat_g: 9, sugar_g: 45, sodium_mg: 200, potassium_mg: 0, processing: UP, refined_carbs: true },
    ],
  },
  {
    id: 'burgerking',
    name: 'Burger King',
    kind: 'restaurant',
    items: [
      { name: 'Whopper', unit: 'burger', grams: 270, calories: 670, protein_g: 28, carbs_g: 50, fat_g: 40, sugar_g: 11, sodium_mg: 1020, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Whopper with Cheese', unit: 'burger', grams: 297, calories: 770, protein_g: 33, carbs_g: 52, fat_g: 48, sugar_g: 12, sodium_mg: 1420, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Bacon King', unit: 'burger', grams: 344, calories: 1150, protein_g: 61, carbs_g: 49, fat_g: 79, sugar_g: 11, sodium_mg: 2150, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Chicken Fries, 9 piece', unit: 'order', grams: 114, calories: 280, protein_g: 15, carbs_g: 21, fat_g: 15, sugar_g: 0, sodium_mg: 800, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Onion Rings, medium', unit: 'order', grams: 91, calories: 400, protein_g: 5, carbs_g: 50, fat_g: 20, sugar_g: 6, sodium_mg: 640, potassium_mg: 0, processing: UP, refined_carbs: true },
    ],
  },
  {
    id: 'kfc',
    name: 'KFC',
    kind: 'restaurant',
    items: [
      { name: 'Original Recipe chicken breast', unit: 'piece', grams: 161, calories: 390, protein_g: 39, carbs_g: 11, fat_g: 21, sugar_g: 0, sodium_mg: 1190, potassium_mg: 0, processing: UP, refined_carbs: false },
      { name: 'Original Recipe drumstick', unit: 'piece', grams: 59, calories: 130, protein_g: 12, carbs_g: 4, fat_g: 8, sugar_g: 0, sodium_mg: 350, potassium_mg: 0, processing: UP, refined_carbs: false },
      { name: 'Popcorn Chicken, individual', unit: 'order', grams: 114, calories: 400, protein_g: 21, carbs_g: 27, fat_g: 23, sugar_g: 0, sodium_mg: 1140, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Zinger Burger (Zinger Sandwich)', unit: 'burger', grams: 210, calories: 450, protein_g: 25, carbs_g: 44, fat_g: 20, sugar_g: 5, sodium_mg: 1000, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Popcorn Chicken Go Bucket', unit: 'bucket', grams: 215, calories: 470, protein_g: 20, carbs_g: 45, fat_g: 24, sugar_g: 1, sodium_mg: 1200, potassium_mg: 0, processing: UP, refined_carbs: true, estimated: true },
      { name: 'Popcorn Chicken Poutine', unit: 'order', grams: 340, calories: 700, protein_g: 26, carbs_g: 61, fat_g: 39, sugar_g: 3, sodium_mg: 1900, potassium_mg: 0, processing: UP, refined_carbs: true },
    ],
  },
  {
    id: 'tacobell',
    name: 'Taco Bell',
    kind: 'restaurant',
    items: [
      { name: 'Crunchy Taco', unit: 'taco', grams: 78, calories: 170, protein_g: 8, carbs_g: 13, fat_g: 10, sugar_g: 1, sodium_mg: 300, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Soft Taco, beef', unit: 'taco', grams: 99, calories: 180, protein_g: 9, carbs_g: 18, fat_g: 9, sugar_g: 2, sodium_mg: 490, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Crunchwrap Supreme', unit: 'wrap', grams: 254, calories: 530, protein_g: 16, carbs_g: 71, fat_g: 21, sugar_g: 6, sodium_mg: 1200, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Quesadilla, chicken', unit: 'quesadilla', grams: 184, calories: 510, protein_g: 26, carbs_g: 37, fat_g: 28, sugar_g: 3, sodium_mg: 1240, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Bean Burrito', unit: 'burrito', grams: 198, calories: 350, protein_g: 13, carbs_g: 54, fat_g: 9, sugar_g: 3, sodium_mg: 1000, potassium_mg: 0, processing: PR, refined_carbs: true },
    ],
  },
  {
    id: 'starbucks',
    name: 'Starbucks',
    kind: 'restaurant',
    note: 'Grande unless noted',
    items: [
      { name: 'Caffè Latte, grande', unit: 'drink', grams: 473, calories: 190, protein_g: 13, carbs_g: 19, fat_g: 7, sugar_g: 18, sodium_mg: 170, potassium_mg: 570, processing: PR, refined_carbs: false },
      { name: 'Caramel Macchiato, grande', unit: 'drink', grams: 473, calories: 250, protein_g: 10, carbs_g: 35, fat_g: 7, sugar_g: 33, sodium_mg: 150, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Americano, grande', unit: 'drink', grams: 473, calories: 15, protein_g: 1, carbs_g: 2, fat_g: 0, sugar_g: 0, sodium_mg: 10, potassium_mg: 200, processing: WH, refined_carbs: false },
      { name: 'Frappuccino, caramel grande', unit: 'drink', grams: 473, calories: 380, protein_g: 5, carbs_g: 55, fat_g: 16, sugar_g: 54, sodium_mg: 250, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Cold Brew, grande', unit: 'drink', grams: 473, calories: 5, protein_g: 0, carbs_g: 0, fat_g: 0, sugar_g: 0, sodium_mg: 10, potassium_mg: 130, processing: WH, refined_carbs: false },
    ],
  },
  {
    // Mary Brown's "Nutritional Information" PDF (July 2026), linked from marybrowns.com/menu.
    // Rows whose calories don't match their own fat, carbs and protein, or with impossible values
    // (tenders listing 5,260 mg sodium, wings, apple pie), are left out rather than copied.
    id: 'marybrowns',
    name: "Mary Brown's",
    kind: 'restaurant',
    items: [
      { name: 'Big Mary', unit: 'sandwich', grams: 249, calories: 596, protein_g: 33, carbs_g: 44.3, fat_g: 31.7, sugar_g: 3.5, sodium_mg: 655, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Spicy Big Mary', unit: 'sandwich', grams: 250, calories: 598, protein_g: 33, carbs_g: 45.6, fat_g: 31, sugar_g: 3.5, sodium_mg: 802, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Buffalo Mary', unit: 'sandwich', grams: 320, calories: 700, protein_g: 35, carbs_g: 65, fat_g: 31, sugar_g: 25, sodium_mg: 1560, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Mini Mary', unit: 'sandwich', grams: 106, calories: 355, protein_g: 10.3, carbs_g: 21.2, fat_g: 25.6, sugar_g: 2.2, sodium_mg: 348, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Chicken thigh', unit: 'piece', grams: 133, calories: 240, protein_g: 19, carbs_g: 4, fat_g: 16, sugar_g: 0, sodium_mg: 430, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Chicken side breast', unit: 'piece', grams: 172, calories: 241, protein_g: 32, carbs_g: 2, fat_g: 12, sugar_g: 0, sodium_mg: 570, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Chicken centre breast', unit: 'piece', grams: 170, calories: 330, protein_g: 39, carbs_g: 7, fat_g: 16, sugar_g: 0, sodium_mg: 820, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Chicken drumstick', unit: 'piece', grams: 70, calories: 90, protein_g: 11, carbs_g: 1, fat_g: 5, sugar_g: 0, sodium_mg: 250, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Chicken wing', unit: 'piece', grams: 86, calories: 160, protein_g: 14, carbs_g: 4, fat_g: 10, sugar_g: 0, sodium_mg: 370, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Chicken Pop-ins, regular', unit: 'order', grams: 181, calories: 302, protein_g: 36.5, carbs_g: 19.4, fat_g: 7.7, sugar_g: 0.2, sodium_mg: 892, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Taters, small', unit: 'order', grams: 199, calories: 470, protein_g: 9.4, carbs_g: 63, fat_g: 24.5, sugar_g: 1.9, sodium_mg: 611, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Taters, medium', unit: 'order', grams: 510, calories: 1209, protein_g: 24.2, carbs_g: 162, fat_g: 62.9, sugar_g: 4.8, sodium_mg: 1571, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Fries, small', unit: 'order', grams: 156, calories: 324, protein_g: 2.3, carbs_g: 35.6, fat_g: 21.4, sugar_g: 1.1, sodium_mg: 663, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Fries, medium', unit: 'order', grams: 343, calories: 710, protein_g: 5.1, carbs_g: 78.3, fat_g: 46.9, sugar_g: 2.5, sodium_mg: 1459, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Taters Poutine', unit: 'order', grams: 372, calories: 726, protein_g: 24.7, carbs_g: 72.3, fat_g: 41.9, sugar_g: 2.9, sodium_mg: 1648, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Fries Poutine', unit: 'order', grams: 372, calories: 668, protein_g: 18.2, carbs_g: 54.6, fat_g: 44.7, sugar_g: 2.6, sodium_mg: 1881, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Coleslaw, small', unit: 'cup', grams: 108, calories: 122, protein_g: 0.2, carbs_g: 11.4, fat_g: 8.3, sugar_g: 8.3, sodium_mg: 296, potassium_mg: 0, processing: PR, refined_carbs: true },
      { name: 'Mashed potatoes', unit: 'cup', grams: 255, calories: 152, protein_g: 3.5, carbs_g: 30.3, fat_g: 2.5, sugar_g: 0.4, sodium_mg: 743, potassium_mg: 0, processing: PR, refined_carbs: false },
      { name: 'Gravy, small', unit: 'cup', grams: 115, calories: 37, protein_g: 1, carbs_g: 7.2, fat_g: 0.5, sugar_g: 0.8, sodium_mg: 625, potassium_mg: 0, processing: UP, refined_carbs: true },
    ],
  },
  {
    // Booster Juice Nutrition Guide (September 2026), linked from boosterjuice.com. Drinks are sold by
    // volume; grams use 1.05 g/mL for smoothies and 1.04 for juice (the app's liquid densities).
    // Bowls have no published weight, so their grams are approximate.
    id: 'boosterjuice',
    name: 'Booster Juice',
    kind: 'restaurant',
    note: 'Regular 710 mL unless noted',
    items: [
      { name: 'Strawberry Sunshine', unit: 'regular', grams: 746, calories: 410, protein_g: 4, carbs_g: 97, fat_g: 1, sugar_g: 76, sodium_mg: 50, potassium_mg: 700, processing: PR, refined_carbs: true },
      { name: 'Strawberry Sunshine, snack size', unit: 'snack', grams: 373, calories: 210, protein_g: 2, carbs_g: 48, fat_g: 0.5, sugar_g: 38, sodium_mg: 25, potassium_mg: 350, processing: PR, refined_carbs: true },
      { name: 'Mango Hurricane', unit: 'regular', grams: 746, calories: 360, protein_g: 3, carbs_g: 84, fat_g: 1, sugar_g: 73, sodium_mg: 50, potassium_mg: 500, processing: PR, refined_carbs: true },
      { name: 'Very Berry', unit: 'regular', grams: 746, calories: 390, protein_g: 3, carbs_g: 89, fat_g: 1.5, sugar_g: 75, sodium_mg: 65, potassium_mg: 350, processing: PR, refined_carbs: true },
      { name: 'Pirates Nectar', unit: 'regular', grams: 746, calories: 410, protein_g: 4, carbs_g: 100, fat_g: 1, sugar_g: 86, sodium_mg: 50, potassium_mg: 500, processing: PR, refined_carbs: true },
      { name: 'Tropical Tornado', unit: 'regular', grams: 746, calories: 440, protein_g: 4, carbs_g: 104, fat_g: 1, sugar_g: 83, sodium_mg: 35, potassium_mg: 700, processing: PR, refined_carbs: true },
      { name: 'Funky Monkey', unit: 'regular', grams: 746, calories: 520, protein_g: 6, carbs_g: 116, fat_g: 6, sugar_g: 81, sodium_mg: 250, potassium_mg: 1000, processing: PR, refined_carbs: true },
      { name: 'Bananas-A-Whey', unit: 'regular', grams: 746, calories: 470, protein_g: 28, carbs_g: 88, fat_g: 3.5, sugar_g: 59, sodium_mg: 260, potassium_mg: 800, processing: PR, refined_carbs: true },
      { name: 'Ripped Berry', unit: 'regular', grams: 746, calories: 470, protein_g: 29, carbs_g: 84, fat_g: 3.5, sugar_g: 64, sodium_mg: 290, potassium_mg: 550, processing: PR, refined_carbs: true },
      { name: 'Strawberry Storm', unit: 'regular', grams: 746, calories: 390, protein_g: 23, carbs_g: 70, fat_g: 3, sugar_g: 51, sodium_mg: 210, potassium_mg: 600, processing: PR, refined_carbs: true },
      { name: 'Pomegranate Punch', unit: 'regular', grams: 746, calories: 450, protein_g: 23, carbs_g: 87, fat_g: 2.5, sugar_g: 63, sodium_mg: 180, potassium_mg: 600, processing: PR, refined_carbs: true },
      { name: 'Nuttin’ Better', unit: 'regular', grams: 746, calories: 770, protein_g: 39, carbs_g: 100, fat_g: 27, sugar_g: 66, sodium_mg: 400, potassium_mg: 800, processing: PR, refined_carbs: true },
      { name: 'High Impact Açaí', unit: 'regular', grams: 746, calories: 630, protein_g: 28, carbs_g: 119, fat_g: 7, sugar_g: 92, sodium_mg: 290, potassium_mg: 700, processing: PR, refined_carbs: true },
      { name: 'Açaí Avalanche', unit: 'regular', grams: 746, calories: 470, protein_g: 26, carbs_g: 80, fat_g: 6, sugar_g: 60, sodium_mg: 230, potassium_mg: 450, processing: PR, refined_carbs: true },
      { name: 'Mind Over Matcha', unit: 'regular', grams: 746, calories: 440, protein_g: 31, carbs_g: 63, fat_g: 8, sugar_g: 43, sodium_mg: 360, potassium_mg: 600, processing: PR, refined_carbs: true },
      { name: 'Orange juice, large', unit: 'large', grams: 738, calories: 320, protein_g: 5, carbs_g: 74, fat_g: 1.5, sugar_g: 60, sodium_mg: 5, potassium_mg: 1450, processing: PR, refined_carbs: true },
      { name: 'The Busy Bee Açaí Bowl', unit: 'bowl', grams: 400, calories: 630, protein_g: 12, carbs_g: 97, fat_g: 22, sugar_g: 56, sodium_mg: 50, potassium_mg: 550, processing: PR, refined_carbs: true },
      { name: 'The PB & A Açaí Bowl', unit: 'bowl', grams: 400, calories: 570, protein_g: 13, carbs_g: 88, fat_g: 19, sugar_g: 48, sodium_mg: 65, potassium_mg: 550, processing: PR, refined_carbs: true },
    ],
  },
  {
    // Pizza Hut Canada "Nutritional & Allergen" PDF (November 2026), linked from pizzahut.ca/nutrition.
    // Pan crust only: the guide's Thin 'N Crispy rows for these pizzas list calories that don't match
    // their own fat, carbs and protein, so they're left out.
    id: 'pizzahut',
    name: 'Pizza Hut',
    kind: 'restaurant',
    note: 'Canadian menu · pan crust, per slice',
    items: [
      { name: 'Pepperoni, medium pan slice', unit: 'slice', grams: 85, calories: 320, protein_g: 12, carbs_g: 29, fat_g: 12, sugar_g: 1, sodium_mg: 360, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Pepperoni, large pan slice', unit: 'slice', grams: 79, calories: 300, protein_g: 11, carbs_g: 27, fat_g: 12, sugar_g: 1, sodium_mg: 340, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Cheese, medium pan slice', unit: 'slice', grams: 85, calories: 260, protein_g: 12, carbs_g: 30, fat_g: 11, sugar_g: 1, sodium_mg: 330, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Cheese, large pan slice', unit: 'slice', grams: 79, calories: 240, protein_g: 12, carbs_g: 27, fat_g: 10, sugar_g: 1, sodium_mg: 310, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Meat Lover’s, medium pan slice', unit: 'slice', grams: 102, calories: 320, protein_g: 15, carbs_g: 30, fat_g: 15, sugar_g: 1, sodium_mg: 500, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Meat Lover’s, large pan slice', unit: 'slice', grams: 96, calories: 300, protein_g: 14, carbs_g: 28, fat_g: 15, sugar_g: 1, sodium_mg: 470, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Supreme Lover’s, medium pan slice', unit: 'slice', grams: 104, calories: 330, protein_g: 15, carbs_g: 30, fat_g: 14, sugar_g: 1, sodium_mg: 450, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Hawaiian, medium pan slice', unit: 'slice', grams: 101, calories: 280, protein_g: 14, carbs_g: 32, fat_g: 11, sugar_g: 3, sodium_mg: 390, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Cheese Personal Pan Pizza, 6 inch', unit: 'pizza', grams: 195, calories: 610, protein_g: 28, carbs_g: 72, fat_g: 25, sugar_g: 2, sodium_mg: 700, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Pepperoni Personal Pan Pizza, 6 inch', unit: 'pizza', grams: 206, calories: 720, protein_g: 25, carbs_g: 71, fat_g: 26, sugar_g: 2, sodium_mg: 760, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Traditional wing, no sauce', unit: 'wing', grams: 16, calories: 40, protein_g: 4, carbs_g: 0, fat_g: 3, sugar_g: 0, sodium_mg: 126, potassium_mg: 0, processing: UP, refined_carbs: false },
      { name: 'Honey BBQ sauce, per wing', unit: 'serving', grams: 14, calories: 35, protein_g: 0, carbs_g: 8, fat_g: 0, sugar_g: 7, sodium_mg: 128, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Boneless bite, no sauce', unit: 'piece', grams: 21, calories: 60, protein_g: 3, carbs_g: 5, fat_g: 4, sugar_g: 0, sodium_mg: 196, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Breadstick', unit: 'piece', grams: 46, calories: 190, protein_g: 4, carbs_g: 22, fat_g: 10, sugar_g: 0, sodium_mg: 150, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'French fries, medium', unit: 'order', grams: 311, calories: 940, protein_g: 8, carbs_g: 121, fat_g: 47, sugar_g: 0, sodium_mg: 2120, potassium_mg: 0, processing: UP, refined_carbs: true },
      { name: 'Poutine', unit: 'order', grams: 596, calories: 1330, protein_g: 26, carbs_g: 146, fat_g: 70, sugar_g: 1, sodium_mg: 3780, potassium_mg: 0, processing: UP, refined_carbs: true },
    ],
  },
];

/** Turns a library entry plus a count into a normal FoodItem. */
export function libraryItemToFood(item: LibraryItem, count: number): FoodItem {
  const n = count > 0 ? count : 1;
  if (item.recipe) {
    const food = recipeFood(item.recipe, item.grams * n);
    return n === 1 ? food : { ...food, name: n + ' × ' + food.name };
  }
  const round1 = (v: number) => Math.round(v * n * 10) / 10;
  return {
    name: count === 1 ? item.name : `${count} × ${item.name}`,
    estimated_grams: Math.round(item.grams * n),
    calories: Math.round(item.calories * n),
    protein_g: round1(item.protein_g),
    carbs_g: round1(item.carbs_g),
    fat_g: round1(item.fat_g),
    sugar_g: round1(item.sugar_g),
    sodium_mg: Math.round(item.sodium_mg * n),
    potassium_mg: Math.round(item.potassium_mg * n),
    processing: item.processing,
    refined_carbs: item.refined_carbs,
    // Shares are fractions of the item's grams, so they hold for any count.
    ...(item.usdaParts ? { usda_parts: item.usdaParts } : null),
  };
}

/** The foods to put on the card: one for most entries, and each dish on it for a plate (pav bhaji, a thali). */
export function libraryItemToFoods(item: LibraryItem, count: number): FoodItem[] {
  return plateItems(libraryItemToFood(item, count));
}

// Attach each item's curated USDA match, keyed "<source id>/<item name>".
for (const source of FOOD_SOURCES) {
  for (const item of source.items) item.usdaParts = LIBRARY_USDA[`${source.id}/${item.name}`];
}

// Append so the existing lib-N ids of menu and coaching entries stay stable.
const tiers = { gujarati: 'Gujarati', north: 'North Indian', punjabi: 'Punjabi', more: 'More Indian' };
for (const [tier, name] of Object.entries(tiers)) {
  const items = recipes.filter(d => ('tier' in d ? d.tier : 'gujarati') === tier).map(recipe => {
    const { unit, grams } = recipe.servings[0];
    const food = recipeFood(recipe, grams, 'normal');
    return {
      recipe, unit, grams, name: recipe.name, calories: food.calories, protein_g: food.protein_g,
      carbs_g: food.carbs_g, fat_g: food.fat_g, sugar_g: food.sugar_g ?? 0, sodium_mg: food.sodium_mg ?? 0,
      potassium_mg: food.potassium_mg ?? 0, processing: food.processing!, refined_carbs: !!food.refined_carbs,
      estimated: !!recipe.estimated,
    };
  });
  FOOD_SOURCES.push({ id: 'indian-' + tier, kind: 'basics', name, items,
    note: 'Home recipes · choose the portion and review the oil level.' });
}

/** Flat list for searching across every source at once. */
export const ALL_LIBRARY_ITEMS: { source: FoodSource; item: LibraryItem }[] = FOOD_SOURCES.flatMap(
  (source) => source.items.map((item) => ({ source, item })),
);

/**
 * The library item a logged food came from, recognised by its exact name
 * ("Big Mac", "2 × Large egg"). Names shared by two chains ("Fries, medium")
 * are ambiguous and return null rather than guess.
 */
export function libraryItemByLoggedName(name: string): { item: LibraryItem; count: number } | null {
  const m = name.match(/^(\d+(?:\.\d+)?) × (.+)$/);
  const base = m ? m[2] : name;
  const count = m ? parseFloat(m[1]) : 1;
  const hits = ALL_LIBRARY_ITEMS.filter((e) => e.item.name === base);
  return hits.length === 1 ? { item: hits[0].item, count } : null;
}

const foodIndex = ALL_LIBRARY_ITEMS.map(entry => ({
  entry,
  keys: [entry.item.name, ...(entry.item.recipe?.aliases ?? []), entry.source.name].map(foodKey),
}));

export function findLibraryItems(query: string, indianOnly = false, limit = 40) {
  const key = foodKey(query);
  if (!key) return [];
  const tokens = key.split(' ');
  const hits = foodIndex.filter(({ entry, keys }) => (!indianOnly || entry.item.recipe) &&
    (tokens.every(token => keys.some(k => k.includes(token))) ||
      keys.some(k => k.replace(/ /g, '').includes(tokens.join('')))));
  const exact = recipeNamed(query);
  const rank = ({ entry, keys }: typeof hits[number]) => exact && entry.item.recipe === exact ? 0 :
    keys.includes(key) ? 1 : keys.some(k => k.startsWith(key)) ? 2 : 3;
  return hits.sort((a, b) => rank(a) - rank(b)).slice(0, limit).map(h => h.entry);
}
