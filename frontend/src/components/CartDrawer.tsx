import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Sparkles, Tag, Trash2, Truck, X } from 'lucide-react';
import { useCart } from '../lib/cart';
import { useI18n } from '../lib/i18n';
import { api } from '../lib/api';
import PatisserieImage from './PatisserieImage';

const FREE_DELIVERY_THRESHOLD = 500;

export default function CartDrawer() {
  const {
    open,
    setOpen,
    lines,
    catalog,
    add,
    setQty,
    clear,
    total,
    price,
    note,
    setNote,
    coupon,
    setCoupon,
    discountPct,
    setDiscountPct,
  } = useCart();
  const { t, l, lang } = useI18n();
  const nav = useNavigate();
  const [couponErr, setCouponErr] = useState('');
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const from = lang === 'ar' ? '-100%' : '100%';
  const discountAmount = Math.round(total * (discountPct / 100));
  const finalTotal = Math.max(0, total - discountAmount);
  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - finalTotal);
  const deliveryProgress = Math.min(100, Math.round((finalTotal / FREE_DELIVERY_THRESHOLD) * 100));

  const pairingSuggestions = Array.from(catalog.values())
    .filter(
      p =>
        p.stock > 0 &&
        (p.category === 'drinks' || p.category === 'chocolate') &&
        !lines.some(ln => ln.productId === p.id)
    )
    .slice(0, 3);

  const applyPromo = async () => {
    const code = coupon.trim();
    if (!code) {
      setDiscountPct(0);
      setCouponErr('');
      return;
    }
    setCheckingCoupon(true);
    setCouponErr('');
    try {
      const r = await api<{ percent: number }>('/api/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({ code }),
      });
      setDiscountPct(r.percent);
    } catch (e) {
      setDiscountPct(0);
      setCouponErr((e as Error).message);
    } finally {
      setCheckingCoupon(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-cocoa/50 backdrop-blur-xs"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={t('cart')}
            className="fixed inset-y-0 end-0 z-50 flex h-dvh max-h-dvh w-full max-w-md flex-col border-s border-line bg-sugar shadow-2xl"
            initial={{ x: from }}
            animate={{ x: 0 }}
            exit={{ x: from }}
            transition={{ type: 'spring', damping: 30, stiffness: 310 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-line bg-ivory px-4 py-3.5 sm:px-6 sm:py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="size-5 text-berry" />
                <h2 className="font-display text-2xl text-cocoa">{t('cart')}</h2>
                <span className="rounded-full bg-parchment px-2.5 py-0.5 text-xs font-bold text-espresso tabular-nums">
                  {lines.reduce((a, b) => a + b.qty, 0)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {lines.length > 0 && (
                  <button
                    type="button"
                    onClick={clear}
                    className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-espresso/70 transition hover:bg-parchment hover:text-berry"
                  >
                    {t('clearBag')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="flex size-9 items-center justify-center rounded-full border border-line bg-parchment text-cocoa transition hover:bg-cocoa hover:text-sugar"
                >
                  <X className="size-4" />
                </button>
              </div>
            </div>

            {/* Free Delivery Progress Bar */}
            {lines.length > 0 && (
              <div className="border-b border-line/70 bg-parchment/60 px-6 py-3">
                <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-semibold text-cocoa">
                  <span className="inline-flex items-center gap-1.5">
                    <Truck className="size-3.5 text-saffron" />
                    {remaining === 0
                      ? t('freeDeliveryUnlocked')
                      : t('freeDeliveryRemaining').replace('{n}', String(remaining))}
                  </span>
                  <span className="tabular-nums text-espresso/75">{deliveryProgress}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-line">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${deliveryProgress}%` }}
                    transition={{ type: 'spring', stiffness: 200, damping: 26 }}
                    className={`h-full rounded-full ${
                      remaining === 0 ? 'bg-pistachio' : 'bg-gradient-to-r from-saffron to-berry'
                    }`}
                  />
                </div>
              </div>
            )}

            {/* Line Items */}
            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
              {lines.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-parchment text-saffron">
                    <Sparkles className="size-7" />
                  </div>
                  <p className="max-w-xs text-sm leading-relaxed text-espresso">{t('empty')}</p>
                  <Link
                    to="/shop"
                    onClick={() => setOpen(false)}
                    className="mt-5 rounded-full bg-cocoa px-6 py-2.5 text-xs font-semibold text-sugar transition hover:bg-berry"
                  >
                    {t('heroCta')}
                  </Link>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {lines.map(ln => {
                    const p = catalog.get(ln.productId);
                    if (!p) return null;
                    const sizeObj = p.sizes.find(s => s.id === ln.sizeId);
                    const atMax = p.stock > 0 && ln.qty >= p.stock;
                    return (
                      <motion.div
                        key={ln.productId + ln.sizeId}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.94 }}
                        transition={{ duration: 0.22 }}
                        className="flex items-center gap-3.5 rounded-2xl border border-line bg-ivory p-3 shadow-xs"
                      >
                        <PatisserieImage
                          src={p.image}
                          alt={l(p.name)}
                          fallbackLabel={l(p.name)}
                          className="size-18 shrink-0 rounded-xl"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-base font-semibold text-cocoa">
                            {l(p.name)}
                          </p>
                          {sizeObj && (
                            <p className="text-[11px] font-medium text-espresso/70">{l(sizeObj.label)}</p>
                          )}
                          <p className="mt-1 text-sm font-bold text-berry tabular-nums">
                            {price(ln)} {t('currency')}
                          </p>
                        </div>

                        <div className="flex flex-col items-end gap-2">
                          <div className="flex items-center gap-1 rounded-full border border-line bg-sugar px-1.5 py-1">
                            <button
                              type="button"
                              aria-label="-"
                              onClick={() => setQty(ln.productId, ln.sizeId, ln.qty - 1)}
                              className="flex size-6 items-center justify-center rounded-full text-cocoa transition hover:bg-parchment"
                            >
                              {ln.qty === 1 ? <Trash2 className="size-3 text-berry" /> : <Minus className="size-3" />}
                            </button>
                            <span className="min-w-5 text-center text-xs font-bold tabular-nums">
                              {ln.qty}
                            </span>
                            <button
                              type="button"
                              aria-label="+"
                              disabled={atMax}
                              onClick={() => setQty(ln.productId, ln.sizeId, Math.min(ln.qty + 1, Math.max(p.stock, 1)))}
                              className="flex size-6 items-center justify-center rounded-full text-cocoa transition hover:bg-parchment disabled:opacity-35"
                            >
                              <Plus className="size-3" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}

              {/* Smart Beverage & Truffle Pairings */}
              {lines.length > 0 && pairingSuggestions.length > 0 && (
                <div className="mt-4 border-t border-line/70 pt-4">
                  <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-saffron">
                    {l({ ar: 'تكتمل بها ضيافتك', en: 'Pair with your box' })}
                  </p>
                  <div className="space-y-2">
                    {pairingSuggestions.map(sp => (
                      <div
                        key={sp.id}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-line/80 bg-ivory/80 p-2.5"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <PatisserieImage
                            src={sp.image}
                            alt={l(sp.name)}
                            fallbackLabel={l(sp.name)}
                            className="size-11 shrink-0 rounded-xl"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-display text-sm font-bold text-cocoa">
                              {l(sp.name)}
                            </p>
                            <p className="text-[11px] font-bold text-berry tabular-nums">
                              {sp.basePrice} {t('currency')}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => add(sp, sp.sizes[0]?.id ?? 's')}
                          aria-label={`${t('add')} ${l(sp.name)}`}
                          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-cocoa text-sugar transition hover:bg-berry"
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Totals + Promo + Note */}
            {lines.length > 0 && (
              <div className="space-y-3 border-t border-line bg-ivory px-5 py-4">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="pointer-events-none absolute start-3 top-1/2 size-3.5 -translate-y-1/2 text-espresso/50" />
                    <input
                      value={coupon}
                      onChange={e => setCoupon(e.target.value)}
                      placeholder={t('promoCode')}
                      className="w-full rounded-xl border border-line bg-sugar py-2 ps-8 pe-3 text-xs text-cocoa placeholder:text-espresso/50"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={checkingCoupon}
                    onClick={applyPromo}
                    className="rounded-xl border border-line bg-parchment px-3.5 py-2 text-xs font-semibold text-cocoa transition hover:bg-saffron/25"
                  >
                    {t('apply')}
                  </button>
                </div>
                {couponErr && <p className="text-[11px] font-medium text-berry">{couponErr}</p>}
                {discountPct > 0 && (
                  <p className="text-[11px] font-semibold text-pistachio">
                    ✓ {discountPct}% {t('discount')}
                  </p>
                )}

                <input
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  placeholder={t('orderNote')}
                  className="w-full rounded-xl border border-line bg-sugar px-3 py-2 text-xs text-cocoa placeholder:text-espresso/50"
                />

                <div className="space-y-1 border-t border-line/70 pt-2.5 text-xs text-espresso">
                  <div className="flex justify-between">
                    <span>{t('subtotal')}</span>
                    <span className="font-semibold tabular-nums">
                      {total} {t('currency')}
                    </span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-pistachio">
                      <span>{t('discount')}</span>
                      <span className="font-semibold tabular-nums">
                        −{discountAmount} {t('currency')}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between pt-1 text-sm font-bold text-cocoa">
                    <span>{t('total')}</span>
                    <span className="font-display text-lg text-berry tabular-nums">
                      {finalTotal} {t('currency')}
                    </span>
                  </div>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setOpen(false);
                    nav('/checkout');
                  }}
                  className="w-full rounded-full bg-berry py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-berry/90"
                >
                  {t('checkout')} · <span className="tabular-nums">{finalTotal}</span> {t('currency')}
                </motion.button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
