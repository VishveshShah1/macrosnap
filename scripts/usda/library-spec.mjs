// Hand-curated USDA matches for every menu-library item.
// Each part: [USDA food name, share of the item's grams, optional fill food name].
// "fill" supplies only the nutrients the primary food was never measured for.
const COFFEE = 'Beverages, coffee, brewed, prepared with tap water';
const ESPRESSO = 'Beverages, coffee, brewed, espresso, restaurant-prepared';
const CREAM = 'Cream, fluid, light (coffee cream or table cream)';
const SUGAR = 'Sugars, granulated';
const MILK2 = 'Milk, reduced fat, fluid, 2% milkfat, with added vitamin A and vitamin D';
const BACON = 'Pork, cured, bacon, pre-sliced, cooked, pan-fried';
const FRIES = 'Fast foods, potato, french fried in vegetable oil';
const NUGGETS = 'Chicken, nuggets, white meat, precooked, frozen, not reheated';
const CHICKEN_SANDWICH = 'Fast foods, chicken fillet sandwich, plain with pickles';
const SOFT_SERVE = 'Ice creams, vanilla, light, soft-serve';
const BAGEL = 'Bagels, plain, enriched, with calcium propionate (includes onion, poppy, sesame)';

export const SPEC = {
  basics: {
    'Large egg': [['Egg, whole, raw, fresh', 1]],
    'Egg white': [['Egg, white, raw, fresh', 1]],
    Banana: [['Bananas, raw', 1]],
    Apple: [["Apples, raw, with skin (Includes foods for USDA's Food Distribution Program)", 1]],
    Orange: [['Oranges, raw, all commercial varieties', 1]],
    Avocado: [['Avocados, raw, all commercial varieties', 1]],
    'Slice of white bread': [['Bread, white, commercially prepared (includes soft bread crumbs)', 1]],
    'Slice of whole wheat bread': [['Bread, whole-wheat, commercially prepared', 1]],
    'Bagel, plain': [[BAGEL, 1]],
    'Chicken breast, cooked': [['Chicken, broilers or fryers, breast, meat only, cooked, roasted', 1]],
    'Scoop of whey protein': [['Beverages, Protein powder whey based', 1, 'Beverages, Whey protein powder isolate']],
    'Cup of white rice, cooked': [['Rice, white, long-grain, regular, enriched, cooked', 1]],
    'Cup of oats, cooked': [['Cereals, oats, regular and quick, unenriched, cooked with water (includes boiling and microwaving), without salt', 1]],
    'Cup of milk, 2%': [[MILK2, 1]],
    'Greek yogurt, plain': [["Yogurt, Greek, plain, nonfat (Includes foods for USDA's Food Distribution Program)", 1]],
    'Tablespoon of peanut butter': [["Peanut butter, smooth style, with salt (Includes foods for USDA's Food Distribution Program)", 1]],
    'Tablespoon of olive oil': [['Oil, olive, salad or cooking', 1]],
    'Medium potato, baked': [['Potatoes, baked, flesh and skin, without salt', 1]],
    'Sweet potato, baked': [['Sweet potato, cooked, baked in skin, flesh, without salt', 1]],
    'Can of tuna, drained': [["Fish, tuna, light, canned in water, drained solids (Includes foods for USDA's Food Distribution Program)", 1]],
  },
  mcdonalds: {
    // Canadian Junior Chicken: breaded patty, mayo, lettuce on a bun — the McChicken's build.
    'Junior Chicken': [["McDONALD'S, McCHICKEN Sandwich", 1, CHICKEN_SANDWICH]],
    McChicken: [["McDONALD'S, McCHICKEN Sandwich", 1, CHICKEN_SANDWICH]],
    'Big Mac': [["McDONALD'S, BIG MAC", 1, 'Fast foods, cheeseburger; double, regular patty; double decker bun with condiments and special sauce']],
    'Quarter Pounder with Cheese': [["McDONALD'S, QUARTER POUNDER with Cheese", 1, 'Fast foods, cheeseburger; single, large patty; with condiments']],
    'Double Quarter Pounder with Cheese': [["McDONALD'S, DOUBLE QUARTER POUNDER with Cheese", 1, 'Fast Foods, cheeseburger; double, large patty; with condiments, vegetables and mayonnaise']],
    Cheeseburger: [["McDONALD'S, Cheeseburger", 1, 'Fast foods, cheeseburger; single, regular patty, with condiments']],
    Hamburger: [["McDONALD'S, Hamburger", 1, 'Fast foods, hamburger; single, regular patty; with condiments']],
    McDouble: [["McDONALD'S, Double Cheeseburger", 1, 'Fast foods, cheeseburger; double, regular patty; with condiments']],
    'Filet-O-Fish': [["McDONALD'S, FILET-O-FISH", 1, 'Fast foods, fish sandwich, with tartar sauce']],
    'McNuggets, 6 piece': [["McDONALD'S, Chicken McNUGGETS", 1, NUGGETS]],
    'McNuggets, 10 piece': [["McDONALD'S, Chicken McNUGGETS", 1, NUGGETS]],
    'Fries, small': [["McDONALD'S, french fries", 1, FRIES]],
    'Fries, medium': [["McDONALD'S, french fries", 1, FRIES]],
    'Fries, large': [["McDONALD'S, french fries", 1, FRIES]],
    'Egg McMuffin': [["McDONALD'S, Egg McMUFFIN", 1, 'Fast foods, english muffin, with egg, cheese, and canadian bacon']],
    'Sausage McMuffin with Egg': [["McDONALD'S, Sausage McMUFFIN with Egg", 1, 'Fast foods, english muffin, with egg, cheese, and sausage']],
    'Hash Brown': [["McDONALD'S, Hash Brown", 1, 'Fast foods, potatoes, hash browns, round pieces or patty']],
    // Filled, sugared dough balls; no USDA entry, so the closest filled doughnut.
    // Share scaled so energy matches the published calories (the listed grams run high).
    'Hazelnut McPop': [['Doughnuts, yeast-leavened, with creme filling', 0.46]],
    'Vanilla cone': [["McDONALD'S, Vanilla Reduced Fat Ice Cream Cone", 1, SOFT_SERVE]],
    'McFlurry with Oreo': [["McDONALD'S, McFLURRY with OREO cookies", 1, SOFT_SERVE]],
    'Coca-Cola, medium': [['Beverages, carbonated, cola, regular', 1]],
  },
  timhortons: {
    // Coffee + light cream + sugar, proportioned to the published calories.
    'Double Double, medium': [[COFFEE, 0.85], [CREAM, 0.12], [SUGAR, 0.035]],
    'Black coffee, medium': [[COFFEE, 1]],
    'French Vanilla, medium': [['Beverages, coffee, instant, vanilla, sweetened, decaffeinated, with non dairy creamer', 0.13]],
    'Iced Capp, small': [[COFFEE, 0.45], [CREAM, 0.25], [SUGAR, 0.12]],
    'Iced Capp, medium': [[COFFEE, 0.45], [CREAM, 0.25], [SUGAR, 0.12]],
    'Iced Capp, large': [[COFFEE, 0.45], [CREAM, 0.25], [SUGAR, 0.12]],
    'Oreo Iced Capp, small': [[COFFEE, 0.42], [CREAM, 0.23], [SUGAR, 0.11], ['Cookies, chocolate sandwich, with creme filling, regular', 0.05]],
    'Oreo Iced Capp, medium': [[COFFEE, 0.42], [CREAM, 0.23], [SUGAR, 0.11], ['Cookies, chocolate sandwich, with creme filling, regular', 0.05]],
    'Oreo Iced Capp, large': [[COFFEE, 0.42], [CREAM, 0.23], [SUGAR, 0.11], ['Cookies, chocolate sandwich, with creme filling, regular', 0.05]],
    'Mocha Iced Capp, small': [[COFFEE, 0.42], [CREAM, 0.23], [SUGAR, 0.09], ['Syrups, chocolate, fudge-type', 0.04]],
    'Mocha Iced Capp, medium': [[COFFEE, 0.42], [CREAM, 0.23], [SUGAR, 0.09], ['Syrups, chocolate, fudge-type', 0.04]],
    'Mocha Iced Capp, large': [[COFFEE, 0.42], [CREAM, 0.23], [SUGAR, 0.09], ['Syrups, chocolate, fudge-type', 0.04]],
    'Boston Cream donut': [['Doughnuts, yeast-leavened, with creme filling', 1]],
    'Honey Dip donut': [['Doughnuts, yeast-leavened, glazed, enriched (includes honey buns)', 1]],
    'Chocolate chip muffin': [['Muffins, blueberry, commercially prepared (Includes mini-muffins)', 0.85], ['Candies, semisweet chocolate', 0.12]],
    // Bacon, egg, lettuce, tomato on a bagel.
    'Bagel BELT': [[BAGEL, 0.46], ['Egg, whole, cooked, fried', 0.25], [BACON, 0.07], ['Lettuce, iceberg (includes crisphead types), raw', 0.05], ['Tomatoes, red, ripe, raw, year round average', 0.08]],
    'Farmer’s Wrap, sausage': [['Fast foods, breakfast burrito, with egg, cheese, and sausage', 1]],
    'Everything Bagel': [[BAGEL, 1]],
    'Everything Bagel with cream cheese': [[BAGEL, 0.75], ['Cheese, cream', 0.25]],
    'Cream cheese spread': [['Cheese, cream', 1]],
    'Cheese Flatbread Pizza': [['Pizza, cheese topping, thin crust, frozen, cooked', 1]],
    'Chicken Noodle Soup': [['Soup, chicken noodle, canned, prepared with equal volume water', 1]],
    'Timbit, assorted': [['Doughnuts, cake-type, plain, sugared or glazed', 1, 'Doughnuts, cake-type, plain (includes unsugared, old-fashioned)']],
  },
  subway: {
    'Turkey Breast, 6 inch': [['Fast foods, submarine sandwich, turkey breast on white bread with lettuce and tomato', 1]],
    'Chicken Teriyaki, 6 inch': [['Fast foods, submarine sandwich, sweet onion chicken teriyaki on white bread with lettuce, tomato and sweet onion sauce', 1]],
    'Italian B.M.T., 6 inch': [['Fast foods, submarine sandwich, cold cut on white bread with lettuce and tomato', 1]],
    'Steak and Cheese, 6 inch': [['Fast foods, submarine sandwich, steak and cheese on white bread with cheese, lettuce and tomato', 1]],
    'Meatball Marinara, 6 inch': [['Fast foods, submarine sandwich, meatball marinara on white bread', 0.71]],
    'Veggie Delite, 6 inch': [['Bread, white, commercially prepared (includes soft bread crumbs)', 0.43], ['Lettuce, iceberg (includes crisphead types), raw', 0.15], ['Tomatoes, red, ripe, raw, year round average', 0.2], ['Cucumber, with peel, raw', 0.1], ['Peppers, sweet, green, raw', 0.06], ['Onions, raw', 0.06]],
    'Footlong Turkey Breast': [['Fast foods, submarine sandwich, turkey breast on white bread with lettuce and tomato', 1]],
  },
  aw: {
    'Teen Burger': [['Fast foods, cheeseburger; single, large patty; with condiments, vegetables and mayonnaise', 0.93], [BACON, 0.05]],
    'Mama Burger': [['Fast foods, hamburger; single, regular patty; with condiments', 1]],
    'Chubby Chicken Burger': [[CHICKEN_SANDWICH, 1]],
    'Bacon & Egger': [['Fast foods, english muffin, with egg, cheese, and canadian bacon', 1, 'Fast foods, biscuit, with egg, cheese, and bacon']],
    'Onion Rings, regular': [['Fast foods, onion rings, breaded and fried', 1]],
    'Sweet Potato Fries': [['Sweet Potatoes, french fried, frozen as packaged, salt added in processing', 0.85], ['Oil, canola', 0.15]],
    'Root Beer, medium': [['Beverages, carbonated, root beer', 1]],
  },
  wendys: {
    'Dave’s Single': [["WENDY'S, DAVE'S Hot 'N Juicy 1/4 LB, single", 1, 'Fast foods, cheeseburger; single, large patty; with condiments, vegetables and mayonnaise']],
    Baconator: [['Fast Foods, cheeseburger; double, large patty; with condiments, vegetables and mayonnaise', 0.9], [BACON, 0.08]],
    'Junior Bacon Cheeseburger': [['Fast foods, cheeseburger; single, regular patty, with condiments and vegetables', 0.93], [BACON, 0.05]],
    'Spicy Chicken Sandwich': [[CHICKEN_SANDWICH, 1]],
    'Chicken Nuggets, 10 piece': [["WENDY'S, Chicken Nuggets", 1, NUGGETS]],
    'Fries, medium': [["WENDY'S, french fries", 1, FRIES]],
    'Chili, small': [['Chili con carne with beans, canned entree', 1]],
    'Frosty, small': [["WENDY'S, Frosty Dairy Dessert", 1, SOFT_SERVE]],
  },
  burgerking: {
    Whopper: [['BURGER KING, WHOPPER, no cheese', 1, 'Fast foods, hamburger; single, large patty; with condiments, vegetables and mayonnaise']],
    'Whopper with Cheese': [['BURGER KING, WHOPPER, with cheese', 1, 'Fast foods, cheeseburger; single, large patty; with condiments, vegetables and mayonnaise']],
    'Bacon King': [['Fast Foods, cheeseburger; double, large patty; with condiments, vegetables and mayonnaise', 0.85], [BACON, 0.15]],
    'Chicken Fries, 9 piece': [['BURGER KING, Chicken Strips', 1, NUGGETS]],
    'Onion Rings, medium': [['BURGER KING, Onion Rings', 1, 'Fast foods, onion rings, breaded and fried']],
  },
  kfc: {
    'Original Recipe chicken breast': [['KFC, Fried Chicken, ORIGINAL RECIPE, Breast, meat and skin with breading', 1, 'Chicken, broilers or fryers, breast, meat and skin, cooked, fried, batter']],
    'Original Recipe drumstick': [['KFC, Fried Chicken, ORIGINAL RECIPE, Drumstick, meat and skin with breading', 1, 'Chicken, broilers or fryers, drumstick, meat and skin, cooked, fried, batter']],
    'Popcorn Chicken, individual': [['KFC, Popcorn Chicken', 1, NUGGETS]],
    'Zinger Burger (Zinger Sandwich)': [[CHICKEN_SANDWICH, 1]],
    'Popcorn Chicken Go Bucket': [['KFC, Popcorn Chicken', 0.39, NUGGETS], [FRIES, 0.26]],
    'Popcorn Chicken Poutine': [['KFC, Popcorn Chicken', 0.25, NUGGETS], [FRIES, 0.4], ['Gravy, beef, canned, ready-to-serve', 0.2], ["Cheese, cheddar (Includes foods for USDA's Food Distribution Program)", 0.15]],
  },
  tacobell: {
    'Crunchy Taco': [['TACO BELL, Original Taco with beef, cheese and lettuce', 1, 'Fast foods, taco with beef, cheese and lettuce, hard shell']],
    'Soft Taco, beef': [['TACO BELL, Soft Taco with beef, cheese and lettuce', 1, 'Fast foods, taco with beef, cheese and lettuce, soft']],
    'Crunchwrap Supreme': [['TACO BELL, BURRITO SUPREME with beef', 1, 'Fast foods, burrito, with beans, cheese, and beef']],
    'Quesadilla, chicken': [['Fast foods, quesadilla, with chicken', 1]],
    'Bean Burrito': [['TACO BELL, Bean Burrito', 1, 'Fast foods, burrito, with beans']],
  },
  starbucks: {
    'Caffè Latte, grande': [[ESPRESSO, 0.13], [MILK2, 0.87]],
    'Caramel Macchiato, grande': [[ESPRESSO, 0.12], [MILK2, 0.8], [SUGAR, 0.045], ['Candies, caramels', 0.01]],
    'Americano, grande': [[ESPRESSO, 0.2]],
    'Frappuccino, caramel grande': [[COFFEE, 0.4], ['Milk, whole, 3.25% milkfat, with added vitamin D', 0.35], [SUGAR, 0.1], [CREAM, 0.08]],
    'Cold Brew, grande': [[COFFEE, 1]],
  },
};
