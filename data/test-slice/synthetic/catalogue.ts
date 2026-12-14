// Ground-truth catalogue for the SYNTHETIC part of the test slice [D47].
// These are real brands and normal Riyadh pack sizes, but every PRICE here is invented.
// Carrefour's and LuLu's terms don't allow copying their data without permission (see docs/store-feasibility-check.md),
// so their listings are generated in the style of their websites, not copied from them.

export type Unit = 'ml' | 'g' | 'piece' | 'sheet' | 'wash';

export interface TruthProduct {
  id: string;
  brand: string;
  /** Kind key: same kind = comparable [D7]. */
  kind: string;
  nameEn: string;
  nameAr: string;
  /** Pack size in base units. */
  size: number;
  unit: Unit;
  /** Invented base shelf price in SAR. */
  basePrice: number;
  isFresh: boolean;
  /** Sold loose by weight (price per kg) [D37]. */
  byWeight?: boolean;
  /** Only sold at this store (store brand). */
  onlyAt?: 'carrefour' | 'lulu';
  isStoreBrand?: boolean;
}

const p = (x: TruthProduct): TruthProduct => x;

export const CATALOGUE: TruthProduct[] = [
  // Fresh milk & laban
  p({ id: 'almarai-milk-ff-1l', brand: 'Almarai', kind: 'milk.fresh.full_fat', nameEn: 'Fresh Milk Full Fat', nameAr: 'حليب المراعي طازج كامل الدسم', size: 1000, unit: 'ml', basePrice: 6.0, isFresh: true }),
  p({ id: 'almarai-milk-ff-2l', brand: 'Almarai', kind: 'milk.fresh.full_fat', nameEn: 'Fresh Milk Full Fat', nameAr: 'حليب المراعي طازج كامل الدسم', size: 2000, unit: 'ml', basePrice: 11.0, isFresh: true }),
  p({ id: 'almarai-milk-ff-2.85l', brand: 'Almarai', kind: 'milk.fresh.full_fat', nameEn: 'Fresh Milk Full Fat', nameAr: 'حليب المراعي طازج كامل الدسم', size: 2850, unit: 'ml', basePrice: 15.5, isFresh: true }),
  p({ id: 'almarai-milk-lf-1l', brand: 'Almarai', kind: 'milk.fresh.low_fat', nameEn: 'Fresh Milk Low Fat', nameAr: 'حليب المراعي طازج قليل الدسم', size: 1000, unit: 'ml', basePrice: 6.0, isFresh: true }),
  p({ id: 'nadec-milk-ff-1l', brand: 'Nadec', kind: 'milk.fresh.full_fat', nameEn: 'Fresh Milk Full Fat', nameAr: 'حليب نادك طازج كامل الدسم', size: 1000, unit: 'ml', basePrice: 5.5, isFresh: true }),
  p({ id: 'nadec-milk-ff-1.75l', brand: 'Nadec', kind: 'milk.fresh.full_fat', nameEn: 'Fresh Milk Full Fat', nameAr: 'حليب نادك طازج كامل الدسم', size: 1750, unit: 'ml', basePrice: 9.0, isFresh: true }),
  p({ id: 'alsafi-milk-ff-2l', brand: 'Al Safi', kind: 'milk.fresh.full_fat', nameEn: 'Fresh Milk Full Fat', nameAr: 'حليب الصافي طازج كامل الدسم', size: 2000, unit: 'ml', basePrice: 10.5, isFresh: true }),
  p({ id: 'almarai-laban-ff-1l', brand: 'Almarai', kind: 'laban.full_fat', nameEn: 'Laban Full Fat', nameAr: 'لبن المراعي كامل الدسم', size: 1000, unit: 'ml', basePrice: 5.5, isFresh: true }),
  p({ id: 'almarai-laban-ff-2l', brand: 'Almarai', kind: 'laban.full_fat', nameEn: 'Laban Full Fat', nameAr: 'لبن المراعي كامل الدسم', size: 2000, unit: 'ml', basePrice: 10.0, isFresh: true }),
  p({ id: 'nadec-laban-ff-1l', brand: 'Nadec', kind: 'laban.full_fat', nameEn: 'Laban Full Fat', nameAr: 'لبن نادك كامل الدسم', size: 1000, unit: 'ml', basePrice: 5.0, isFresh: true }),
  p({ id: 'almarai-yoghurt-ff-1kg', brand: 'Almarai', kind: 'yoghurt.full_fat', nameEn: 'Full Cream Yoghurt', nameAr: 'زبادي المراعي كامل الدسم', size: 1000, unit: 'g', basePrice: 9.5, isFresh: true }),
  // Eggs & cheese
  p({ id: 'saha-eggs-l-30', brand: 'Saha', kind: 'eggs.white.large', nameEn: 'White Eggs Large', nameAr: 'بيض صحة أبيض كبير', size: 30, unit: 'piece', basePrice: 22.0, isFresh: true }),
  p({ id: 'saha-eggs-l-15', brand: 'Saha', kind: 'eggs.white.large', nameEn: 'White Eggs Large', nameAr: 'بيض صحة أبيض كبير', size: 15, unit: 'piece', basePrice: 12.0, isFresh: true }),
  p({ id: 'alwatania-eggs-l-30', brand: 'Al Watania', kind: 'eggs.white.large', nameEn: 'White Eggs Large', nameAr: 'بيض الوطنية أبيض كبير', size: 30, unit: 'piece', basePrice: 21.0, isFresh: true }),
  p({ id: 'puck-cream-cheese-500g', brand: 'Puck', kind: 'cheese.cream.jar', nameEn: 'Cream Cheese Spread Jar', nameAr: 'جبنة بوك كريمية', size: 500, unit: 'g', basePrice: 21.0, isFresh: true }),
  // Rice
  p({ id: 'abukass-basmati-2kg', brand: 'Abu Kass', kind: 'rice.basmati', nameEn: 'Basmati Rice', nameAr: 'أرز أبو كاس بسمتي', size: 2000, unit: 'g', basePrice: 20.0, isFresh: false }),
  p({ id: 'abukass-basmati-5kg', brand: 'Abu Kass', kind: 'rice.basmati', nameEn: 'Basmati Rice', nameAr: 'أرز أبو كاس بسمتي', size: 5000, unit: 'g', basePrice: 45.0, isFresh: false }),
  p({ id: 'abukass-basmati-10kg', brand: 'Abu Kass', kind: 'rice.basmati', nameEn: 'Basmati Rice', nameAr: 'أرز أبو كاس بسمتي', size: 10000, unit: 'g', basePrice: 85.0, isFresh: false }),
  p({ id: 'alshaalan-basmati-5kg', brand: 'Al Shaalan', kind: 'rice.basmati', nameEn: 'Basmati Rice', nameAr: 'أرز الشعلان بسمتي', size: 5000, unit: 'g', basePrice: 48.0, isFresh: false }),
  p({ id: 'tilda-basmati-5kg', brand: 'Tilda', kind: 'rice.basmati', nameEn: 'Pure Basmati Rice', nameAr: 'أرز تيلدا بسمتي', size: 5000, unit: 'g', basePrice: 65.0, isFresh: false }),
  p({ id: 'carrefour-basmati-5kg', brand: 'Carrefour', kind: 'rice.basmati', nameEn: 'Indian Basmati Rice', nameAr: 'أرز كارفور بسمتي هندي', size: 5000, unit: 'g', basePrice: 38.0, isFresh: false, onlyAt: 'carrefour', isStoreBrand: true }),
  p({ id: 'lulu-basmati-5kg', brand: 'LuLu', kind: 'rice.basmati', nameEn: 'Excel Basmati Rice', nameAr: 'أرز لولو بسمتي', size: 5000, unit: 'g', basePrice: 35.0, isFresh: false, onlyAt: 'lulu', isStoreBrand: true }),
  // Oil, sugar, pasta, tea, dates
  p({ id: 'afia-sunflower-1.5l', brand: 'Afia', kind: 'oil.sunflower', nameEn: 'Sunflower Oil', nameAr: 'زيت عافية دوار الشمس', size: 1500, unit: 'ml', basePrice: 22.0, isFresh: false }),
  p({ id: 'afia-sunflower-2.9l', brand: 'Afia', kind: 'oil.sunflower', nameEn: 'Sunflower Oil', nameAr: 'زيت عافية دوار الشمس', size: 2900, unit: 'ml', basePrice: 38.0, isFresh: false }),
  p({ id: 'alarabi-sunflower-1.5l', brand: 'Al Arabi', kind: 'oil.sunflower', nameEn: 'Sunflower Oil', nameAr: 'زيت العربي دوار الشمس', size: 1500, unit: 'ml', basePrice: 18.0, isFresh: false }),
  p({ id: 'alosra-sugar-2kg', brand: 'Al Osra', kind: 'sugar.white', nameEn: 'White Sugar', nameAr: 'سكر الأسرة أبيض', size: 2000, unit: 'g', basePrice: 9.0, isFresh: false }),
  p({ id: 'alosra-sugar-5kg', brand: 'Al Osra', kind: 'sugar.white', nameEn: 'White Sugar', nameAr: 'سكر الأسرة أبيض', size: 5000, unit: 'g', basePrice: 21.0, isFresh: false }),
  p({ id: 'alosra-sugar-10kg', brand: 'Al Osra', kind: 'sugar.white', nameEn: 'White Sugar', nameAr: 'سكر الأسرة أبيض', size: 10000, unit: 'g', basePrice: 40.0, isFresh: false }),
  p({ id: 'goody-spaghetti-450g', brand: 'Goody', kind: 'pasta.spaghetti', nameEn: 'Spaghetti', nameAr: 'سباغيتي قودي', size: 450, unit: 'g', basePrice: 4.5, isFresh: false }),
  p({ id: 'lipton-yellow-100', brand: 'Lipton', kind: 'tea.black.bags', nameEn: 'Yellow Label Tea Bags', nameAr: 'شاي ليبتون العلامة الصفراء أكياس', size: 100, unit: 'piece', basePrice: 22.0, isFresh: false }),
  p({ id: 'rabea-tea-100', brand: 'Rabea', kind: 'tea.black.bags', nameEn: 'Tea Bags', nameAr: 'شاي ربيع أكياس', size: 100, unit: 'piece', basePrice: 23.0, isFresh: false }),
  p({ id: 'sukkari-dates-1kg', brand: 'Generic', kind: 'dates.sukkari', nameEn: 'Sukkari Dates', nameAr: 'تمر سكري', size: 1000, unit: 'g', basePrice: 35.0, isFresh: false }),
  p({ id: 'nova-water-330x40', brand: 'Nova', kind: 'water.bottled', nameEn: 'Drinking Water 40 x 330ml', nameAr: 'مياه نوفا ٤٠ × ٣٣٠ مل', size: 13200, unit: 'ml', basePrice: 15.0, isFresh: false }),
  // Bakery & poultry
  p({ id: 'lusine-white-bread-600g', brand: "L'usine", kind: 'bread.white.sliced', nameEn: 'White Sliced Bread', nameAr: 'خبز لوزين أبيض شرائح', size: 600, unit: 'g', basePrice: 5.0, isFresh: true }),
  p({ id: 'alwatania-chicken-1000g', brand: 'Al Watania', kind: 'chicken.fresh.whole', nameEn: 'Fresh Whole Chicken', nameAr: 'دجاج الوطنية طازج كامل', size: 1000, unit: 'g', basePrice: 17.0, isFresh: true }),
  p({ id: 'radwa-chicken-1000g', brand: 'Radwa', kind: 'chicken.fresh.whole', nameEn: 'Fresh Whole Chicken', nameAr: 'دجاج رضوى طازج كامل', size: 1000, unit: 'g', basePrice: 16.5, isFresh: true }),
  p({ id: 'sadia-chicken-frozen-1000g', brand: 'Sadia', kind: 'chicken.frozen.whole', nameEn: 'Frozen Whole Chicken', nameAr: 'دجاج ساديا مجمد كامل', size: 1000, unit: 'g', basePrice: 13.0, isFresh: false }),
  // Fresh produce (sold by weight, price per kg)
  p({ id: 'tomato-local-kg', brand: 'Generic', kind: 'produce.tomato', nameEn: 'Tomato', nameAr: 'طماطم', size: 1000, unit: 'g', basePrice: 4.5, isFresh: true, byWeight: true }),
  p({ id: 'onion-red-kg', brand: 'Generic', kind: 'produce.onion.red', nameEn: 'Red Onion', nameAr: 'بصل أحمر', size: 1000, unit: 'g', basePrice: 3.0, isFresh: true, byWeight: true }),
  p({ id: 'potato-kg', brand: 'Generic', kind: 'produce.potato', nameEn: 'Potato', nameAr: 'بطاطس', size: 1000, unit: 'g', basePrice: 3.5, isFresh: true, byWeight: true }),
  p({ id: 'cucumber-kg', brand: 'Generic', kind: 'produce.cucumber', nameEn: 'Cucumber', nameAr: 'خيار', size: 1000, unit: 'g', basePrice: 5.0, isFresh: true, byWeight: true }),
  p({ id: 'banana-kg', brand: 'Generic', kind: 'produce.banana', nameEn: 'Banana', nameAr: 'موز', size: 1000, unit: 'g', basePrice: 6.0, isFresh: true, byWeight: true }),
  p({ id: 'apple-red-kg', brand: 'Generic', kind: 'produce.apple.red', nameEn: 'Red Apple', nameAr: 'تفاح أحمر', size: 1000, unit: 'g', basePrice: 9.0, isFresh: true, byWeight: true }),
  p({ id: 'coriander-bunch', brand: 'Generic', kind: 'produce.coriander', nameEn: 'Coriander', nameAr: 'كزبرة', size: 1, unit: 'piece', basePrice: 1.0, isFresh: true }),
  // Home care, paper, baby
  p({ id: 'fairy-dish-750ml', brand: 'Fairy', kind: 'dish_soap', nameEn: 'Original Dishwashing Liquid', nameAr: 'سائل غسيل الصحون فيري', size: 750, unit: 'ml', basePrice: 13.0, isFresh: false }),
  p({ id: 'pril-dish-1l', brand: 'Pril', kind: 'dish_soap', nameEn: 'Dishwashing Liquid Lemon', nameAr: 'سائل غسيل الصحون بريل ليمون', size: 1000, unit: 'ml', basePrice: 12.0, isFresh: false }),
  p({ id: 'tide-powder-3kg', brand: 'Tide', kind: 'laundry.powder', nameEn: 'Laundry Detergent Powder', nameAr: 'مسحوق غسيل تايد', size: 3000, unit: 'g', basePrice: 38.0, isFresh: false }),
  p({ id: 'ariel-powder-3kg', brand: 'Ariel', kind: 'laundry.powder', nameEn: 'Laundry Detergent Powder', nameAr: 'مسحوق غسيل إريال', size: 3000, unit: 'g', basePrice: 40.0, isFresh: false }),
  p({ id: 'fine-facial-5x200', brand: 'Fine', kind: 'tissues.facial', nameEn: 'Facial Tissues 5 x 200', nameAr: 'مناديل فاين ٥ × ٢٠٠', size: 1000, unit: 'sheet', basePrice: 19.0, isFresh: false }),
  p({ id: 'fine-toilet-10', brand: 'Fine', kind: 'toilet_paper', nameEn: 'Toilet Paper 10 Rolls', nameAr: 'مناديل حمام فاين ١٠ لفات', size: 10, unit: 'piece', basePrice: 23.0, isFresh: false }),
  p({ id: 'pampers-s4-58', brand: 'Pampers', kind: 'diapers.size4', nameEn: 'Baby-Dry Diapers Size 4, 58 Count', nameAr: 'حفاضات بامبرز مقاس ٤', size: 58, unit: 'piece', basePrice: 85.0, isFresh: false }),
  p({ id: 'molfix-s4-62', brand: 'Molfix', kind: 'diapers.size4', nameEn: 'Diapers Size 4, 62 Count', nameAr: 'حفاضات مولفكس مقاس ٤', size: 62, unit: 'piece', basePrice: 65.0, isFresh: false }),
];
