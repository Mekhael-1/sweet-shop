import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Category, Lang, L10n } from '@shared/types';

const dict = {
  shop: { ar: 'المتجر', en: 'Shop' },
  home: { ar: 'الرئيسية', en: 'Home' },
  cart: { ar: 'السلة', en: 'Cart' },
  track: { ar: 'تتبع الطلب', en: 'Track Order' },
  add: { ar: 'أضف للسلة', en: 'Add to Bag' },
  added: { ar: 'تمت الإضافة', en: 'Added' },
  soldOut: { ar: 'نفد المخزون', en: 'Sold Out' },
  left: { ar: 'متبقي', en: 'left' },
  currency: { ar: 'ج.م', en: 'EGP' },
  search: { ar: 'ابحث عن حلوى، نكهة، أو مكون...', en: 'Search pastries, flavors, ingredients...' },
  checkout: { ar: 'إتمام الطلب', en: 'Checkout' },
  empty: { ar: 'حقيبتك فارغة حالياً — اكتشف تشكيلة المخبوزات الطازجة.', en: 'Your pastry bag is currently empty. Explore our fresh daily selection.' },
  bestSellers: { ar: 'الأكثر مبيعاً', en: 'Signature Best Sellers' },
  gf: { ar: 'خالٍ من الغلوتين', en: 'Gluten-Free' },
  sf: { ar: 'خالٍ من السكر', en: 'Sugar-Free' },
  inStock: { ar: 'متوفر فقط', en: 'In Stock Only' },
  favoritesOnly: { ar: 'المفضلة فقط', en: 'Favorites' },
  heroEyebrow: { ar: 'باتيسيري إسكندراني فاخر · منذ ١٩٩٨', en: 'Artisanal Alexandria Patisserie · Est. 1998' },
  heroTitle: { ar: 'حلويات تُخبز كل فجر بشغف', en: 'Sweets baked every dawn with soul' },
  heroSub: { ar: 'تشكيلة مختارة من الحلويات الشرقية والفرنسية بالسمن البلدي والفستق الحلبي، تُخبز طازجة وتصلك في الموعد الذي تختاره.', en: 'Handcrafted Oriental & French patisserie layered with pure butter, Aleppo pistachios, and saffron — baked fresh each morning and delivered on your schedule.' },
  heroCta: { ar: 'تصفح القائمة', en: 'Explore the Menu' },
  heroSecondary: { ar: 'باقات الهدايا', en: 'Gift Collections' },
  place: { ar: 'تأكيد الطلب', en: 'Place Order' },
  delivery: { ar: 'توصيل للمنزل', en: 'Home Delivery' },
  pickup: { ar: 'استلام من الفرع', en: 'Boutique Pickup' },
  bundles: { ar: 'الباقات', en: 'Gift Boxes' },
  catering: { ar: 'الضيافة', en: 'Catering' },
  account: { ar: 'حسابي', en: 'Account' },
  about: { ar: 'من نحن', en: 'Our Story' },
  faq: { ar: 'الأسئلة الشائعة', en: 'FAQ' },
  quickView: { ar: 'نظرة سريعة', en: 'Quick View' },
  viewDetails: { ar: 'عرض التفاصيل', en: 'Full Details' },
  allCategories: { ar: 'الكل', en: 'All' },
  sortFeatured: { ar: 'المميزة', en: 'Featured' },
  sortPriceAsc: { ar: 'السعر: من الأقل', en: 'Price: Low to High' },
  sortPriceDesc: { ar: 'السعر: من الأعلى', en: 'Price: High to Low' },
  subtotal: { ar: 'المجموع الفرعي', en: 'Subtotal' },
  discount: { ar: 'الخصم', en: 'Discount' },
  total: { ar: 'الإجمالي', en: 'Total' },
  promoCode: { ar: 'كود الخصم (مثل SWEET10)', en: 'Promo code (e.g. SWEET10)' },
  apply: { ar: 'تطبيق', en: 'Apply' },
  orderNote: { ar: 'ملاحظة أو إهداء مع الطلب', en: 'Gift message or baking note' },
  clearFilters: { ar: 'مسح الفلاتر', en: 'Reset filters' },
  clearBag: { ar: 'إفراغ السلة', en: 'Clear bag' },
  noResults: { ar: 'لم نجد منتجات مطابقة لبحثك.', en: 'No pastries match your current filters.' },
  notFound: { ar: 'المنتج غير موجود أو تم إزالته.', en: 'This creation could not be found.' },
  ingredients: { ar: 'المكونات', en: 'Ingredients' },
  allergens: { ar: 'مسببات الحساسية', en: 'Allergens' },
  flavorLabel: { ar: 'النكهة', en: 'Flavor' },
  selectSize: { ar: 'اختر الحجم / العبوة', en: 'Select Size / Box' },
  continueShopping: { ar: 'مواصلة التسوق', en: 'Continue Shopping' },
  remove: { ar: 'إزالة', en: 'Remove' },
  bestSellerBadge: { ar: 'الأكثر طلباً', en: 'Best Seller' },
  lowStockBadge: { ar: 'كمية محدودة', en: 'Low Stock' },
  admin: { ar: 'لوحة التحكم', en: 'Atelier Admin' },
  freeDeliveryUnlocked: { ar: 'مبروك! طلبك مؤهل للتوصيل المجاني', en: 'Unlocked: Complimentary Alexandria delivery' },
  freeDeliveryRemaining: { ar: 'أضف {n} ج.م للحصول على توصيل مجاني', en: 'Add {n} EGP more for complimentary delivery' },
  backToTop: { ar: 'العودة للأعلى', en: 'Back to top' },
  copied: { ar: 'تم النسخ', en: 'Copied' },
  pageNotFoundTitle: { ar: 'الصفحة غير موجودة', en: 'Page not found' },
  pageNotFoundSub: { ar: 'ربما انتقل الرابط أو لم يعد متاحاً. تصفح قائمتنا الطازجة أدناه.', en: 'The page you are looking for does not exist or has moved.' },
  backHome: { ar: 'العودة للرئيسية', en: 'Back to Home' },
} satisfies Record<string, L10n>;

