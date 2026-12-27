import type { Product, Category, Variant } from '../../../shared/src/types.js';
import { IMG } from '../../../shared/src/assets.js';

const v = (id: string, ar: string, en: string, priceDelta: number): Variant => ({ id, label: { ar, en }, priceDelta });
export function defaultSizes(base: number, category: Category = 'oriental'): Variant[] {
  if (category === 'bakery') return [v('s', 'قطعة', '1 piece', 0), v('m', '٦ قطع', '6 pieces', base * 5), v('g', '١٢ قطعة', '12 pieces', Math.round(base * 10.5))];
  if (category === 'drinks') return [v('s', 'صغير', 'Small', 0), v('m', 'وسط', 'Medium', Math.round(base * 0.3)), v('g', 'كبير', 'Large', Math.round(base * 0.6))];
  if (category === 'boxes') return [v('s', 'علبة', 'Box', 0)];
  return [v('s', 'نصف كيلو', '500 g', 0), v('m', 'كيلو', '1 kg', base), v('g', 'علبة هدية', 'Gift box', Math.round(base * 1.4))];
}
const ing = (ar: string, en: string) => ({ ar, en });
const p = (id: string, ar: string, en: string, category: Category, basePrice: number, flavor: string, o: Partial<Product> = {}): Product => ({
  id, slug: id, name: { ar, en }, category, basePrice, flavor, stock: 30, glutenFree: false, sugarFree: false,
  allergens: ['nuts'], bestSeller: false, occasions: [], sizes: defaultSizes(basePrice, category), image: IMG.product(id),
  description: { ar: `${ar} طازجة تُحضّر يومياً بأجود المكونات.`, en: `${en}, made fresh daily with premium ingredients.` },
  ingredients: ing('سمن بلدي، سكر، دقيق', 'Ghee, sugar, flour'), ...o });

