import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  Eye,
  Gift,
  Heart,
  Package,
  Plus,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import type { Product } from '@shared/types';
import { IMG } from '@shared/assets';
import { assetUrl } from '../lib/assets';
import { api } from '../lib/api';
import { useCart } from '../lib/cart';
import { useI18n } from '../lib/i18n';
import { useWishlist } from '../lib/wishlist';
import PatisserieImage from '../components/PatisserieImage';
import QuickViewModal from '../components/QuickViewModal';

type FilterTab = 'all' | 'family' | 'corporate' | 'celebration';

export default function Bundles() {
  const { l, t, lang } = useI18n();
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const [bundles, setBundles] = useState<Product[]>([]);
  const [all, setAll] = useState<Map<string, Product>>(new Map());
  const [tab, setTab] = useState<FilterTab>('all');
  const [addedId, setAddedId] = useState<string | null>(null);
  const [quickProduct, setQuickProduct] = useState<Product | null>(null);

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  useEffect(() => {
    api<Product[]>('/api/bundles').then(setBundles).catch(() => {});
    api<Product[]>('/api/products')
      .then(r => setAll(new Map(r.map(p => [p.id, p]))))
      .catch(() => {});
  }, []);

  const visibleBundles = useMemo(() => {
    const ordered = [...bundles].sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0));
    if (tab === 'all') return ordered;
    if (tab === 'family') {
      return ordered.filter(b => b.occasions?.some(o => o === 'ramadan' || o === 'eid' || o === 'birthday'));
    }
    if (tab === 'corporate') {
      return ordered.filter(b => b.occasions?.includes('corporate'));
    }
    return ordered.filter(b => b.occasions?.some(o => o === 'wedding' || o === 'graduation'));
  }, [bundles, tab]);

  const filterTabs: { id: FilterTab; label: { ar: string; en: string } }[] = [
    { id: 'all', label: { ar: 'كل الباقات', en: 'All Collections' } },
    { id: 'family', label: { ar: 'عائلية ومواسم', en: 'Family & Gatherings' } },
    { id: 'corporate', label: { ar: 'شركات وضيافة', en: 'Tea & Corporate' } },
    { id: 'celebration', label: { ar: 'هدايا وأفراح', en: 'Gifting & Milestones' } },
  ];

  const maxSaving = bundles.reduce((m, b) => Math.max(m, b.saving ?? 0), 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
      {/* Luxury Obsidian Editorial Hero */}
      <section className="relative mb-10 overflow-hidden rounded-[2.25rem] border border-saffron/40 bg-obsidian text-obsidian-ink shadow-2xl">
        <img
          src={assetUrl(IMG.product('eid-box'))}
          alt={t('bundles')}
          className="absolute inset-0 size-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian/95 via-obsidian/88 to-obsidian/70 md:bg-gradient-to-r md:rtl:bg-gradient-to-l md:from-obsidian md:via-obsidian/92 md:to-obsidian/65" />

        <div className="relative grid items-center gap-6 p-5 sm:gap-8 sm:p-7 md:grid-cols-[1.3fr_0.9fr] md:p-12">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-saffron/40 bg-obsidian-ink/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-saffron backdrop-blur-md">
              <Gift className="size-3.5" />
              {l({ ar: 'تشكيلات هدايا فاخرة', en: 'Signature Gift Atelier' })}
            </span>
            <h1 className="font-display text-3xl leading-tight sm:text-4xl md:text-5xl">{t('bundles')}</h1>
            <p className="max-w-xl text-sm leading-relaxed text-obsidian-ink/80 md:text-base">
              {l({
                ar: 'علب مختارة بعناية من أشهر أصنافنا الشرقية والغربية، مغلفة بشريط الحرير الذهبي وجاهزة للإهداء بخصومات خاصة على المجموعة.',
                en: 'Ready-to-gift assortments uniting our iconic Levantine and French pastries—dressed in gold silk ribbon at curated set savings.',
              })}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="rounded-2xl border border-saffron/30 bg-obsidian-ink/10 p-4 backdrop-blur-md">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-saffron">
                {l({ ar: 'التشكيلات', en: 'Curations' })}
              </p>
              <p className="mt-1 font-display text-3xl font-bold tabular-nums">
                {bundles.length || 4}
              </p>
              <p className="text-xs text-obsidian-ink/70">
                {l({ ar: 'صناديق منسّقة', en: 'Boutique Boxes' })}
              </p>
            </div>
            <div className="rounded-2xl border border-saffron/30 bg-obsidian-ink/10 p-4 backdrop-blur-md">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-saffron">
                {l({ ar: 'توفير حتى', en: 'Save Up To' })}
              </p>
              <p className="mt-1 font-display text-3xl font-bold text-saffron tabular-nums">
                {maxSaving || 90} <span className="font-body text-xs">{t('currency')}</span>
              </p>
              <p className="text-xs text-obsidian-ink/70">
                {l({ ar: 'عن الشراء الفردي', en: 'vs Single Items' })}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {filterTabs.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                tab === item.id
                  ? 'border border-saffron bg-cocoa text-sugar shadow-sm'
                  : 'border border-line bg-ivory/90 text-cocoa hover:border-saffron/60 hover:bg-parchment'
              }`}
            >
              {l(item.label)}
            </button>
          ))}
        </div>

        <span className="text-xs font-semibold text-espresso/75 tabular-nums">
          {visibleBundles.length} {l({ ar: 'باقة متاحة للعرض', en: 'curated boxes shown' })}
        </span>
      </div>

      {/* Modern 2-Column Luxury Bundle Cards Grid */}
      <div className="grid gap-7 lg:grid-cols-2">
        {visibleBundles.map((b, i) => {
          const isJustAdded = addedId === b.id;
          const fav = has(b.id);
          const totalPieces = b.bundleItems?.reduce((sum, it) => sum + it.qty, 0) ?? 0;
          const discountPct = b.saving ? Math.round((b.saving / (b.basePrice + b.saving)) * 100) : 0;

          return (
            <motion.article
              key={b.id}
              initial={{ opacity: 0.92, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some', margin: '120px' }}
              transition={{ duration: 0.35, delay: Math.min(i * 0.05, 0.15) }}
              className="group relative flex flex-col justify-between overflow-hidden rounded-[2rem] border border-line/90 bg-ivory/92 p-3 shadow-sm backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-saffron/70 hover:shadow-2xl"
            >
              <div>
                {/* Inset Photo Stage */}
                <div className="relative aspect-[16/10] overflow-hidden rounded-[1.5rem] bg-parchment">
                  <Link to={`/product/${b.slug}`} className="block size-full">
                    <PatisserieImage
                      src={b.image}
                      alt={l(b.name)}
                      fallbackLabel={l(b.name)}
                      loading="lazy"
                      className="size-full transition-transform duration-700 group-hover:scale-106"
                    />
                  </Link>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-obsidian/80 via-obsidian/25 to-transparent" />

                  {/* Top Badges & Controls */}
                  <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {b.saving ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-pistachio px-3 py-1 text-[11px] font-bold text-white shadow-md tabular-nums">
                          <Sparkles className="size-3" />
                          {l({ ar: 'وفّر', en: 'Save' })} {b.saving} {t('currency')}
                          {discountPct > 0 ? ` (${discountPct}%)` : ''}
                        </span>
                      ) : null}
                      {b.stock === 0 && (
                        <span className="rounded-full bg-obsidian/85 px-3 py-1 text-[11px] font-bold text-saffron backdrop-blur-md">
                          {t('soldOut')}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setQuickProduct(b)}
                        aria-label={t('quickView')}
                        className="flex size-8 items-center justify-center rounded-full border border-obsidian-ink/20 bg-obsidian/70 text-obsidian-ink backdrop-blur-md transition hover:border-saffron hover:bg-saffron hover:text-obsidian"
                      >
                        <Eye className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggle(b.id)}
                        aria-label={l({ ar: 'إضافة للمفضلة', en: 'Add to wishlist' })}
                        aria-pressed={fav}
                        className={`flex size-8 items-center justify-center rounded-full border backdrop-blur-md transition ${
                          fav
                            ? 'border-berry bg-berry text-white'
                            : 'border-obsidian-ink/20 bg-obsidian/70 text-obsidian-ink hover:border-berry'
                        }`}
                      >
                        <Heart className={`size-3.5 ${fav ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>

                  {/* Bottom Meta Pill over photo vignette */}
                  <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-between text-[11px] font-semibold text-obsidian-ink">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-obsidian-ink/20 bg-obsidian/65 px-3 py-1 backdrop-blur-md">
                      <Package className="size-3 text-saffron" />
                      {b.bundleItems?.length ?? 0} {l({ ar: 'أصناف مختارة', en: 'Creations' })} ·{' '}
                      <span className="tabular-nums">{totalPieces}</span> {l({ ar: 'قطعة/عبوة', en: 'pcs' })}
                    </span>
                  </div>
                </div>

                {/* Bundle Details */}
                <div className="space-y-4 px-2.5 pt-4">
                  <div>
                    <h2 className="font-display text-2xl leading-snug text-cocoa md:text-3xl">
                      <Link to={`/product/${b.slug}`} className="transition hover:text-saffron">
                        {l(b.name)}
                      </Link>
                    </h2>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-espresso/85">
                      {l(b.description)}
                    </p>
                  </div>

                  {/* Visual "Inside This Box" Mini Thumbnail Mosaic */}
                  <div className="space-y-2 rounded-2xl border border-line/70 bg-sugar/65 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-saffron">
                      {l({ ar: 'محتويات الباقة', en: 'Inside This Gift Box' })}
                    </p>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {b.bundleItems?.map(it => {
                        const prod = all.get(it.productId);
                        return (
                          <button
                            key={it.productId}
                            type="button"
                            onClick={() => prod && setQuickProduct(prod)}
                            className="flex items-center gap-2 rounded-xl border border-line bg-ivory/90 p-1.5 text-start transition hover:border-saffron"
                          >
                            <PatisserieImage
                              src={prod?.image ?? IMG.product(it.productId)}
                              alt={prod ? l(prod.name) : it.productId}
                              className="size-9 shrink-0 rounded-lg"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[11px] font-bold text-cocoa">
                                {prod ? l(prod.name) : it.productId}
                              </p>
                              <p dir="ltr" className="text-[10px] font-bold text-saffron tabular-nums">
                                ×{it.qty}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Tactile Pricing & CTA Capsule */}
              <div className="mx-1 mb-1 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-parchment/60 p-3 sm:mx-2 sm:ps-4">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-3xl font-bold text-cocoa tabular-nums">
                      {b.basePrice}
                    </span>
                    <span className="text-xs font-semibold text-espresso">{t('currency')}</span>
                    {b.saving ? (
                      <span className="text-xs text-espresso/55 line-through tabular-nums">
                        {b.basePrice + b.saving}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/product/${b.slug}`}
                    className="rounded-xl border border-line bg-sugar px-3.5 py-2.5 text-xs font-bold text-cocoa transition hover:border-saffron"
                  >
                    {l({ ar: 'التفاصيل', en: 'Details' })}
                  </Link>

                  {b.stock === 0 ? (
                    <span className="rounded-xl bg-ivory px-4 py-2.5 text-xs font-semibold text-espresso/75">
                      {t('soldOut')}
                    </span>
                  ) : (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        add(b, b.sizes[0]?.id ?? 's');
                        setAddedId(b.id);
                        setTimeout(() => setAddedId(null), 1300);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold shadow-sm transition ${
                        isJustAdded
                          ? 'bg-pistachio text-white'
                          : 'bg-berry text-white hover:bg-saffron hover:text-obsidian'
                      }`}
                    >
                      {isJustAdded ? <Check className="size-4" /> : <Plus className="size-4" />}
                      <span>{isJustAdded ? t('added') : t('add')}</span>
                    </motion.button>
                  )}
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Gift Atelier Guarantees + Bespoke Callout */}
      <section className="mt-14 space-y-6">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              icon: Award,
              title: { ar: 'تغليف حريري فاخر', en: 'Signature Ribbon Packaging' },
              desc: {
                ar: 'كل باقة تأتي داخل علبة حلاوة الصلبة مع شريط ذهبي وكارت إهداء مكتوب.',
                en: 'Presented in rigid keepsake boxes sealed with gold satin ribbon and handwritten notes.',
              },
            },
            {
              icon: ShieldCheck,
              title: { ar: 'نكهات متوازنة الطزاجة', en: 'Baked & Packed Same Morning' },
              desc: {
                ar: 'نُعد محتويات الصندوق قبل الشحن بساعات لضمان قرمشة الفستق وطزاجة العجائن.',
                en: 'Curated hours before dispatch so filo stays crisp and truffles stay velvety.',
              },
            },
            {
              icon: Truck,
              title: { ar: 'إرسال مباشر للمُهدى إليه', en: 'Direct Recipient Delivery' },
              desc: {
                ar: 'يمكنك إدخال عنوان المستلم ورسالة الإهداء في صفحة إتمام الطلب.',
                en: 'Send directly to friends or clients with your personal greeting added at checkout.',
              },
            },
          ].map((perk, idx) => {
            const Icon = perk.icon;
            return (
              <div
                key={idx}
                className="rounded-[1.75rem] border border-line bg-ivory/90 p-6 shadow-xs backdrop-blur-md"
              >
                <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-parchment text-saffron">
                  <Icon className="size-5" />
                </div>
                <h3 className="font-display text-xl text-cocoa">{l(perk.title)}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-espresso/85">{l(perk.desc)}</p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col items-start justify-between gap-4 rounded-[2rem] border border-saffron/35 bg-ivory/90 p-6 shadow-sm backdrop-blur-md sm:flex-row sm:items-center md:p-8">
          <div className="space-y-1">
            <h3 className="font-display text-2xl text-cocoa">
              {l({ ar: 'تبحث عن هدايا للشركات أو أعداد كبيرة؟', en: 'Planning Corporate Gifting or Large Events?' })}
            </h3>
            <p className="text-xs text-espresso/85 sm:text-sm">
              {l({
                ar: 'فريق الضيافة ينسق علب مخصصة بشعار مناسبتك أو طاولات عرض متكاملة.',
                en: 'Our bespoke concierge creates monogrammed corporate tins and full dessert stations.',
              })}
            </p>
          </div>
          <Link
            to="/catering"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-cocoa px-6 py-3 text-xs font-bold text-sugar transition hover:bg-berry"
          >
            <span>{t('catering')}</span>
            <ArrowIcon className="size-4" />
          </Link>
        </div>
      </section>

      <QuickViewModal product={quickProduct} onClose={() => setQuickProduct(null)} />
    </div>
  );
}
