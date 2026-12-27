import { useState, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Eye, Heart, Plus, Sparkles, Star } from 'lucide-react';
import type { Product } from '@shared/types';
import { useI18n } from '../lib/i18n';
import { useCart } from '../lib/cart';
import { useWishlist } from '../lib/wishlist';
import PatisserieImage from './PatisserieImage';

interface Props {
  p: Product;
  onQuickView?: (p: Product) => void;
  index?: number;
}

export default function ProductCard({ p, onQuickView, index = 0 }: Props) {
  const { l, t, catLabel } = useI18n();
  const { add } = useCart();
  const { has, toggle } = useWishlist();

  const [sizeId, setSizeId] = useState(() => p.sizes[0]?.id ?? 's');
  const [justAdded, setJustAdded] = useState(false);
  const [glow, setGlow] = useState<{ x: number; y: number } | null>(null);

  const fav = has(p.id);
  const activeSize = p.sizes.find(s => s.id === sizeId) ?? p.sizes[0];
  const displayPrice = p.basePrice + (activeSize?.priceDelta ?? 0);

  const handleMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setGlow({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const handleAdd = () => {
    if (p.stock === 0) return;
    add(p, activeSize?.id ?? 's');
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1300);
  };

  return (
    <motion.article
      initial={{ opacity: 0.9, y: 12, scale: 0.99 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 'some', margin: '120px' }}
      transition={{ duration: 0.32, delay: Math.min(index * 0.03, 0.12), ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6 }}
      onMouseMove={handleMove}
      onMouseLeave={() => setGlow(null)}
      className="group relative flex flex-col overflow-hidden rounded-[2rem] border border-line/90 bg-ivory/92 p-2.5 shadow-[0_12px_34px_-16px_rgba(9,6,8,0.4)] backdrop-blur-md transition-[border-color,box-shadow] duration-300 hover:border-saffron/60 hover:shadow-[0_22px_46px_-16px_rgba(200,138,54,0.22)]"
    >
      {/* Interactive pointer spotlight sheen */}
      {glow && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-75 transition-opacity duration-300"
          style={{
            background: `radial-gradient(240px circle at ${glow.x}px ${glow.y}px, rgba(232,175,84,0.12), transparent 70%)`,
          }}
        />
      )}

      {/* Inset Sculpted Image Stage */}
      <div className="relative aspect-[5/4] overflow-hidden rounded-[1.45rem] bg-parchment">
        <Link to={`/product/${p.slug}`} className="block size-full">
          <PatisserieImage
            src={p.image}
            alt={l(p.name)}
            loading="lazy"
            fallbackLabel={l(p.name)}
            className="size-full transition-transform duration-700 ease-out group-hover:scale-107"
          />
        </Link>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-obsidian/65 via-obsidian/20 to-transparent" />

        {/* Top badges & Wishlist */}
        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {p.bestSeller && (
              <span className="inline-flex items-center gap-1 rounded-full border border-saffron/35 bg-obsidian/80 px-2.5 py-1 text-[10px] font-bold tracking-wide text-obsidian-ink shadow-sm backdrop-blur-md">
                <Sparkles className="size-3 text-saffron" />
                {t('bestSellerBadge')}
              </span>
            )}
            {p.glutenFree && (
              <span className="rounded-full bg-pistachio/90 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
                GF
              </span>
            )}
            {p.sugarFree && (
              <span className="rounded-full bg-berry/90 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs">
                SF
              </span>
            )}
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.8 }}
            onClick={() => toggle(p.id)}
            aria-label={fav ? t('remove') : t('favoritesOnly')}
            aria-pressed={fav}
            className={`pointer-events-auto flex size-8 shrink-0 items-center justify-center rounded-full border backdrop-blur-md transition ${
              fav
                ? 'border-berry bg-berry text-white shadow-sm'
                : 'border-obsidian-ink/25 bg-obsidian/65 text-obsidian-ink hover:border-berry hover:bg-berry'
            }`}
          >
            <Heart className={`size-3.5 ${fav ? 'fill-current' : ''}`} />
          </motion.button>
        </div>

        {/* Bottom overlay row: Low stock + Quick View */}
        <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2">
          {p.stock > 0 && p.stock <= 5 ? (
            <span className="rounded-full bg-saffron px-2.5 py-0.5 text-[10px] font-bold text-obsidian shadow-sm tabular-nums">
              {p.stock} {t('left')}
            </span>
          ) : (
            <span />
          )}

          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(p)}
              aria-label={`${t('quickView')} ${l(p.name)}`}
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-obsidian-ink/25 bg-obsidian/75 px-3 py-1 text-[11px] font-semibold text-obsidian-ink shadow-md backdrop-blur-md transition duration-200 hover:border-saffron hover:bg-saffron hover:text-obsidian md:translate-y-1 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100"
            >
              <Eye className="size-3.5" />
              <span className="hidden sm:inline">{t('quickView')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="relative flex flex-1 flex-col justify-between gap-3 px-2.5 pb-1.5 pt-3.5">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="truncate font-semibold uppercase tracking-[0.14em] text-saffron">
              {catLabel(p.category)}
              {p.flavor ? ` · ${p.flavor}` : ''}
            </span>
            <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-espresso/85 tabular-nums">
              <Star className="size-3 fill-saffron text-saffron" />
              4.9
            </span>
          </div>

          <h3 className="font-display text-lg leading-snug text-cocoa sm:text-xl">
            <Link to={`/product/${p.slug}`} className="transition-colors hover:text-saffron">
              {l(p.name)}
            </Link>
          </h3>

          <p className="line-clamp-2 text-xs leading-relaxed text-espresso/80">
            {l(p.description)}
          </p>
        </div>

        {/* Inline Quick-Size Switcher (when product has multiple sizes) */}
        {p.sizes.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            {p.sizes.slice(0, 3).map(s => {
              const active = activeSize?.id === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSizeId(s.id)}
                  className={`rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                    active
                      ? 'bg-parchment text-saffron ring-1 ring-saffron/55'
                      : 'bg-sugar/65 text-espresso/75 hover:text-cocoa'
                  }`}
                >
                  {l(s.label)}
                </button>
              );
            })}
          </div>
        )}

        {/* Tactile Bottom Action Capsule */}
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-line/80 bg-sugar/85 p-1.5 ps-3.5">
          <div className="leading-none">
            <span className="font-display text-xl font-bold text-saffron tabular-nums">
              {displayPrice}
            </span>
            <span className="ms-1 text-[11px] font-semibold text-espresso/80">{t('currency')}</span>
          </div>

          {p.stock === 0 ? (
            <span className="rounded-xl bg-parchment px-3 py-2 text-[11px] font-semibold text-espresso/70">
              {t('soldOut')}
            </span>
          ) : (
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={handleAdd}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold shadow-xs transition-colors ${
                justAdded
                  ? 'bg-pistachio text-white'
                  : 'bg-berry text-white hover:bg-saffron hover:text-obsidian'
              }`}
            >
              {justAdded ? <Check className="size-3.5" /> : <Plus className="size-3.5" />}
              <span>{justAdded ? t('added') : t('add')}</span>
            </motion.button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
