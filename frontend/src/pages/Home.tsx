import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Award,
  CakeSlice,
  Candy,
  Check,
  Clock,
  Coffee,
  Copy,
  Croissant,
  Flame,
  Gift,
  LayoutGrid,
  MapPin,
  Navigation,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Star,
  Tag,
  Truck,
} from 'lucide-react';
import type { Category, Product } from '@shared/types';
import { IMG } from '@shared/assets';
import { assetUrl } from '../lib/assets';
import { api } from '../lib/api';
import { useI18n } from '../lib/i18n';
import { useCart } from '../lib/cart';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';
import Marquee from '../components/Marquee';
import PatisserieImage from '../components/PatisserieImage';
import Occasions from '../components/home/Occasions';
import Process from '../components/home/Process';
import CustomBoxBuilder from '../components/home/CustomBoxBuilder';
import Testimonials from '../components/home/Testimonials';

const categories: { id: Category; icon: typeof Sparkles }[] = [
  { id: 'oriental', icon: Sparkles },
  { id: 'western', icon: CakeSlice },
  { id: 'bakery', icon: Croissant },
  { id: 'chocolate', icon: Candy },
  { id: 'drinks', icon: Coffee },
  { id: 'boxes', icon: Gift },
];

export default function Home() {
  const { t, l, lang, catLabel } = useI18n();
  const { add } = useCart();
  const [best, setBest] = useState<Product[]>([]);
  const [showcase, setShowcase] = useState<Product[]>([]);
  const [quickProduct, setQuickProduct] = useState<Product | null>(null);
  const [copiedPromo, setCopiedPromo] = useState(false);

  const copyPromoCode = () => {
    navigator.clipboard?.writeText('SWEET10').catch(() => {});
    setCopiedPromo(true);
    setTimeout(() => setCopiedPromo(false), 1800);
  };
  const { scrollY, scrollYProgress } = useScroll();
  const smoothY = useSpring(scrollY, { stiffness: 120, damping: 24, mass: 0.35 });
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  // Multi-layer scroll-linked transforms right from top of page
  const heroBgY = useTransform(smoothY, [0, 700], [0, 140]);
  const heroBgScale = useTransform(smoothY, [0, 700], [1.05, 1.18]);
  const orbTopY = useTransform(smoothY, [0, 700], [0, -90]);
  const orbCardRotate = useTransform(smoothY, [0, 700], [0, 14]);
  const platterLeftY = useTransform(smoothY, [0, 700], [0, -70]);
  const platterRightY = useTransform(smoothY, [0, 700], [0, 55]);
  const sealSpin = useTransform(smoothY, [0, 900], [0, 180]);
  const cueOpacity = useTransform(smoothY, [0, 180], [1, 0]);

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  useEffect(() => {
    api<Product[]>('/api/products')
      .then(r => {
        setBest(r.filter(p => p.bestSeller).slice(0, 8));
        setShowcase(r);
      })
      .catch(() => {});
  }, []);

  const marqueeNotes =
    lang === 'ar'
      ? [
          'تُخبز كل فجر في الإسكندرية',
          'سمن بلدي طبيعي ١٠٠٪',
          'فستق حلبي محمص يومياً',
          'علب هدايا فاخرة للمناسبات',
          'توصيل دقيق حسب الموعد',
          'شوكولاتة بلجيكية داكنة',
        ]
      : [
          'Baked Fresh Every Dawn in Alexandria',
          '100% Pure Cultured Butter & Ghee',
          'Roasted Aleppo Pistachios',
          'Ribboned Luxury Gift Boxes',
          'Punctual Scheduled Delivery',
          'Single-Origin Dark Chocolate',
        ];

  return (
    <>
      {/* Scroll Progress Indicator */}
      <motion.div
        style={{ scaleX }}
        className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-gradient-to-r from-saffron via-berry to-saffron"
      />

      {/* Editorial Hero Showcase with Scroll-Linked 3D Collage */}
      <section className="relative overflow-hidden bg-obsidian text-obsidian-ink">
        <motion.img
          style={{ y: heroBgY, scale: heroBgScale }}
          src={assetUrl(IMG.hero)}
          alt={t('heroTitle')}
          className="absolute inset-0 size-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/65 to-obsidian/35" />

        {/* Ambient Scroll-Linked Golden Light Orb */}
        <motion.div
          style={{ y: orbTopY }}
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 end-10 size-96 rounded-full bg-saffron/15 blur-3xl"
        />

        <div className="relative mx-auto grid min-h-[64vh] max-w-7xl items-center gap-8 px-4 pb-16 pt-10 sm:min-h-[75vh] md:min-h-[82vh] md:grid-cols-[1.15fr_0.85fr] md:gap-10 md:px-8 md:py-20">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.08 } },
            }}
            className="space-y-5"
          >
            <motion.div
              variants={{ hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0 } }}
              className="inline-flex items-center gap-2 rounded-full border border-saffron/40 bg-obsidian/65 px-4 py-1.5 text-xs font-semibold tracking-wider text-saffron backdrop-blur-sm"
            >
              <Sparkles className="size-3.5" />
              <span>{t('heroEyebrow')}</span>
            </motion.div>

            <motion.h1
              variants={{ hidden: { opacity: 0, y: 18 }, visible: { opacity: 1, y: 0 } }}
              className="max-w-2xl font-display text-4xl leading-[1.12] tracking-tight sm:text-6xl md:text-7xl"
            >
              {t('heroTitle')}
            </motion.h1>

            <motion.p
              variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } }}
              className="max-w-xl text-sm leading-relaxed text-obsidian-ink/85 sm:text-base"
            >
              {t('heroSub')}
            </motion.p>

            {/* Trust Craft Pills */}
            <motion.div
              variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}
              className="flex flex-wrap gap-2 text-[11px] font-semibold text-obsidian-ink/85"
            >
              <span className="rounded-full border border-obsidian-ink/20 bg-obsidian/55 px-3 py-1 backdrop-blur-sm">
                ✦ {l({ ar: 'خَبز يومي ٠٥:٠٠ ص', en: 'Dawn Oven 05:00 AM' })}
              </span>
              <span className="rounded-full border border-obsidian-ink/20 bg-obsidian/55 px-3 py-1 backdrop-blur-sm">
                ✦ {l({ ar: 'سمن بلدي ١٠٠٪', en: '100% Pure Ghee & Butter' })}
              </span>
              <span className="rounded-full border border-obsidian-ink/20 bg-obsidian/55 px-3 py-1 backdrop-blur-sm">
                ✦ {l({ ar: 'توصيل مجاني +٥٠٠ ج.م', en: 'Free Delivery 500+ EGP' })}
              </span>
            </motion.div>

            <motion.div
              variants={{ hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0 } }}
              className="flex flex-wrap items-center gap-3 pt-2"
            >
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-saffron px-7 py-3.5 text-sm font-bold text-obsidian shadow-lg transition hover:bg-obsidian-ink"
              >
                <span>{t('heroCta')}</span>
                <ArrowIcon className="size-4" />
              </Link>
              <Link
                to="/bundles"
                className="inline-flex items-center gap-2 rounded-full border border-obsidian-ink/35 bg-obsidian-ink/10 px-6 py-3.5 text-sm font-semibold text-obsidian-ink backdrop-blur-sm transition hover:bg-obsidian-ink/20"
              >
                <Gift className="size-4 text-saffron" />
                <span>{t('heroSecondary')}</span>
              </Link>
            </motion.div>

            {/* Mobile Visual Signature Strip (replaces hidden desktop 3D collage) */}
            <motion.div
              variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}
              className="grid grid-cols-3 gap-2.5 pt-2 md:hidden"
            >
              {[
                { key: 'kunafa', ar: 'كنافة نابلسية', en: 'Kunafa', price: 220 },
                { key: 'baklava', ar: 'بقلاوة فستق', en: 'Baklava', price: 280 },
                { key: 'qatayef', ar: 'قطايف قشطة', en: 'Qatayef', price: 130 },
              ].map(item => (
                <Link
                  key={item.key}
                  to={`/product/${item.key}`}
                  className="overflow-hidden rounded-2xl border border-saffron/35 bg-obsidian/75 p-1.5 backdrop-blur-sm transition hover:border-saffron"
                >
                  <PatisserieImage
                    src={IMG.product(item.key)}
                    alt={l({ ar: item.ar, en: item.en })}
                    className="aspect-square w-full rounded-xl"
                  />
                  <div className="flex items-center justify-between gap-1 px-1 pt-1.5 text-[10px] font-bold">
                    <span className="truncate text-obsidian-ink">
                      {l({ ar: item.ar, en: item.en })}
                    </span>
                    <span className="shrink-0 text-saffron tabular-nums">{item.price}</span>
                  </div>
                </Link>
              ))}
            </motion.div>
          </motion.div>

          {/* Interactive Scroll-Linked Patisserie Showcase Composition */}
          <div className="relative mx-auto hidden h-[400px] w-full max-w-md md:block">
            <motion.div
              style={{ rotate: sealSpin }}
              aria-hidden="true"
              className="absolute inset-8 rounded-full border border-dashed border-saffron/35"
            >
              <div className="absolute inset-5 rounded-full border border-saffron/20" />
            </motion.div>

            {/* Top Floating Pastry Medallion */}
            <motion.div
              style={{ y: platterLeftY }}
              animate={{ rotate: [-2, 2, -2] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute start-2 top-3 z-10 w-44 overflow-hidden rounded-3xl border border-saffron/45 bg-obsidian/80 p-2 shadow-2xl backdrop-blur-md"
            >
              <PatisserieImage
                src={IMG.product('kunafa')}
                alt={l({ ar: 'كنافة نابلسية', en: 'Nabulsi Kunafa' })}
                className="aspect-square w-full rounded-2xl"
              />
              <div className="flex items-center justify-between px-1.5 pt-2 text-[11px] font-bold">
                <span className="truncate text-obsidian-ink">
                  {l({ ar: 'كنافة نابلسية', en: 'Nabulsi Kunafa' })}
                </span>
                <span className="text-saffron tabular-nums">220</span>
              </div>
            </motion.div>

            {/* Bottom Floating Qatayef Medallion */}
            <motion.div
              style={{ y: platterRightY, rotate: orbCardRotate }}
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute bottom-4 end-2 z-20 w-44 overflow-hidden rounded-3xl border border-berry/50 bg-obsidian/85 p-2 shadow-2xl backdrop-blur-md"
            >
              <PatisserieImage
                src={IMG.product('qatayef')}
                alt={l({ ar: 'قطايف بالقشطة', en: 'Cream Qatayef' })}
                className="aspect-square w-full rounded-2xl"
              />
              <div className="flex items-center justify-between px-1.5 pt-2 text-[11px] font-bold">
                <span className="truncate text-obsidian-ink">
                  {l({ ar: 'قطايف بالقشطة', en: 'Cream Qatayef' })}
                </span>
                <span className="text-saffron tabular-nums">130</span>
              </div>
            </motion.div>

            {/* Center Atelier Note Glass Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1, y: [0, -5, 0] }}
              transition={{
                opacity: { delay: 0.25, duration: 0.45 },
                y: { delay: 0.6, duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
              }}
              className="absolute inset-x-10 top-1/2 z-30 -translate-y-1/2 rounded-3xl border border-obsidian-ink/25 bg-obsidian/82 p-5 shadow-2xl backdrop-blur-md"
            >
              <div className="flex items-center justify-between border-b border-obsidian-ink/15 pb-2.5 text-[11px] text-saffron">
                <span className="font-semibold uppercase tracking-widest">
                  {l({ ar: 'توصية الشيف', en: 'Atelier Note' })}
                </span>
                <span className="inline-flex items-center gap-1 font-bold">
                  <Star className="size-3.5 fill-saffron" />
                  4.9
                </span>
              </div>
              <p className="mt-3 font-display text-xl leading-snug text-obsidian-ink">
                {l({
                  ar: 'بقلاوة بالفستق الحلبي وكنافة نابلسية تخرج ساخنة كل فجر.',
                  en: 'Aleppo Pistachio Baklava & warm Kunafa drawn fresh at dawn.',
                })}
              </p>
              <div className="mt-3 flex items-center gap-2 text-[11px] text-obsidian-ink/75">
                <Clock className="size-3.5 text-saffron" />
                <span>
                  {l({
                    ar: 'اختر موعد التسليم بالساعة',
                    en: 'Choose exact delivery slot',
                  })}
                </span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scroll Down Animated Indicator */}
        <motion.div
          style={{ opacity: cueOpacity }}
          className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center"
        >
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="inline-flex items-center gap-2 rounded-full border border-obsidian-ink/20 bg-obsidian/70 px-4 py-1.5 text-[11px] font-medium text-obsidian-ink/80 backdrop-blur-sm"
          >
            <ArrowDown className="size-3.5 text-saffron" />
            <span>{l({ ar: 'مرّر لاكتشاف القائمة', en: 'Scroll to explore' })}</span>
          </motion.div>
        </motion.div>
      </section>

      {/* Continuous Horizontal Patisserie Ticker */}
      <div className="border-y border-saffron/25 bg-obsidian py-3 text-xs font-semibold tracking-wider text-obsidian-ink/90">
        <Marquee durationSec={36} reverse={lang === 'ar'} fadeEdges={false} gapPx={32} copiesPerHalf={2}>
          {marqueeNotes.map((note, idx) => (
            <span key={idx} className="inline-flex items-center gap-3 whitespace-nowrap">
              <Sparkles className="size-3.5 text-saffron" />
              <span>{note}</span>
            </span>
          ))}
        </Marquee>
      </div>

      {/* Category & Quick Filters Dock */}
      <section className="border-b border-line bg-ivory/80 py-5 backdrop-blur-md">
        <div className="mx-auto max-w-7xl space-y-3.5 px-4 md:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-cocoa">
              <span className="flex size-7 items-center justify-center rounded-full border border-saffron/45 bg-parchment text-saffron">
                <SlidersHorizontal className="size-3.5" />
              </span>
              <span>{l({ ar: 'فلاتر القائمة والأقسام', en: 'Browse & Filter Menu' })}</span>
              <span className="rounded-full border border-line bg-sugar/85 px-2.5 py-0.5 text-[10px] font-semibold text-saffron tabular-nums">
                {showcase.length || 29} {l({ ar: 'صنف', en: 'items' })}
              </span>
            </div>

            <Link
              to="/shop"
              className="inline-flex items-center gap-1 text-xs font-bold text-saffron transition hover:text-berry"
            >
              <span>{l({ ar: 'كل الفلاتر المتقدمة', en: 'All Advanced Filters' })}</span>
              <ArrowIcon className="size-3.5" />
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2 md:justify-center">
            <Link
              to="/shop"
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-saffron/60 bg-cocoa px-3.5 py-2 text-xs font-bold text-sugar shadow-xs transition hover:border-berry hover:bg-berry sm:px-4"
            >
              <LayoutGrid className="size-3.5 text-saffron" />
              <span>{t('allCategories')}</span>
            </Link>
            {categories.map(({ id, icon: Icon }) => (
              <Link
                key={id}
                to={`/shop?category=${id}`}
                className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-line bg-sugar/90 px-3.5 py-2 text-xs font-semibold text-cocoa transition duration-200 hover:-translate-y-0.5 hover:border-saffron hover:bg-parchment hover:shadow-xs sm:px-4"
              >
                <Icon className="size-3.5 text-saffron transition-transform duration-200 group-hover:scale-110" />
                <span>{catLabel(id)}</span>
              </Link>
            ))}
          </div>

          {/* Dietary, Stock & Price Quick Filter Chips */}
          <div className="flex flex-wrap items-center gap-2 border-t border-line/60 pt-3 md:justify-center">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-espresso/75">
              <Tag className="size-3 text-saffron" />
              {l({ ar: 'تصفية سريعة:', en: 'Quick Filters:' })}
            </span>
            <Link
              to="/shop?inStock=true"
              className="inline-flex items-center gap-1 rounded-full border border-pistachio/40 bg-pistachio/12 px-3 py-1 text-[11px] font-bold text-pistachio transition hover:bg-pistachio hover:text-white"
            >
              <Check className="size-3" />
              <span>{t('inStock')}</span>
            </Link>
            <Link
              to="/shop?glutenFree=true"
              className="rounded-full border border-line bg-sugar/85 px-3 py-1 text-[11px] font-semibold text-espresso transition hover:border-saffron hover:text-cocoa"
            >
              {t('gf')}
            </Link>
            <Link
              to="/shop?sugarFree=true"
              className="rounded-full border border-line bg-sugar/85 px-3 py-1 text-[11px] font-semibold text-espresso transition hover:border-saffron hover:text-cocoa"
            >
              {t('sf')}
            </Link>
            <Link
              to="/shop?maxPrice=200"
              className="rounded-full border border-line bg-sugar/85 px-3 py-1 text-[11px] font-semibold text-espresso transition hover:border-saffron hover:text-cocoa"
            >
              {l({ ar: 'حتى ٢٠٠ ج.م', en: 'Under 200 EGP' })}
            </Link>
            <Link
              to="/shop?sort=price_asc"
              className="rounded-full border border-line bg-sugar/85 px-3 py-1 text-[11px] font-semibold text-espresso transition hover:border-saffron hover:text-cocoa"
            >
              {t('sortPriceAsc')}
            </Link>
          </div>
        </div>
      </section>

      {/* Signature Best Sellers */}
      <section className="mx-auto max-w-7xl px-4 py-14 md:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-saffron">
              {l({ ar: 'اختيارات الذواقة', en: 'House Favorites' })}
            </span>
            <h2 className="mt-1 font-display text-3xl text-cocoa md:text-4xl">
              {t('bestSellers')}
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-ivory/80 px-4 py-2 text-xs font-bold text-berry transition hover:border-saffron hover:text-cocoa"
          >
            <span>{l({ ar: 'عرض كل القائمة', en: 'View full menu' })}</span>
            <ArrowIcon className="size-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {best.map((p, idx) => (
            <ProductCard key={p.id} p={p} index={idx} onQuickView={setQuickProduct} />
          ))}
        </div>

        {/* Architectural Luxury Bento Highlight Grid */}
        <motion.div
          initial={{ opacity: 0.92, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some', margin: '120px' }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="mt-14 grid gap-5 lg:grid-cols-[1.45fr_1fr]"
        >
          {/* Left Hero Bento Card: Curated Gift Boxes */}
          <div className="group relative flex flex-col justify-between overflow-hidden rounded-[2rem] border border-saffron/35 bg-gradient-to-br from-parchment via-ivory to-rose/20 p-6 shadow-sm backdrop-blur-md md:p-9">
            <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-berry/25 bg-berry/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-berry">
                  <Gift className="size-3.5" />
                  {t('bundles')}
                </span>
                <h3 className="max-w-lg font-display text-2xl leading-snug text-cocoa md:text-3xl">
                  {l({
                    ar: 'باقات هدايا منسّقة للمناسبات والعائلة',
                    en: 'Curated Gift Boxes crafted for gatherings & celebrations',
                  })}
                </h3>
                <p className="max-w-md text-sm leading-relaxed text-espresso/85">
                  {l({
                    ar: 'وفّر حتى ٩٠ ج.م عند اختيار علب الهدايا الجاهزة بتغليفها الفاخر وشريط الحرير الذهبي.',
                    en: 'Save up to 90 EGP on signature silk-ribboned assortments ready for gifting.',
                  })}
                </p>
              </div>

              {/* Artful Trio Mosaic Preview */}
              <div className="flex shrink-0 justify-center -space-x-3 pt-2 sm:-space-x-4 md:justify-end">
                {(['baklava', 'kunafa', 'macaron'] as const).map((key, idx) => (
                  <div
                    key={key}
                    className={`size-16 overflow-hidden rounded-2xl border-2 border-saffron/60 bg-obsidian shadow-lg transition-transform duration-500 group-hover:scale-105 sm:size-20 ${
                      idx === 1 ? '-translate-y-2 z-10' : 'translate-y-1'
                    }`}
                  >
                    <PatisserieImage
                      src={IMG.product(key)}
                      alt={key}
                      className="size-full"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-5">
              <span className="text-xs font-semibold text-saffron">
                ✦ {l({ ar: 'شاملة كارت إهداء مكتوب بخط اليد', en: 'Includes handwritten gift card' })}
              </span>
              <Link
                to="/bundles"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-berry px-6 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-cocoa"
              >
                <span>{l({ ar: 'تصفح الباقات', en: 'Explore Gift Boxes' })}</span>
                <ArrowIcon className="size-4" />
              </Link>
            </div>
          </div>

          {/* Right Stacked Bento Cards */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
            {/* Catering Concierge Obsidian Card */}
            <Link
              to="/catering"
              className="group relative flex flex-col justify-between overflow-hidden rounded-[2rem] border border-saffron/40 bg-obsidian p-6 text-obsidian-ink shadow-md transition hover:-translate-y-1 hover:border-saffron"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-saffron">
                    {l({ ar: 'ضيافة خاصة', en: 'VIP Catering' })}
                  </span>
                  <h4 className="mt-1 font-display text-2xl">
                    {l({ ar: 'موائد الأفراح والشركات', en: 'Bespoke Event Tables' })}
                  </h4>
                </div>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-saffron/40 bg-obsidian-ink/10 text-saffron transition group-hover:bg-saffron group-hover:text-obsidian">
                  <ArrowIcon className="size-4" />
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-obsidian-ink/75">
                {l({
                  ar: 'تنسيق صواني فاخرة وبار حلويات حي لضيوفك مع فريق ضيافة متكامل.',
                  en: 'Custom dessert bars & luxury brass trays tailored to your guest list.',
                })}
              </p>
            </Link>

            {/* Interactive SWEET10 Copy Voucher Card */}
            <div className="flex flex-col justify-between rounded-[2rem] border border-line bg-ivory/90 p-6 shadow-xs backdrop-blur-md">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-pistachio">
                    {l({ ar: 'هدية أول طلب', en: 'Welcome Privilege' })}
                  </span>
                  <h4 className="mt-0.5 font-display text-2xl text-cocoa">
                    {l({ ar: 'خصم ١٠٪ بكود SWEET10', en: '10% Off with SWEET10' })}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={copyPromoCode}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-saffron/55 bg-saffron/15 px-3.5 py-2 text-xs font-bold text-saffron transition hover:bg-saffron hover:text-obsidian"
                >
                  {copiedPromo ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  <span>{copiedPromo ? l({ ar: 'تم النسخ', en: 'Copied' }) : 'SWEET10'}</span>
                </button>
              </div>
              <p className="mt-2 text-xs text-espresso/80">
                {l({
                  ar: 'استخدم الكود عند الدفع للطلبات فوق ٣٠٠ ج.م.',
                  en: 'Apply at checkout on orders above 300 EGP.',
                })}
              </p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Dual-Track Infinite Horizontal Dessert Showcase Marquee */}
      {showcase.length > 0 && (
        <section className="space-y-6 border-y border-line bg-ivory/55 py-12 backdrop-blur-sm">
          <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4 md:px-8">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-saffron">
                {l({ ar: 'معرض المخبز الحي', en: 'Live Atelier Gallery' })}
              </span>
              <h2 className="mt-1 font-display text-2xl text-cocoa md:text-3xl">
                {l({ ar: 'تشكيلة تتجدد كل صباح', en: 'Fresh from the patisserie bench' })}
              </h2>
            </div>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-sugar/85 px-3.5 py-1.5 text-[11px] font-semibold text-espresso">
              <Sparkles className="size-3.5 text-saffron" />
              {l({ ar: 'اضغط على أي قطعة للمعاينة السريعة', en: 'Tap any creation for quick view' })}
            </span>
          </div>

          <Marquee durationSec={55} reverse={lang === 'ar'} gapPx={16} copiesPerHalf={1}>
            {showcase.slice(0, 12).map(p => (
              <div
                key={p.id}
                dir={lang === 'ar' ? 'rtl' : 'ltr'}
                className="group flex w-56 shrink-0 flex-col overflow-hidden rounded-[1.75rem] border border-line/90 bg-ivory/92 p-2 text-start shadow-xs backdrop-blur-sm transition duration-300 hover:-translate-y-1.5 hover:border-saffron hover:shadow-lg sm:w-64"
              >
                <button
                  type="button"
                  onClick={() => setQuickProduct(p)}
                  className="aspect-[5/4] w-full overflow-hidden rounded-[1.35rem] bg-parchment text-start"
                >
                  <PatisserieImage
                    src={p.image}
                    alt={l(p.name)}
                    fallbackLabel={l(p.name)}
                    className="size-full transition-transform duration-500 group-hover:scale-106"
                  />
                </button>
                <div className="flex items-center justify-between gap-2 px-2 pb-1 pt-2.5">
                  <button
                    type="button"
                    onClick={() => setQuickProduct(p)}
                    className="min-w-0 flex-1 text-start"
                  >
                    <p className="truncate font-display text-base font-bold text-cocoa group-hover:text-saffron">
                      {l(p.name)}
                    </p>
                    <p className="mt-0.5 text-xs font-bold text-berry tabular-nums">
                      {p.basePrice} {t('currency')}
                    </p>
                  </button>
                  {p.stock > 0 && (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      onClick={() => add(p, p.sizes[0]?.id ?? 's')}
                      aria-label={`${t('add')} ${l(p.name)}`}
                      className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-berry text-white shadow-xs transition hover:bg-saffron hover:text-obsidian"
                    >
                      <Plus className="size-4" />
                    </motion.button>
                  )}
                </div>
              </div>
            ))}
          </Marquee>

          {/* Counter-scrolling Tasting Capsules Track */}
          <Marquee durationSec={46} reverse={lang !== 'ar'} gapPx={14} copiesPerHalf={2}>
            {showcase.slice(0, 10).map(p => (
              <button
                key={`pill-${p.id}`}
                type="button"
                dir={lang === 'ar' ? 'rtl' : 'ltr'}
                onClick={() => setQuickProduct(p)}
                className="group flex shrink-0 items-center gap-3 rounded-full border border-line bg-sugar/90 p-1.5 pe-4 shadow-xs transition hover:border-saffron hover:bg-parchment"
              >
                <PatisserieImage
                  src={p.image}
                  alt={l(p.name)}
                  fallbackLabel={l(p.name)}
                  className="size-11 shrink-0 rounded-full border border-saffron/35"
                />
                <div className="text-start">
                  <p className="whitespace-nowrap font-display text-sm font-bold text-cocoa group-hover:text-saffron">
                    {l(p.name)}
                  </p>
                  <p className="text-[11px] font-semibold text-berry tabular-nums">
                    {p.basePrice} {t('currency')}
                  </p>
                </div>
              </button>
            ))}
          </Marquee>
        </section>
      )}

      {/* Atelier Heritage Editorial Split */}
      <motion.section
        initial={{ opacity: 0.92, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 'some', margin: '120px' }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto max-w-7xl px-4 pt-16 md:px-8"
      >
        <div className="grid items-center gap-8 overflow-hidden rounded-[2rem] border border-line bg-ivory/90 p-5 shadow-xl backdrop-blur-md md:grid-cols-2 md:p-9">
          <div className="relative overflow-hidden rounded-[1.5rem] border border-line/70">
            <PatisserieImage
              src={IMG.about}
              alt={l({ ar: 'مطبخ حلاوة في الإسكندرية', en: 'Halawa Alexandria Kitchen' })}
              fallbackLabel="Halawa Atelier"
              className="aspect-[4/3] w-full transition-transform duration-700 hover:scale-105"
            />
            <div className="absolute bottom-4 start-4 rounded-2xl border border-saffron/45 bg-obsidian/85 px-4 py-2.5 text-obsidian-ink shadow-xl backdrop-blur-md">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-saffron">
                {l({ ar: 'تأسس منذ', en: 'Established' })}
              </p>
              <p className="font-display text-2xl font-bold tabular-nums">1998</p>
            </div>
          </div>

          <div className="space-y-5 px-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-saffron">
              <Award className="size-3.5" />
              {l({ ar: 'تراث الساحل منذ ١٩٩٨', en: 'Alexandria Craft Since 1998' })}
            </span>
            <h2 className="font-display text-3xl leading-tight text-cocoa md:text-4xl">
              {l({
                ar: 'بين رقائق الفيلو الشرقية ودقة الباتيسيري الفرنسي',
                en: 'Where Levantine filo craft meets French pastry precision',
              })}
            </h2>
            <p className="text-sm leading-relaxed text-espresso/90">
              {l({
                ar: 'نبدأ يومنا قبل شروق الشمس بعجن العجائن بالزبدة الفرنسية والسمن البلدي، وتحميص الفستق الحلبي في أفراننا الحجرية لتصل إليك كل قطعة طازجة ومقرمشة.',
                en: 'Before sunrise, our pastry chefs laminate cultured French butter, roast Aleppo pistachios in small batches, and draw syrup-glazed trays ready for same-day celebrations.',
              })}
            </p>

            <div className="grid grid-cols-3 gap-2 py-2 text-center sm:gap-3">
              <div className="rounded-2xl border border-line bg-sugar/75 p-2 sm:p-3">
                <p className="font-display text-xl font-bold text-berry tabular-nums sm:text-2xl">28+</p>
                <p className="text-[10px] font-semibold text-espresso/75 sm:text-[11px]">
                  {l({ ar: 'وصفة يومية', en: 'Daily Creations' })}
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-sugar/75 p-2 sm:p-3">
                <p className="font-display text-xl font-bold text-cocoa tabular-nums sm:text-2xl">05:00</p>
                <p className="text-[10px] font-semibold text-espresso/75 sm:text-[11px]">
                  {l({ ar: 'موعد الخَبز', en: 'Dawn Oven' })}
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-sugar/75 p-2 sm:p-3">
                <p className="font-display text-xl font-bold text-pistachio tabular-nums sm:text-2xl">100%</p>
                <p className="text-[10px] font-semibold text-espresso/75 sm:text-[11px]">
                  {l({ ar: 'مكونات طبيعية', en: 'Pure Butter' })}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-full bg-cocoa px-6 py-3 text-xs font-bold text-sugar transition hover:bg-berry"
              >
                <Flame className="size-3.5 text-saffron" />
                <span>{t('about')}</span>
              </Link>
              <Link
                to="/catering"
                className="inline-flex items-center gap-2 rounded-full border border-line bg-sugar px-6 py-3 text-xs font-bold text-cocoa transition hover:border-cocoa"
              >
                <span>{t('catering')}</span>
                <ArrowIcon className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </motion.section>

      <Occasions />
      <CustomBoxBuilder products={showcase} />
      <Process />
      <Testimonials />

      {/* Kafr Abdo Flagship & Express Delivery Closing Spotlight */}
      <section className="mx-auto max-w-7xl px-4 pb-6 md:px-8">
        <div className="grid items-center gap-6 overflow-hidden rounded-[2rem] border border-saffron/40 bg-obsidian p-7 text-obsidian-ink shadow-2xl md:grid-cols-[1.35fr_0.85fr] md:p-10">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-saffron/40 bg-obsidian-ink/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-saffron">
              <MapPin className="size-3.5" />
              {l({ ar: 'فرع كفر عبده الرئيسي · الإسكندرية', en: 'Kafr Abdo Flagship · Alexandria' })}
            </span>
            <h2 className="font-display text-3xl leading-tight md:text-4xl">
              {l({
                ar: 'تذوّق الفخامة طازجة في البوتيك أو اطلب التوصيل المبرد',
                en: 'Experience Dawn-Baked Luxury In-Boutique or via Express Courier',
              })}
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-obsidian-ink/75">
              {l({
                ar: 'نستقبلكم يومياً من ٩ صباحاً حتى ١٠ مساءً في كفر عبده، مع تتبع مباشر لطلبك لحظة بلحظة حتى باب منزلك.',
                en: 'Welcoming guests daily 9:00 AM – 10:00 PM in Kafr Abdo, paired with live temperature-controlled doorstep tracking.',
              })}
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-xs text-obsidian-ink/85">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-obsidian-ink/20 px-3.5 py-1.5">
                <Clock className="size-3.5 text-saffron" />
                {l({ ar: 'يومياً ٩ ص – ١٠ م', en: 'Daily 9 AM – 10 PM' })}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-obsidian-ink/20 px-3.5 py-1.5">
                <Truck className="size-3.5 text-saffron" />
                {l({ ar: 'توصيل مجاني +٥٠٠ ج.م', en: 'Free Delivery 500+ EGP' })}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Link
              to="/shop"
              className="flex items-center justify-between rounded-2xl bg-saffron px-6 py-4 text-sm font-bold text-obsidian shadow-lg transition hover:bg-obsidian-ink"
            >
              <span>{t('heroCta')}</span>
              <ArrowIcon className="size-4" />
            </Link>
            <Link
              to="/track"
              className="flex items-center justify-between rounded-2xl border border-obsidian-ink/25 bg-obsidian-ink/10 px-6 py-4 text-sm font-bold text-obsidian-ink backdrop-blur-sm transition hover:border-saffron hover:bg-obsidian-ink/15"
            >
              <span className="inline-flex items-center gap-2">
                <Navigation className="size-4 text-saffron" />
                {t('track')}
              </span>
              <ArrowIcon className="size-4 text-saffron" />
            </Link>
          </div>
        </div>
      </section>

      <QuickViewModal product={quickProduct} onClose={() => setQuickProduct(null)} />
    </>
  );
}
