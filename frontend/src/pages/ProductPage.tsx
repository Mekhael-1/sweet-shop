import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, ArrowLeft, ArrowRight, Check, Clock, Flame, Gift, Heart, Minus, Plus, ShoppingBag, Sparkles, Star, ZoomIn } from 'lucide-react';
import type { Product } from '@shared/types';
import { api } from '../lib/api';
import { useI18n } from '../lib/i18n';
import { useCart } from '../lib/cart';
import { useWishlist } from '../lib/wishlist';
import ProductCard from '../components/ProductCard';
import PatisserieImage from '../components/PatisserieImage';
import QuickViewModal from '../components/QuickViewModal';

export default function ProductPage() {
  const { slug } = useParams();
  const { l, t, lang, catLabel, allergenLabel } = useI18n();
  const { add, setOpen } = useCart();
  const { has, toggle } = useWishlist();
  const [d, setD] = useState<{ product: Product; related: Product[] } | null>(null);
  const [err, setErr] = useState('');
  const [size, setSize] = useState('s');
  const [qty, setQty] = useState(1);
  const [zoom, setZoom] = useState(false);
  const [added, setAdded] = useState(false);
  const [quickProduct, setQuickProduct] = useState<Product | null>(null);

  useEffect(() => {
    setD(null);
    setErr('');
    setQty(1);
    setZoom(false);
    api<{ product: Product; related: Product[] }>(`/api/products/${slug}`)
      .then(res => {
        setD(res);
        setSize(res.product.sizes[0]?.id ?? 's');
      })
      .catch(e => setErr((e as Error).message || t('notFound')));
  }, [slug]);

  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  if (err) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="rounded-3xl border border-line bg-ivory p-10 shadow-xs">
          <h1 className="font-display text-3xl text-cocoa">{t('notFound')}</h1>
          <p className="mt-2 text-xs text-espresso/75">{err}</p>
          <Link
            to="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-cocoa px-6 py-3 text-xs font-bold text-sugar transition hover:bg-berry"
          >
            <BackIcon className="size-4" />
            <span>{t('shop')}</span>
          </Link>
        </div>
      </div>
    );
  }

  if (!d) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-3xl bg-parchment" />
          <div className="space-y-4">
            <div className="h-6 w-32 animate-pulse rounded-full bg-parchment" />
            <div className="h-12 w-3/4 animate-pulse rounded-2xl bg-parchment" />
            <div className="h-24 animate-pulse rounded-2xl bg-parchment" />
          </div>
        </div>
      </div>
    );
  }

  const p = d.product;
  const fav = has(p.id);
  const activeSize = p.sizes.find(s => s.id === size) ?? p.sizes[0];
  const currentPrice = p.basePrice + (activeSize?.priceDelta ?? 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-espresso/75">
        <Link to="/" className="hover:text-berry">{t('home')}</Link>
        <span>/</span>
        <Link to={`/shop?category=${p.category}`} className="hover:text-berry">{catLabel(p.category)}</Link>
        <span>/</span>
        <span className="font-semibold text-cocoa">{l(p.name)}</span>
      </nav>

      <div className="grid items-start gap-10 md:grid-cols-2">
        {/* Product Photo with Click-to-Zoom */}
        <div className="relative overflow-hidden rounded-3xl border border-line bg-ivory shadow-sm">
          <div
            onClick={() => setZoom(!zoom)}
            className={`cursor-zoom-in overflow-hidden transition-transform duration-500 ${
              zoom ? 'scale-125 cursor-zoom-out' : 'hover:scale-[1.02]'
            }`}
          >
            <PatisserieImage
              src={p.image}
              alt={l(p.name)}
              fallbackLabel={l(p.name)}
              className="aspect-square w-full"
            />
          </div>
          <button
            type="button"
            onClick={() => setZoom(!zoom)}
            aria-label="Toggle zoom"
            className="absolute bottom-4 end-4 flex size-10 items-center justify-center rounded-full border border-line bg-ivory/90 text-cocoa shadow-md backdrop-blur-sm"
          >
            <ZoomIn className="size-4" />
          </button>
        </div>

        {/* Details */}
        <div className="space-y-6 rounded-3xl border border-line bg-ivory p-6 shadow-xs md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-parchment px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-saffron">
              {catLabel(p.category)}
            </span>
            <div className="flex items-center gap-2">
              {p.bestSeller && (
                <span className="inline-flex items-center gap-1 rounded-full bg-cocoa px-3 py-1 text-[11px] font-semibold text-sugar">
                  <Sparkles className="size-3 text-saffron" />
                  {t('bestSellerBadge')}
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-espresso tabular-nums">
                <Star className="size-4 fill-saffron text-saffron" />
                4.9
              </span>
              <motion.button
                type="button"
                whileTap={{ scale: 0.85 }}
                onClick={() => toggle(p.id)}
                aria-label={t('favoritesOnly')}
                className={`flex size-8 items-center justify-center rounded-full border transition ${
                  fav
                    ? 'border-berry bg-berry text-white'
                    : 'border-line bg-sugar text-cocoa hover:border-berry hover:text-berry'
                }`}
              >
                <Heart className={`size-4 ${fav ? 'fill-current' : ''}`} />
              </motion.button>
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-3xl leading-tight text-cocoa sm:text-4xl md:text-5xl">
              {l(p.name)}
            </h1>
            <p className="text-sm leading-relaxed text-espresso">{l(p.description)}</p>
          </div>

          {/* Dietary Tags */}
          {(p.glutenFree || p.sugarFree) && (
            <div className="flex flex-wrap gap-2">
              {p.glutenFree && (
                <span className="rounded-full bg-pistachio/15 px-3 py-1 text-xs font-semibold text-pistachio">
                  ✓ {t('gf')}
                </span>
              )}
              {p.sugarFree && (
                <span className="rounded-full bg-berry/15 px-3 py-1 text-xs font-semibold text-berry">
                  ✓ {t('sf')}
                </span>
              )}
            </div>
          )}

          {/* Ingredients, Flavor & Allergens */}
          {(p.ingredients.ar || p.ingredients.en || p.allergens.length > 0 || p.flavor) && (
            <div className="space-y-2 rounded-2xl border border-line bg-sugar/70 p-4 text-xs text-espresso">
              {p.flavor && (
                <p>
                  <strong className="font-semibold text-cocoa">{t('flavorLabel')}:</strong>{' '}
                  <span className="capitalize">{p.flavor}</span>
                </p>
              )}
              {(p.ingredients.ar || p.ingredients.en) && (
                <p className="leading-relaxed">
                  <strong className="font-semibold text-cocoa">{t('ingredients')}:</strong>{' '}
                  {l(p.ingredients)}
                </p>
              )}
              {p.allergens.length > 0 && (
                <p className="flex items-center gap-1.5 text-berry">
                  <AlertTriangle className="size-4 shrink-0" />
                  <span>
                    <strong>{t('allergens')}:</strong> {p.allergens.map(allergenLabel).join(' · ')}
                  </span>
                </p>
              )}
            </div>
          )}

          {/* Sizes */}
          <div className="space-y-2.5">
            <span className="block text-xs font-bold uppercase tracking-wider text-espresso/80">
              {t('selectSize')}
            </span>
            <div className="flex flex-wrap gap-2">
              {p.sizes.map(s => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSize(s.id)}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                    size === s.id
                      ? 'border-cocoa bg-cocoa text-sugar shadow-sm'
                      : 'border-line bg-sugar text-cocoa hover:border-cocoa/45'
                  }`}
                >
                  {l(s.label)}
                  {s.priceDelta > 0 && (
                    <span className="ms-1.5 opacity-75 tabular-nums">+{s.priceDelta}</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Price + Quantity Stepper + Actions */}
          <div className="space-y-4 border-t border-line pt-5">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="font-display text-4xl font-bold text-berry tabular-nums">
                  {currentPrice * qty}
                </span>
                <span className="ms-1.5 text-sm font-medium text-espresso">{t('currency')}</span>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold tabular-nums ${
                  p.stock === 0
                    ? 'bg-parchment text-espresso/70'
                    : p.stock <= 5
                      ? 'bg-saffron/20 text-caramel'
                      : 'bg-pistachio/15 text-pistachio'
                }`}
              >
                {p.stock > 0 ? `${p.stock} ${t('left')}` : t('soldOut')}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {p.stock > 0 && (
                <div className="flex items-center gap-1 rounded-full border border-line bg-sugar px-2 py-1.5">
                  <button
                    type="button"
                    aria-label="-"
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                    className="flex size-8 items-center justify-center rounded-full text-cocoa transition hover:bg-parchment"
                  >
                    <Minus className="size-3.5" />
                  </button>
                  <span className="min-w-7 text-center text-sm font-bold tabular-nums">{qty}</span>
                  <button
                    type="button"
                    aria-label="+"
                    onClick={() => setQty(q => Math.min(p.stock, q + 1))}
                    className="flex size-8 items-center justify-center rounded-full text-cocoa transition hover:bg-parchment"
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>
              )}

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                disabled={!p.stock}
                onClick={() => {
                  add(p, size || p.sizes[0]?.id || 's', false, qty);
                  setAdded(true);
                  setTimeout(() => setAdded(false), 1800);
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-berry px-8 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-berry/90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {added ? <Check className="size-4" /> : <ShoppingBag className="size-4" />}
                <span>{p.stock === 0 ? t('soldOut') : added ? t('added') : t('add')}</span>
              </motion.button>
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="rounded-full border border-line bg-sugar px-5 py-3.5 text-xs font-semibold text-cocoa transition hover:border-cocoa/45"
              >
                {t('cart')}
              </button>
            </div>

            {/* Freshness & Gift Care Strip */}
            <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-line/80 bg-sugar/65 p-2.5 text-center text-[10px] text-espresso/85 sm:gap-2 sm:p-3 sm:text-[11px]">
              <div className="flex flex-col items-center gap-1">
                <Flame className="size-4 text-saffron" />
                <span>{l({ ar: 'خَبز يومي طازج', en: 'Baked Daily' })}</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Gift className="size-4 text-berry" />
                <span>{l({ ar: 'تغليف هدايا فاخر', en: 'Luxury Box' })}</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <Clock className="size-4 text-pistachio" />
                <span>{l({ ar: 'توصيل في الموعد', en: 'Timed Slot' })}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {d.related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-3xl text-cocoa">
            {l({ ar: 'قد يعجبك أيضاً', en: 'Pair it with' })}
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {d.related.map((r, idx) => (
              <ProductCard key={r.id} p={r} index={idx} onQuickView={setQuickProduct} />
            ))}
          </div>
        </section>
      )}

      <QuickViewModal product={quickProduct} onClose={() => setQuickProduct(null)} />
    </div>
  );
}
