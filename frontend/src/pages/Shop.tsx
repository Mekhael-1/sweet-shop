import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Search, SlidersHorizontal, X } from 'lucide-react';
import type { Category, Product } from '@shared/types';
import { api } from '../lib/api';
import { useI18n } from '../lib/i18n';
import { useWishlist } from '../lib/wishlist';
import ProductCard from '../components/ProductCard';
import QuickViewModal from '../components/QuickViewModal';

const cats: Category[] = ['oriental', 'western', 'bakery', 'chocolate', 'drinks', 'boxes'];

export default function Shop() {
  const { t, l, catLabel, occLabel } = useI18n();
  const { has, count: favCount } = useWishlist();
  const [sp, setSp] = useSearchParams();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [quickProduct, setQuickProduct] = useState<Product | null>(null);
  const prevSpSearch = useRef(sp.get('search') ?? '');

  const [f, setF] = useState({
    search: sp.get('search') ?? '',
    category: sp.get('category') ?? '',
    occasion: sp.get('occasion') ?? '',
    maxPrice: sp.get('maxPrice') ?? '',
    glutenFree: sp.get('glutenFree') === 'true',
    sugarFree: sp.get('sugarFree') === 'true',
    inStock: sp.get('inStock') === 'true',
    favorites: false,
    sort: sp.get('sort') ?? '',
  });

  // Sync URL navigation params into filter state cleanly without clobbering typed search on category click
  useEffect(() => {
    const s = sp.get('search') ?? '';
    const c = sp.get('category') ?? '';
    const o = sp.get('occasion') ?? '';
    const mp = sp.get('maxPrice') ?? '';
    const gf = sp.get('glutenFree') === 'true';
    const sf = sp.get('sugarFree') === 'true';
    const st = sp.get('inStock') === 'true';
    const so = sp.get('sort') ?? '';
    const searchParamChanged = s !== prevSpSearch.current;
    prevSpSearch.current = s;
    setF(prev => ({
      ...prev,
      ...(searchParamChanged ? { search: s } : sp.toString() === '' && !prevSpSearch.current ? { search: '' } : {}),
      category: c,
      occasion: o,
      maxPrice: mp,
      glutenFree: gf,
      sugarFree: sf,
      inStock: st,
      sort: so,
    }));
  }, [sp]);

  useEffect(() => {
    setLoading(true);
    setErr('');
    const apiParams: Record<string, string> = {};
    if (f.search) apiParams.search = f.search;
    if (f.category) apiParams.category = f.category;
    if (f.occasion) apiParams.occasion = f.occasion;
    if (f.maxPrice) apiParams.maxPrice = f.maxPrice;
    if (f.glutenFree) apiParams.glutenFree = 'true';
    if (f.sugarFree) apiParams.sugarFree = 'true';
    if (f.inStock) apiParams.inStock = 'true';
    if (f.sort) apiParams.sort = f.sort;

    const q = new URLSearchParams(apiParams);
    const id = setTimeout(() => {
      api<Product[]>('/api/products?' + q)
        .then(setItems)
        .catch(e => {
          setItems([]);
          setErr((e as Error).message);
        })
        .finally(() => setLoading(false));
    }, 180);
    return () => clearTimeout(id);
  }, [f.search, f.category, f.occasion, f.maxPrice, f.glutenFree, f.sugarFree, f.inStock, f.sort]);

  const syncQuery = (patch: Partial<typeof f>) => {
    setF(prev => ({ ...prev, ...patch }));
    const next = new URLSearchParams(sp);
    const applyStr = (key: string, val?: string) => {
      if (val === undefined) return;
      if (val) next.set(key, val);
      else next.delete(key);
    };
    const applyBool = (key: string, val?: boolean) => {
      if (val === undefined) return;
      if (val) next.set(key, 'true');
      else next.delete(key);
    };
    applyStr('category', patch.category);
    applyStr('occasion', patch.occasion);
    applyStr('maxPrice', patch.maxPrice);
    applyStr('sort', patch.sort);
    applyBool('glutenFree', patch.glutenFree);
    applyBool('sugarFree', patch.sugarFree);
    applyBool('inStock', patch.inStock);
    setSp(next, { replace: true });
  };

  const setCategoryFilter = (category: string) => syncQuery({ category });
  const clearOccasionFilter = () => syncQuery({ occasion: '' });

  const resetFilters = () => {
    setF({
      search: '',
      category: '',
      occasion: '',
      maxPrice: '',
      glutenFree: false,
      sugarFree: false,
      inStock: false,
      favorites: false,
      sort: '',
    });
    setSp({}, { replace: true });
  };

  const visibleItems = useMemo(
    () => (f.favorites ? items.filter(p => has(p.id)) : items),
    [items, f.favorites, has]
  );

  const toggleChip = (k: 'glutenFree' | 'sugarFree' | 'inStock', label: string) => (
    <button
      type="button"
      onClick={() => syncQuery({ [k]: !f[k] })}
      aria-pressed={f[k]}
      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
        f[k]
          ? 'border-pistachio bg-pistachio text-white shadow-xs'
          : 'border-line bg-ivory text-espresso hover:border-cocoa/35'
      }`}
    >
      {label}
    </button>
  );

  const hasActiveFilters = Boolean(
    f.search || f.category || f.occasion || f.maxPrice || f.glutenFree || f.sugarFree || f.inStock || f.favorites || f.sort
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
      {/* Header */}
      <div className="mb-8 space-y-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-saffron">
          {l({ ar: 'قائمة الحلويات اليومية', en: 'Daily Atelier Menu' })}
        </span>
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="font-display text-4xl text-cocoa md:text-5xl">{t('shop')}</h1>
          <span className="text-xs font-semibold text-espresso/75 tabular-nums">
            {visibleItems.length} {l({ ar: 'منتج', en: 'items' })}
          </span>
        </div>
      </div>

      {/* Category Pills (Wrap cleanly on mobile so all filters remain visible) */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCategoryFilter('')}
          className={`relative shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
            f.category === '' ? 'text-sugar' : 'border border-line bg-ivory text-espresso hover:border-cocoa/40'
          }`}
        >
          {f.category === '' && (
            <motion.span
              layoutId="shop-cat-pill"
              className="absolute inset-0 rounded-full bg-cocoa"
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            />
          )}
          <span className="relative z-10">{t('allCategories')}</span>
        </button>

        {cats.map(cat => {
          const active = f.category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(active ? '' : cat)}
              className={`relative shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                active ? 'text-sugar' : 'border border-line bg-ivory text-espresso hover:border-cocoa/40'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="shop-cat-pill"
                  className="absolute inset-0 rounded-full bg-cocoa"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
              )}
              <span className="relative z-10">{catLabel(cat)}</span>
            </button>
          );
        })}
      </div>

      {/* Search, Sort, Price Budget & Dietary Bar */}
      <div className="glass-panel mb-8 flex flex-wrap items-center justify-between gap-3 rounded-[2rem] border border-line bg-ivory/85 p-3.5 shadow-sm">
        <div className="relative w-full min-w-0 sm:min-w-[220px] sm:flex-1">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-espresso/50" />
          <input
            value={f.search}
            onChange={e => setF(prev => ({ ...prev, search: e.target.value }))}
            placeholder={t('search')}
            className="w-full rounded-full border border-line bg-sugar py-2.5 ps-10 pe-4 text-sm text-cocoa placeholder:text-espresso/50 focus:border-saffron focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {toggleChip('glutenFree', t('gf'))}
          {toggleChip('sugarFree', t('sf'))}
          {toggleChip('inStock', t('inStock'))}

          <button
            type="button"
            onClick={() => setF(prev => ({ ...prev, favorites: !prev.favorites }))}
            aria-pressed={f.favorites}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              f.favorites
                ? 'border-berry bg-berry text-white shadow-xs'
                : 'border-line bg-ivory text-espresso hover:border-berry/50'
            }`}
          >
            <Heart className={`size-3.5 ${f.favorites ? 'fill-current' : ''}`} />
            <span>{t('favoritesOnly')}</span>
            {favCount > 0 && <span className="tabular-nums">({favCount})</span>}
          </button>

          <select
            value={f.maxPrice}
            onChange={e => syncQuery({ maxPrice: e.target.value })}
            aria-label="Maximum price"
            className="max-w-full rounded-full border border-line bg-sugar px-3.5 py-2 text-xs font-semibold text-cocoa focus:border-saffron focus:outline-none"
          >
            <option value="">{l({ ar: 'كل الأسعار', en: 'Any Price' })}</option>
            <option value="100">{l({ ar: 'حتى ١٠٠ ج.م', en: 'Up to 100 EGP' })}</option>
            <option value="200">{l({ ar: 'حتى ٢٠٠ ج.م', en: 'Up to 200 EGP' })}</option>
            <option value="350">{l({ ar: 'حتى ٣٥٠ ج.م', en: 'Up to 350 EGP' })}</option>
          </select>

          <div className="relative flex items-center">
            <SlidersHorizontal className="pointer-events-none absolute start-3 size-3.5 text-espresso/60" />
            <select
              value={f.sort}
              onChange={e => syncQuery({ sort: e.target.value })}
              aria-label="Sort products"
              className="rounded-full border border-line bg-sugar py-2 ps-8 pe-4 text-xs font-semibold text-cocoa focus:border-saffron focus:outline-none"
            >
              <option value="">{t('sortFeatured')}</option>
              <option value="price_asc">{t('sortPriceAsc')}</option>
              <option value="price_desc">{t('sortPriceDesc')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Active Occasion / Clear Filters */}
      {(f.occasion || hasActiveFilters) && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {f.occasion && (
            <button
              type="button"
              onClick={clearOccasionFilter}
              className="inline-flex items-center gap-1.5 rounded-full bg-saffron/25 px-3.5 py-1 text-xs font-bold text-cocoa"
            >
              <span>{occLabel(f.occasion)}</span>
              <X className="size-3.5" />
            </button>
          )}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-berry underline underline-offset-4 hover:text-cocoa"
            >
              {t('clearFilters')}
            </button>
          )}
        </div>
      )}

      {err && (
        <div role="alert" className="mb-6 rounded-2xl bg-berry/10 px-4 py-3 text-xs font-semibold text-berry">
          {err}
        </div>
      )}

      {/* Grid */}
      {loading && visibleItems.length === 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[4/5] animate-pulse rounded-3xl bg-parchment" />
          ))}
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="rounded-3xl border border-line bg-ivory px-6 py-16 text-center">
          <p className="font-display text-2xl text-cocoa">{t('noResults')}</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-full bg-cocoa px-6 py-2.5 text-xs font-semibold text-sugar hover:bg-berry"
          >
            {t('clearFilters')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visibleItems.map((p, idx) => (
            <ProductCard key={p.id} p={p} index={idx} onQuickView={setQuickProduct} />
          ))}
        </div>
      )}

      <QuickViewModal product={quickProduct} onClose={() => setQuickProduct(null)} />
    </div>
  );
}
