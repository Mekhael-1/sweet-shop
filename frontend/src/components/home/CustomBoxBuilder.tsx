import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gift, Plus, RotateCcw, ShoppingBag, Sparkles, Wand2, X } from 'lucide-react';
import type { Category, Product } from '@shared/types';
import { useI18n } from '../../lib/i18n';
import { useCart } from '../../lib/cart';
import PatisserieImage from '../PatisserieImage';

interface Props {
  products: Product[];
}

const builderCats: Category[] = ['oriental', 'western', 'chocolate', 'bakery'];
const MAX_SLOTS = 4;

export default function CustomBoxBuilder({ products }: Props) {
  const { l, t, catLabel } = useI18n();
  const { addMany } = useCart();
  const [activeCat, setActiveCat] = useState<'all' | Category>('all');
  const [slots, setSlots] = useState<Product[]>([]);

  const eligible = useMemo(
    () => products.filter(p => p.stock > 0 && p.category !== 'boxes' && p.category !== 'drinks'),
    [products]
  );

  const visible = useMemo(
    () => (activeCat === 'all' ? eligible.slice(0, 12) : eligible.filter(p => p.category === activeCat).slice(0, 12)),
    [eligible, activeCat]
  );

  if (eligible.length < 4) return null;

  const boxTotal = slots.reduce((sum, p) => sum + p.basePrice, 0);
  const canAddSlot = slots.length < MAX_SLOTS;

  const addSlot = (p: Product) => {
    if (slots.length >= MAX_SLOTS) return;
    // Respect product stock if the same item is picked multiple times
    const sameCount = slots.filter(s => s.id === p.id).length;
    if (sameCount >= p.stock) return;
    setSlots(prev => [...prev, p]);
  };

  const removeSlot = (idx: number) => {
    setSlots(prev => prev.filter((_, i) => i !== idx));
  };

  const autoCurate = () => {
    const picks: Product[] = [];
    for (const c of builderCats) {
      const candidate = eligible.find(p => p.category === c && !picks.some(x => x.id === p.id));
      if (candidate) picks.push(candidate);
    }
    for (const p of eligible) {
      if (picks.length >= MAX_SLOTS) break;
      if (!picks.some(x => x.id === p.id)) picks.push(p);
    }
    setSlots(picks.slice(0, MAX_SLOTS));
  };

  const commitBox = () => {
    if (!slots.length) return;
    addMany(
      slots.map(p => ({ product: p, sizeId: p.sizes[0]?.id ?? 's', qty: 1 })),
      true
    );
    setSlots([]);
  };

  return (
    <motion.section
      initial={{ opacity: 0.92, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some', margin: '120px' }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-7xl px-4 py-16 md:px-8"
    >
      <div className="overflow-hidden rounded-[2rem] border border-line bg-ivory/85 p-6 shadow-sm backdrop-blur-md md:p-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line/80 pb-6">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-saffron">
              <Gift className="size-3.5" />
              {l({ ar: 'صمّم علبة ضيافتك بنفسك', en: 'Bespoke Gift Atelier' })}
            </span>
            <h2 className="font-display text-3xl text-cocoa md:text-4xl">
              {l({ ar: 'توليفة الشيف الخاصة — ٤ مختارات', en: 'Compose Your 4-Piece Keepsake Box' })}
            </h2>
            <p className="max-w-xl text-xs leading-relaxed text-espresso/85 sm:text-sm">
              {l({
                ar: 'اختر ٤ أصناف مفضلة لديك لوضعها في علبة حلاوة المغلفة بالشريط الذهبي وإضافتها للسلة بضغطة واحدة.',
                en: 'Select any 4 artisanal creations to fill your ribbon-tied keepsake box and add the whole curation in one tap.',
              })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={autoCurate}
              className="inline-flex items-center gap-1.5 rounded-full border border-saffron/50 bg-saffron/15 px-4 py-2 text-xs font-bold text-saffron transition hover:bg-saffron hover:text-obsidian"
            >
              <Wand2 className="size-3.5" />
              <span>{l({ ar: 'تشكيلة الشيف التلقائية', en: "Chef's Surprise" })}</span>
            </button>
            {slots.length > 0 && (
              <button
                type="button"
                onClick={() => setSlots([])}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-sugar px-3.5 py-2 text-xs font-semibold text-espresso transition hover:border-berry hover:text-berry"
              >
                <RotateCcw className="size-3.5" />
                <span>{l({ ar: 'تفريغ', en: 'Reset' })}</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1.2fr_0.9fr] lg:items-stretch">
          {/* Left: Interactive Creation Picker */}
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveCat('all')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeCat === 'all'
                    ? 'bg-cocoa text-sugar'
                    : 'border border-line bg-sugar text-espresso hover:border-saffron'
                }`}
              >
                {t('allCategories')}
              </button>
              {builderCats.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCat(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    activeCat === cat
                      ? 'bg-cocoa text-sugar'
                      : 'border border-line bg-sugar text-espresso hover:border-saffron'
                  }`}
                >
                  {catLabel(cat)}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {visible.map(p => {
                const pickedCount = slots.filter(s => s.id === p.id).length;
                const disabled = !canAddSlot || pickedCount >= p.stock;
                return (
                  <motion.button
                    key={p.id}
                    type="button"
                    whileTap={!disabled ? { scale: 0.96 } : undefined}
                    disabled={disabled}
                    onClick={() => addSlot(p)}
                    className={`group relative flex flex-col overflow-hidden rounded-2xl border text-start transition ${
                      pickedCount > 0
                        ? 'border-saffron bg-parchment/90 shadow-xs'
                        : 'border-line bg-sugar/85 hover:border-saffron/60'
                    } disabled:cursor-not-allowed disabled:opacity-50`}
                  >
                    <div className="relative aspect-square w-full overflow-hidden">
                      <PatisserieImage
                        src={p.image}
                        alt={l(p.name)}
                        fallbackLabel={l(p.name)}
                        className="size-full transition-transform duration-500 group-hover:scale-105"
                      />
                      {pickedCount > 0 && (
                        <span className="absolute end-2 top-2 flex size-6 items-center justify-center rounded-full bg-saffron text-[11px] font-bold text-obsidian shadow-sm tabular-nums">
                          {pickedCount}
                        </span>
                      )}
                      {!disabled && (
                        <span className="absolute bottom-2 end-2 flex size-7 items-center justify-center rounded-full bg-obsidian/80 text-obsidian-ink opacity-90 transition group-hover:bg-berry">
                          <Plus className="size-3.5" />
                        </span>
                      )}
                    </div>
                    <div className="p-2.5">
                      <p className="truncate font-display text-sm font-bold text-cocoa">{l(p.name)}</p>
                      <p className="text-[11px] font-bold text-berry tabular-nums">
                        {p.basePrice} {t('currency')}
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Right: Visual Keepsake Box Tray */}
          <div className="flex h-full flex-col justify-between gap-5 rounded-3xl border border-saffron/35 bg-sugar/90 p-5 shadow-inner md:p-6">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cocoa">
                  <Sparkles className="size-4 text-saffron" />
                  {l({ ar: 'صندوق الهدايا الملكي', en: 'Royal Keepsake Tray' })}
                </span>
                <span
                  dir="ltr"
                  className="rounded-full bg-parchment px-3 py-1 text-xs font-bold text-saffron tabular-nums"
                >
                  {slots.length} / {MAX_SLOTS}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {Array.from({ length: MAX_SLOTS }).map((_, idx) => {
                  const picked = slots[idx];
                  return (
                    <div
                      key={idx}
                      className={`relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-2xl border transition ${
                        picked
                          ? 'border-saffron/60 bg-ivory'
                          : 'border-dashed border-line bg-parchment/35'
                      }`}
                    >
                      <AnimatePresence mode="wait">
                        {picked ? (
                          <motion.div
                            key={picked.id + idx}
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                            className="relative size-full"
                          >
                            <PatisserieImage
                              src={picked.image}
                              alt={l(picked.name)}
                              fallbackLabel={l(picked.name)}
                              className="size-full"
                            />
                            <button
                              type="button"
                              onClick={() => removeSlot(idx)}
                              aria-label={t('remove')}
                              className="absolute end-1.5 top-1.5 flex size-6 items-center justify-center rounded-full bg-obsidian/80 text-obsidian-ink transition hover:bg-berry"
                            >
                              <X className="size-3.5" />
                            </button>
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-obsidian/90 to-transparent p-2 pt-5">
                              <p className="truncate text-[11px] font-bold text-obsidian-ink">
                                {l(picked.name)}
                              </p>
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div
                            key={`empty-${idx}`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex flex-col items-center gap-1 text-espresso/50"
                          >
                            <span className="font-display text-xl font-bold text-saffron/55 tabular-nums">
                              0{idx + 1}
                            </span>
                            <span className="text-[10px] font-medium">
                              {l({ ar: 'اختر صنفاً', en: 'Select item' })}
                            </span>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3 border-t border-line pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold text-espresso">
                  {l({ ar: 'قيمة التشكيلة المختارة', en: 'Box Subtotal' })}
                </span>
                <span className="font-display text-2xl font-bold text-berry tabular-nums">
                  {boxTotal} <span className="font-body text-xs font-medium">{t('currency')}</span>
                </span>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                disabled={slots.length === 0}
                onClick={commitBox}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-berry py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-saffron hover:text-obsidian disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ShoppingBag className="size-4" />
                <span>
                  {slots.length === MAX_SLOTS
                    ? l({ ar: 'أضف الصندوق المكتمل للسلة', en: 'Add Complete Box to Bag' })
                    : l({ ar: `أضف المختارات (${slots.length}) للسلة`, en: `Add Selection (${slots.length}) to Bag` })}
                </span>
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