export const products: Product[] = [
  // Oriental
  p('baklava', 'بقلاوة بالفستق', 'Pistachio Baklava', 'oriental', 280, 'pistachio', { bestSeller: true, occasions: ['eid', 'wedding', 'corporate'], ingredients: ing('عجينة فيلو، فستق حلبي، سمن بلدي، قطر', 'Filo, Aleppo pistachio, ghee, syrup'), allergens: ['nuts', 'gluten'] }),
  p('kunafa', 'كنافة نابلسية', 'Nabulsi Kunafa', 'oriental', 220, 'cheese', { bestSeller: true, allergens: ['dairy', 'gluten'], occasions: ['ramadan', 'birthday'], ingredients: ing('جبنة نابلسية، شعر كنافة، سمن، قطر', 'Nabulsi cheese, kunafa dough, ghee, syrup') }),
  p('basbousa', 'بسبوسة اللوز', 'Almond Basbousa', 'oriental', 160, 'almond', { bestSeller: true, stock: 4, occasions: ['ramadan', 'birthday'], ingredients: ing('سميد، لوز، زبادي، جوز الهند', 'Semolina, almond, yogurt, coconut') }),
  p('qatayef', 'قطايف بالقشطة', 'Cream Qatayef', 'oriental', 130, 'cream', { allergens: ['dairy', 'gluten'], occasions: ['ramadan'], stock: 40, ingredients: ing('عجينة قطايف، قشطة، مكسرات', 'Qatayef batter, qishta cream, nuts') }),
  p('umm-ali', 'أم علي', 'Om Ali', 'oriental', 120, 'milk', { allergens: ['dairy', 'nuts', 'gluten'], occasions: ['ramadan', 'birthday'], ingredients: ing('رقائق، حليب، مكسرات، زبيب', 'Pastry layers, milk, nuts, raisins') }),
  p('balah-el-sham', 'بلح الشام', 'Balah El Sham', 'oriental', 110, 'syrup', { allergens: ['gluten', 'eggs'], occasions: ['ramadan'], ingredients: ing('دقيق، بيض، قطر', 'Flour, eggs, syrup') }),
  p('mahalabia', 'مهلبية بالفستق', 'Pistachio Mahalabia', 'oriental', 90, 'rose', { allergens: ['dairy', 'nuts'], glutenFree: true, occasions: ['ramadan', 'wedding'], ingredients: ing('حليب، نشا، ماء ورد، فستق', 'Milk, cornstarch, rose water, pistachio') }),
  // Western
  p('cheesecake', 'تشيز كيك التوت', 'Berry Cheesecake', 'western', 190, 'berry', { allergens: ['dairy', 'eggs', 'gluten'], occasions: ['birthday', 'wedding'], ingredients: ing('جبنة كريمية، بسكويت، توت', 'Cream cheese, biscuit base, berries') }),
  p('macaron', 'ماكارون ملوّن', 'Macaron Selection', 'western', 240, 'vanilla', { glutenFree: true, allergens: ['nuts', 'eggs'], occasions: ['wedding', 'graduation', 'corporate'], ingredients: ing('دقيق لوز، بياض بيض، غاناش', 'Almond flour, egg whites, ganache') }),
  p('tiramisu', 'تيراميسو', 'Tiramisu', 'western', 170, 'coffee', { allergens: ['dairy', 'eggs', 'gluten'], occasions: ['birthday', 'corporate'], ingredients: ing('ماسكربوني، إسبريسو، بسكويت سافوياردي', 'Mascarpone, espresso, savoiardi') }),
  p('red-velvet', 'ريد فيلفت', 'Red Velvet Cake', 'western', 210, 'cream cheese', { allergens: ['dairy', 'eggs', 'gluten'], occasions: ['birthday', 'graduation'], bestSeller: true, ingredients: ing('دقيق، كاكاو، كريمة جبن', 'Flour, cocoa, cream cheese frosting') }),
  p('eclair', 'إكلير الفانيليا', 'Vanilla Éclair', 'western', 60, 'vanilla', { allergens: ['dairy', 'eggs', 'gluten'], occasions: ['corporate', 'birthday'], ingredients: ing('عجينة شو، كريمة باتيسيير، غلايز', 'Choux pastry, pastry cream, glaze') }),
  p('brownie', 'براوني الشوكولاتة', 'Fudgy Brownie', 'western', 75, 'chocolate', { allergens: ['nuts', 'eggs', 'dairy', 'gluten'], occasions: ['birthday', 'graduation'], ingredients: ing('شوكولاتة داكنة، زبدة، جوز', 'Dark chocolate, butter, walnuts') }),
  // Bakery
  p('croissant', 'كرواسون بالزبدة', 'Butter Croissant', 'bakery', 45, 'butter', { allergens: ['dairy', 'gluten'], bestSeller: true, occasions: ['corporate'], ingredients: ing('زبدة فرنسية، دقيق، خميرة', 'French butter, flour, yeast') }),
  p('pain-au-chocolat', 'كرواسون بالشوكولاتة', 'Pain au Chocolat', 'bakery', 55, 'chocolate', { allergens: ['dairy', 'gluten'], occasions: ['corporate'], ingredients: ing('زبدة، دقيق، شوكولاتة', 'Butter, flour, chocolate') }),
  p('cinnamon-roll', 'سينابون', 'Cinnamon Roll', 'bakery', 65, 'cinnamon', { allergens: ['dairy', 'gluten', 'eggs'], occasions: ['birthday'], ingredients: ing('قرفة، زبدة، كريمة جبن', 'Cinnamon, butter, cream cheese icing') }),
  p('kahk', 'كعك العيد بالعجوة', 'Eid Date Kahk', 'bakery', 25, 'date', { allergens: ['gluten', 'dairy'], occasions: ['eid'], bestSeller: true, stock: 200, ingredients: ing('دقيق، سمن، عجوة', 'Flour, ghee, date paste') }),
  p('sourdough', 'خبز العجين المخمّر', 'Sourdough Loaf', 'bakery', 70, 'sourdough', { allergens: ['gluten'], ingredients: ing('دقيق، ماء، ملح، خميرة طبيعية', 'Flour, water, salt, natural starter') }),
  // Chocolate
  p('truffle', 'ترافل شوكولاتة داكنة', 'Dark Chocolate Truffles', 'chocolate', 210, 'chocolate', { sugarFree: true, allergens: ['dairy'], occasions: ['wedding', 'graduation'], ingredients: ing('كاكاو ٧٠٪، كريمة، ستيفيا', '70% cocoa, cream, stevia') }),
  p('hazelnut-bar', 'ألواح البندق', 'Hazelnut Bars', 'chocolate', 150, 'hazelnut', { glutenFree: true, allergens: ['nuts', 'dairy'], occasions: ['graduation', 'corporate'], ingredients: ing('بندق، شوكولاتة بالحليب', 'Hazelnuts, milk chocolate') }),
  p('pistachio-kunafa-bar', 'شوكولاتة الكنافة بالفستق', 'Pistachio Kunafa Chocolate', 'chocolate', 260, 'pistachio', { bestSeller: true, allergens: ['nuts', 'dairy', 'gluten'], occasions: ['eid', 'wedding'], ingredients: ing('شوكولاتة، كنافة مقرمشة، كريمة فستق', 'Chocolate, crispy kunafa, pistachio cream') }),
  // Drinks
  p('karak', 'شاي كرك', 'Karak Tea', 'drinks', 30, 'spice', { glutenFree: true, allergens: ['dairy'], occasions: ['corporate'], ingredients: ing('شاي، حليب، هيل، زعفران', 'Tea, milk, cardamom, saffron') }),
  p('iced-spanish-latte', 'سبانش لاتيه مثلج', 'Iced Spanish Latte', 'drinks', 70, 'coffee', { glutenFree: true, allergens: ['dairy'], occasions: ['corporate', 'graduation'], ingredients: ing('إسبريسو، حليب، حليب مكثف', 'Espresso, milk, condensed milk') }),
  p('hibiscus', 'كركديه بارد', 'Chilled Hibiscus', 'drinks', 35, 'hibiscus', { glutenFree: true, sugarFree: true, allergens: [], occasions: ['ramadan'], stock: 60, ingredients: ing('كركديه، ماء، نعناع', 'Hibiscus, water, mint') }),
  p('sahlab', 'سحلب بالمكسرات', 'Sahlab with Nuts', 'drinks', 45, 'vanilla', { glutenFree: true, allergens: ['dairy', 'nuts'], ingredients: ing('حليب، سحلب، قرفة، مكسرات', 'Milk, sahlab, cinnamon, nuts') }),
  // Bundles / boxes
  p('eid-box', 'بوكس العيد الفاخر', 'Luxury Eid Box', 'boxes', 650, 'mixed', { bestSeller: true, stock: 0, occasions: ['eid'], saving: 90, bundleItems: [{ productId: 'baklava', qty: 1 }, { productId: 'kahk', qty: 12 }, { productId: 'pistachio-kunafa-bar', qty: 1 }] }),
  p('family-box', 'بوكس العائلة', 'Family Box', 'boxes', 520, 'mixed', { stock: 15, occasions: ['birthday', 'ramadan'], saving: 70, bundleItems: [{ productId: 'kunafa', qty: 1 }, { productId: 'basbousa', qty: 1 }, { productId: 'umm-ali', qty: 2 }] }),
  p('tea-time-box', 'بوكس وقت الشاي', 'Tea Time Box', 'boxes', 340, 'mixed', { stock: 25, occasions: ['corporate', 'birthday'], saving: 45, bundleItems: [{ productId: 'croissant', qty: 6 }, { productId: 'eclair', qty: 4 }, { productId: 'karak', qty: 2 }] }),
  p('gift-trio', 'ثلاثية الهدايا', 'Gift Trio', 'boxes', 480, 'mixed', { stock: 20, occasions: ['wedding', 'graduation'], saving: 60, bundleItems: [{ productId: 'macaron', qty: 1 }, { productId: 'truffle', qty: 1 }, { productId: 'baklava', qty: 1 }] }),
].map(x => x.category === 'boxes' ? { ...x, allergens: ['nuts', 'dairy', 'gluten'] } : x);