export const categoryLabels: Record<Category, L10n> = {
  oriental: { ar: 'حلويات شرقية', en: 'Oriental' },
  western: { ar: 'باتيسيري غربي', en: 'French & Western' },
  bakery: { ar: 'مخبوزات صباحية', en: 'Morning Bakery' },
  chocolate: { ar: 'شوكولاتة وترافل', en: 'Chocolatier' },
  drinks: { ar: 'مشروبات دافئة وباردة', en: 'Specialty Drinks' },
  boxes: { ar: 'علب وباقات الهدايا', en: 'Gift Boxes' },
};

const occasionLabels: Record<string, L10n> = {
  eid: { ar: 'العيد', en: 'Eid' },
  ramadan: { ar: 'رمضان', en: 'Ramadan' },
  wedding: { ar: 'الأفراح', en: 'Weddings' },
  birthday: { ar: 'أعياد الميلاد', en: 'Birthdays' },
  graduation: { ar: 'التخرج', en: 'Graduation' },
  corporate: { ar: 'الشركات', en: 'Corporate' },
};

const allergenLabels: Record<string, L10n> = {
  nuts: { ar: 'مكسرات', en: 'Nuts' },
  dairy: { ar: 'ألبان', en: 'Dairy' },
  gluten: { ar: 'غلوتين', en: 'Gluten' },
  eggs: { ar: 'بيض', en: 'Eggs' },
};

type Key = keyof typeof dict;

const Ctx = createContext<{
  lang: Lang;
  toggle: () => void;
  t: (k: Key) => string;
  l: (x: L10n) => string;
  catLabel: (c: Category) => string;
  occLabel: (id: string) => string;
  allergenLabel: (a: string) => string;
}>(null!);

export const useI18n = () => useContext(Ctx);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return localStorage.getItem('halawaLang') === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title =
      lang === 'ar' ? 'حلاوة — حلويات طازجة وباتيسيري فاخر' : 'Halawa Patisserie — Fresh Daily Sweets';
    try {
      localStorage.setItem('halawaLang', lang);
    } catch {}
  }, [lang]);

  return (
    <Ctx.Provider
      value={{
        lang,
        toggle: () => setLang(x => (x === 'ar' ? 'en' : 'ar')),
        t: k => dict[k][lang],
        l: x => x[lang],
        catLabel: c => categoryLabels[c][lang],
        occLabel: id => occasionLabels[id]?.[lang] ?? id,
        allergenLabel: a => allergenLabels[a.toLowerCase()]?.[lang] ?? a,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
