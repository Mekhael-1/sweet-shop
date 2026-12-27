import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Heart, Sparkles, Star, X, AlertTriangle, ArrowUpRight, ArrowUpLeft } from 'lucide-react';
import type { Product } from '@shared/types';
import { useI18n } from '../lib/i18n';
import { useCart } from '../lib/cart';
import { useWishlist } from '../lib/wishlist';
import PatisserieImage from './PatisserieImage';

interface Props {
  product: Product | null;
  onClose: () => void;
}

export default function QuickViewModal({ product, onClose }: Props) {
  const { l, t, lang, catLabel, allergenLabel } = useI18n();
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const [sizeId, setSizeId] = useState('');
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (product) {
      setSizeId(product.sizes[0]?.id ?? 's');
      setJustAdded(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  const activeSize = product?.sizes.find(s => s.id === sizeId) ?? product?.sizes[0];
  const price = product && activeSize ? product.basePrice + activeSize.priceDelta : 0;
  const ArrowIcon = lang === 'ar' ? ArrowUpLeft : ArrowUpRight;
  const fav = product ? has(product.id) : false;

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-cocoa/55 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={l(product.name)}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            onClick={e => e.stopPropagation()}
            className="relative grid max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-line bg-ivory shadow-2xl md:grid-cols-[1.05fr_1fr] md:overflow-hidden"
          >
            <div className="absolute end-4 top-4 z-10 flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggle(product.id)}
                aria-label={t('favoritesOnly')}
                className={`flex size-9 items-center justify-center rounded-full border shadow-sm transition ${
                  fav
                    ? 'border-berry bg-berry text-white'
                    : 'border-line bg-ivory/90 text-cocoa hover:border-berry hover:text-berry'
                }`}
              >
                <Heart className={`size-4 ${fav ? 'fill-current' : ''}`} />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="flex size-9 items-center justify-center rounded-full border border-line bg-ivory/90 text-cocoa shadow-sm transition hover:bg-parchment"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="relative aspect-[4/3] shrink-0 md:aspect-auto md:h-full">
              <PatisserieImage
                src={product.image}
                alt={l(product.name)}
                fallbackLabel={l(product.name)}
                className="size-full min-h-[200px] md:min-h-[260px]"
              />
              <div className="absolute start-4 top-4 flex flex-wrap gap-1.5">
                {product.bestSeller && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-obsidian/85 px-3 py-1 text-[11px] font-semibold text-obsidian-ink backdrop-blur-sm">
                    <Sparkles className="size-3 text-saffron" />
                    {t('bestSellerBadge')}
                  </span>
                )}
                {product.glutenFree && (
                  <span className="rounded-full bg-pistachio/90 px-2.5 py-1 text-[11px] font-semibold text-white">
                    {t('gf')}
                  </span>
                )}
                {product.sugarFree && (
                  <span className="rounded-full bg-berry/90 px-2.5 py-1 text-[11px] font-semibold text-white">
                    {t('sf')}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-between gap-5 p-6 md:p-7">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 pe-20">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-saffron">
                    {catLabel(product.category)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-espresso">
                    <Star className="size-3.5 fill-saffron text-saffron" />
                    <span className="tabular-nums">4.9</span>
                  </span>
                </div>

                <h2 className="font-display text-3xl leading-tight text-cocoa">{l(product.name)}</h2>
                <p className="text-sm leading-relaxed text-espresso">{l(product.description)}</p>

                {(product.ingredients.ar || product.ingredients.en || product.allergens.length > 0 || product.flavor) && (
                  <div className="space-y-1.5 rounded-2xl border border-line bg-sugar/70 p-3.5 text-xs text-espresso">
                    {product.flavor && (
                      <p>
                        <strong className="font-semibold text-cocoa">{t('flavorLabel')}:</strong>{' '}
                        <span className="capitalize">{product.flavor}</span>
                      </p>
                    )}
                    {(product.ingredients.ar || product.ingredients.en) && (
                      <p>
                        <strong className="font-semibold text-cocoa">{t('ingredients')}:</strong>{' '}
                        {l(product.ingredients)}
                      </p>
                    )}
                    {product.allergens.length > 0 && (
                      <p className="flex items-center gap-1.5 text-berry">
                        <AlertTriangle className="size-3.5 shrink-0" />
                        <span>
                          <strong>{t('allergens')}:</strong>{' '}
                          {product.allergens.map(allergenLabel).join(' · ')}
                        </span>
                      </p>
                    )}
                  </div>
                )}

                <div className="space-y-2 pt-1">
                  <span className="block text-xs font-semibold uppercase tracking-wider text-espresso/80">
                    {t('selectSize')}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map(s => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSizeId(s.id)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                          sizeId === s.id
                            ? 'border-cocoa bg-cocoa text-sugar shadow-sm'
                            : 'border-line bg-sugar text-cocoa hover:border-cocoa/50'
                        }`}
                      >
                        {l(s.label)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-3 border-t border-line pt-4">
                <div className="flex items-baseline justify-between">
                  <span className="font-display text-3xl font-bold text-berry tabular-nums">
                    {price} <span className="font-body text-sm font-medium">{t('currency')}</span>
                  </span>
                  <span className="text-xs font-medium text-espresso/80 tabular-nums">
                    {product.stock > 0 ? `${product.stock} ${t('left')}` : t('soldOut')}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    disabled={product.stock === 0}
                    onClick={() => {
                      add(product, sizeId || product.sizes[0]?.id || 's');
                      setJustAdded(true);
                      setTimeout(() => setJustAdded(false), 1600);
                    }}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-berry px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-berry/90 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {justAdded ? <Check className="size-4" /> : null}
                    {product.stock === 0 ? t('soldOut') : justAdded ? t('added') : t('add')}
                  </motion.button>
                  <Link
                    to={`/product/${product.slug}`}
                    onClick={onClose}
                    className="inline-flex items-center gap-1 rounded-full border border-line bg-sugar px-4 py-3 text-xs font-semibold text-cocoa transition hover:border-cocoa/40"
                  >
                    {t('viewDetails')}
                    <ArrowIcon className="size-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
