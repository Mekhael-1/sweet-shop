import type { CateringPackage, FaqItem, Occasion, Testimonial } from '../../../shared/src/types.js';
import { IMG } from '../../../shared/src/assets.js';

export const occasions: Occasion[] = [
  { id: 'eid', name: { ar: 'العيد', en: 'Eid' }, blurb: { ar: 'كعك وبقلاوة', en: 'Kahk & baklava' }, image: IMG.occasion('eid') },
  { id: 'ramadan', name: { ar: 'رمضان', en: 'Ramadan' }, blurb: { ar: 'قطايف وكنافة', en: 'Qatayef & kunafa' }, image: IMG.occasion('ramadan') },
  { id: 'wedding', name: { ar: 'الأفراح', en: 'Weddings' }, blurb: { ar: 'ماكارون وهدايا', en: 'Macarons & favors' }, image: IMG.occasion('wedding') },
  { id: 'birthday', name: { ar: 'أعياد الميلاد', en: 'Birthdays' }, blurb: { ar: 'كيك وحلويات', en: 'Cakes & treats' }, image: IMG.occasion('birthday') },
  { id: 'graduation', name: { ar: 'التخرج', en: 'Graduation' }, blurb: { ar: 'شوكولاتة وبراوني', en: 'Chocolate & brownies' }, image: IMG.occasion('graduation') },
  { id: 'corporate', name: { ar: 'الشركات', en: 'Corporate' }, blurb: { ar: 'ضيافة اجتماعات', en: 'Meeting hospitality' }, image: IMG.occasion('corporate') },
];

export const testimonials: Testimonial[] = [
  { id: 't1', name: 'منى السيد', city: { ar: 'الإسكندرية', en: 'Alexandria' }, rating: 5, avatar: IMG.avatar(1), text: { ar: 'البقلاوة وصلت ساخنة تقريباً وفي الموعد بالضبط. أفضل طلب عيد.', en: 'The baklava arrived on time and still fresh. Our best Eid order.' } },
  { id: 't2', name: 'Karim Hassan', city: { ar: 'القاهرة', en: 'Cairo' }, rating: 5, avatar: IMG.avatar(2), text: { ar: 'طلبنا ضيافة لاجتماع ٤٠ شخصاً والتنظيم كان ممتازاً.', en: 'We ordered catering for 40 people and everything ran smoothly.' } },
  { id: 't3', name: 'ليلى عادل', city: { ar: 'طنطا', en: 'Tanta' }, rating: 4, avatar: IMG.avatar(3), text: { ar: 'ريد فيلفت رائعة، وأعجبني أن الحساسية مكتوبة بوضوح.', en: 'The red velvet was great, and allergens are clearly listed.' } },
  { id: 't4', name: 'Omar Fathy', city: { ar: 'الجيزة', en: 'Giza' }, rating: 5, avatar: IMG.avatar(4), text: { ar: 'اخترت موعد التسليم صباحاً ووصل قبل الحفل بساعة.', en: 'I picked a morning slot and it arrived an hour before the party.' } },
  { id: 't5', name: 'هدى مصطفى', city: { ar: 'المنصورة', en: 'Mansoura' }, rating: 5, avatar: IMG.avatar(5), text: { ar: 'الترافل بدون سكر طعمها مذهل، سأكرر الطلب.', en: 'The sugar-free truffles taste amazing. I will order again.' } },
  { id: 't6', name: 'Sara Nabil', city: { ar: 'الإسكندرية', en: 'Alexandria' }, rating: 5, avatar: IMG.avatar(6), text: { ar: 'بوكس الهدايا كان تغليفه أنيقاً جداً لحفل التخرج.', en: 'The gift box packaging was beautiful for the graduation.' } },
];

export const cateringPackages: CateringPackage[] = [
  { id: 'classic', name: { ar: 'الكلاسيك', en: 'Classic' }, pricePerGuest: 85, minGuests: 15, image: IMG.catering('classic'),
    includes: [{ ar: 'تشكيلة مخبوزات صغيرة', en: 'Mini pastry selection' }, { ar: 'شاي وقهوة', en: 'Tea and coffee' }, { ar: 'تقديم في أطباق', en: 'Plated service' }] },
  { id: 'premium', name: { ar: 'بريميوم', en: 'Premium' }, pricePerGuest: 140, minGuests: 25, image: IMG.catering('premium'),
    includes: [{ ar: 'حلويات شرقية وغربية', en: 'Oriental and western sweets' }, { ar: 'مشروبات باردة وساخنة', en: 'Hot and cold drinks' }, { ar: 'طاولة عرض', en: 'Display table' }] },
  { id: 'royal', name: { ar: 'رويال', en: 'Royal' }, pricePerGuest: 230, minGuests: 40, image: IMG.catering('royal'),
    includes: [{ ar: 'ركن شوكولاتة ومكسرات', en: 'Chocolate and nut corner' }, { ar: 'فريق تقديم', en: 'Service staff' }, { ar: 'تصميم الطاولة والتغليف', en: 'Table styling and packaging' }] },
];

export const faq: FaqItem[] = [
  { id: 'f1', q: { ar: 'كم يستغرق التوصيل؟', en: 'How long does delivery take?' }, a: { ar: 'تختار موعد التسليم عند إتمام الطلب. الطلبات العادية تحتاج ٢٤ ساعة على الأقل، والتورتات ٤٨ ساعة.', en: 'You pick a delivery slot at checkout. Standard orders need at least 24 hours, cakes need 48.' } },
  { id: 'f2', q: { ar: 'هل يمكنني الاستلام من الفرع؟', en: 'Can I pick up from the shop?' }, a: { ar: 'نعم، اختر "استلام" في صفحة إتمام الطلب وحدد الوقت.', en: 'Yes. Choose "Pickup" at checkout and set a time.' } },
  { id: 'f3', q: { ar: 'كيف أعرف مكونات المنتج والحساسية؟', en: 'How do I check ingredients and allergens?' }, a: { ar: 'تظهر المكونات وتنبيهات الحساسية في صفحة كل منتج.', en: 'Ingredients and allergen warnings are listed on every product page.' } },
  { id: 'f4', q: { ar: 'هل توجد خيارات خالية من الغلوتين أو السكر؟', en: 'Do you offer gluten-free or sugar-free items?' }, a: { ar: 'نعم، استخدم الفلاتر في المتجر لعرضها فقط.', en: 'Yes. Use the shop filters to show only those items.' } },
  { id: 'f5', q: { ar: 'كيف أستخدم كود الخصم؟', en: 'How do I use a coupon?' }, a: { ar: 'اكتب الكود في صفحة إتمام الطلب واضغط OK.', en: 'Enter the code at checkout and press OK.' } },
  { id: 'f6', q: { ar: 'هل يمكنني تعديل الطلب بعد التأكيد؟', en: 'Can I change an order after confirming?' }, a: { ar: 'اتصل بنا قبل بدء التحضير. يمكنك متابعة الحالة من صفحة تتبع الطلب.', en: 'Contact us before preparation starts. Follow the status on the order tracking page.' } },
  { id: 'f7', q: { ar: 'ما الحد الأدنى لطلبات الضيافة؟', en: 'What is the minimum for catering?' }, a: { ar: 'يبدأ من ١٥ ضيفاً حسب الباقة.', en: 'It starts at 15 guests depending on the package.' } },
  { id: 'f8', q: { ar: 'ماذا لو نفد المنتج؟', en: 'What if an item sells out?' }, a: { ar: 'يظهر "نفد المخزون" على المنتج ويعود حين نحدّث المخزون.', en: 'It shows "Sold out" and returns when we restock.' } },
];
