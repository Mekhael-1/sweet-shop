import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarClock, MapPin, MessageSquareHeart, ShoppingBag, Store, Tag, Truck } from 'lucide-react';
import type { Order } from '@shared/types';
import { api } from '../lib/api';
import { useCart } from '../lib/cart';
import { useI18n } from '../lib/i18n';
import { readJSON, readProfile, writeJSON } from '../lib/storage';
import PatisserieImage from '../components/PatisserieImage';

function formatLocalSlot(daysAhead: number, hour: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  d.setHours(hour, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:00`;
}

export default function Checkout() {
  const { lines, total, clear, catalog, price, coupon, setCoupon, discountPct, setDiscountPct, note, setNote } = useCart();
  const { t, l } = useI18n();
  const nav = useNavigate();
  const saved = readProfile();

  const defaultSlot = useMemo(() => formatLocalSlot(1, 12), []);
  const minSlot = useMemo(() => formatLocalSlot(0, new Date().getHours() + 1), []);

  const [f, setF] = useState({
    name: saved.name,
    phone: saved.phone,
    address: '',
    fulfillment: 'delivery' as 'delivery' | 'pickup',
    slot: defaultSlot,
    coupon: coupon || '',
  });
  const [err, setErr] = useState('');
  const [pct, setPct] = useState(discountPct);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (coupon && !f.coupon) setF(prev => ({ ...prev, coupon }));
    if (discountPct > 0 && pct === 0) setPct(discountPct);
  }, [coupon, discountPct, f.coupon, pct]);

  const applyCoupon = () => {
    setErr('');
    const code = f.coupon.trim();
    if (!code) {
      setPct(0);
      setCoupon('');
      setDiscountPct(0);
      return;
    }
    api<{ percent: number }>('/api/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code }),
    })
      .then(r => {
        setPct(r.percent);
        setCoupon(code);
        setDiscountPct(r.percent);
      })
      .catch(e => {
        setPct(0);
        setDiscountPct(0);
        setErr(e.message);
      });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    if (!f.slot || Number.isNaN(Date.parse(f.slot))) {
      setErr(l({ ar: 'يرجى اختيار موعد تسليم صحيح.', en: 'Please choose a valid delivery slot.' }));
      return;
    }
    setSubmitting(true);
    try {
      const o = await api<Order>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          lines,
          customer: { name: f.name, phone: f.phone, address: f.address || undefined },
          fulfillment: f.fulfillment,
          slot: new Date(f.slot).toISOString(),
          coupon: f.coupon.trim() || undefined,
        }),
      });
      writeJSON('profile', { name: f.name, phone: f.phone });
      const prevIds = readJSON<string[]>('recentOrders', [], v => Array.isArray(v) && v.every(x => typeof x === 'string'));
      writeJSON('recentOrders', [o.id, ...prevIds.filter(x => x !== o.id)].slice(0, 6));
      clear();
      nav(`/track?id=${o.id}&new=1`);
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const quickSlots = [
    { label: l({ ar: 'غداً ١٠:٠٠ ص', en: 'Tomorrow 10:00 AM' }), val: formatLocalSlot(1, 10) },
    { label: l({ ar: 'غداً ٢:٠٠ م', en: 'Tomorrow 2:00 PM' }), val: formatLocalSlot(1, 14) },
    { label: l({ ar: 'غداً ٦:٠٠ م', en: 'Tomorrow 6:00 PM' }), val: formatLocalSlot(1, 18) },
  ];

  const discountAmount = Math.round(total * (pct / 100));
  const finalTotal = Math.max(0, total - discountAmount);
  const inp =
    'w-full rounded-2xl border border-line bg-sugar px-4 py-3 text-sm text-cocoa placeholder:text-espresso/50 focus:border-saffron focus:outline-none';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
      <div className="mb-8 space-y-1">
        <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-saffron">
          {l({ ar: 'تأكيد التسليم', en: 'Atelier Checkout' })}
        </span>
        <h1 className="font-display text-4xl text-cocoa">{t('checkout')}</h1>
      </div>

      {lines.length === 0 ? (
        <div className="rounded-[2rem] border border-line bg-ivory/90 p-12 text-center shadow-sm backdrop-blur-md">
          <ShoppingBag className="mx-auto mb-3 size-8 text-saffron" />
          <p className="text-sm text-espresso">{t('empty')}</p>
          <Link
            to="/shop"
            className="mt-5 inline-block rounded-full bg-cocoa px-6 py-2.5 text-xs font-semibold text-sugar hover:bg-berry"
          >
            {t('heroCta')}
          </Link>
        </div>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-[1.25fr_0.9fr]">
          {/* Form */}
          <form onSubmit={submit} className="space-y-5 rounded-[2rem] border border-line bg-ivory/90 p-6 shadow-sm backdrop-blur-md md:p-8">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5 text-xs font-semibold text-espresso">
                <span>{l({ ar: 'الاسم الكامل', en: 'Full Name' })}</span>
                <input
                  required
                  className={inp}
                  placeholder={l({ ar: 'الاسم', en: 'Your name' })}
                  value={f.name}
                  onChange={e => setF({ ...f, name: e.target.value })}
                />
              </label>

              <label className="space-y-1.5 text-xs font-semibold text-espresso">
                <span>{l({ ar: 'رقم الهاتف', en: 'Phone Number' })}</span>
                <input
                  required
                  className={inp}
                  placeholder="010..."
                  value={f.phone}
                  onChange={e => setF({ ...f, phone: e.target.value })}
                />
              </label>
            </div>

            {/* Fulfillment Segmented Toggle */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-espresso">
                {l({ ar: 'طريقة الاستلام', en: 'Fulfillment Method' })}
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setF({ ...f, fulfillment: 'delivery' })}
                  className={`flex items-center justify-center gap-2 rounded-2xl border py-3 text-xs font-bold transition ${
                    f.fulfillment === 'delivery'
                      ? 'border-cocoa bg-cocoa text-sugar shadow-sm'
                      : 'border-line bg-sugar text-espresso hover:border-cocoa/35'
                  }`}
                >
                  <Truck className="size-4" />
                  <span>{t('delivery')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setF({ ...f, fulfillment: 'pickup' })}
                  className={`flex items-center justify-center gap-2 rounded-2xl border py-3 text-xs font-bold transition ${
                    f.fulfillment === 'pickup'
                      ? 'border-cocoa bg-cocoa text-sugar shadow-sm'
                      : 'border-line bg-sugar text-espresso hover:border-cocoa/35'
                  }`}
                >
                  <Store className="size-4" />
                  <span>{t('pickup')}</span>
                </button>
              </div>
            </div>

            {f.fulfillment === 'delivery' && (
              <label className="block space-y-1.5 text-xs font-semibold text-espresso">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-saffron" />
                  {l({ ar: 'عنوان التوصيل بالتفصيل', en: 'Delivery Address' })}
                </span>
                <input
                  required
                  className={inp}
                  placeholder={l({ ar: 'الشارع، المبنى، الشقة...', en: 'Street, building, apartment...' })}
                  value={f.address}
                  onChange={e => setF({ ...f, address: e.target.value })}
                />
              </label>
            )}

            <div className="space-y-2">
              <label className="block space-y-1.5 text-xs font-semibold text-espresso">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarClock className="size-3.5 text-saffron" />
                  {l({ ar: 'موعد التسليم المفضل', en: 'Preferred Delivery / Pickup Slot' })}
                </span>
                <input
                  required
                  type="datetime-local"
                  min={minSlot}
                  className={inp}
                  value={f.slot}
                  onChange={e => setF({ ...f, slot: e.target.value })}
                />
              </label>
              <div className="flex flex-wrap gap-2">
                {quickSlots.map(qs => (
                  <button
                    key={qs.val}
                    type="button"
                    onClick={() => setF({ ...f, slot: qs.val })}
                    className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                      f.slot === qs.val
                        ? 'border-saffron bg-saffron/20 text-cocoa'
                        : 'border-line bg-sugar text-espresso/80 hover:border-saffron'
                    }`}
                  >
                    {qs.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="block space-y-1.5 text-xs font-semibold text-espresso">
              <span className="inline-flex items-center gap-1.5">
                <MessageSquareHeart className="size-3.5 text-saffron" />
                {t('orderNote')}
              </span>
              <input
                className={inp}
                placeholder={l({ ar: 'بطاقة إهداء أو ملاحظة للتحضير...', en: 'Optional gift card message...' })}
                value={note}
                onChange={e => setNote(e.target.value)}
              />
            </label>

            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-espresso">
                <Tag className="size-3.5 text-saffron" />
                {t('promoCode')}
              </span>
              <div className="flex gap-2">
                <input
                  className={`${inp} min-w-0 flex-1`}
                  placeholder="SWEET10 / EID20"
                  value={f.coupon}
                  onChange={e => setF({ ...f, coupon: e.target.value })}
                />
                <button
                  type="button"
                  onClick={applyCoupon}
                  className="shrink-0 rounded-2xl bg-pistachio px-5 text-xs font-bold text-white transition hover:bg-pistachio/90"
                >
                  {t('apply')}
                </button>
              </div>
              {pct > 0 && (
                <p className="text-xs font-semibold text-pistachio">
                  ✓ {pct}% {t('discount')}
                </p>
              )}
            </div>

            {err && (
              <p role="alert" className="rounded-xl bg-berry/10 px-4 py-2.5 text-xs font-semibold text-berry">
                {err}
              </p>
            )}

            <motion.button
              type="submit"
              whileTap={{ scale: 0.98 }}
              disabled={!lines.length || submitting}
              className="w-full rounded-full bg-berry py-4 text-sm font-bold text-white shadow-md transition hover:bg-berry/90 disabled:opacity-40"
            >
              {t('place')} · <span className="tabular-nums">{finalTotal}</span> {t('currency')}
            </motion.button>
          </form>

          {/* Order Summary Sidebar */}
          <aside className="space-y-4 rounded-[2rem] border border-line bg-ivory/90 p-6 shadow-sm backdrop-blur-md lg:sticky lg:top-24">
            <h2 className="font-display text-2xl text-cocoa">
              {l({ ar: 'ملخص الطلب', en: 'Order Summary' })}
            </h2>
            <div className="divide-y divide-line/70">
              {lines.map(ln => {
                const p = catalog.get(ln.productId);
                if (!p) return null;
                const sz = p.sizes.find(s => s.id === ln.sizeId);
                return (
                  <div key={ln.productId + ln.sizeId} className="flex items-center gap-3 py-3">
                    <PatisserieImage
                      src={p.image}
                      alt={l(p.name)}
                      fallbackLabel={l(p.name)}
                      className="size-14 shrink-0 rounded-xl"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-base text-cocoa">{l(p.name)}</p>
                      <p className="text-xs text-espresso/75 tabular-nums">
                        {ln.qty}× {sz ? l(sz.label) : ln.sizeId}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-berry tabular-nums">
                      {price(ln)} {t('currency')}
                    </span>
                  </div>
                );
              })}
            </div>

            {note.trim() && (
              <div className="rounded-2xl border border-line bg-sugar/80 p-3 text-xs text-espresso">
                <span className="font-semibold text-cocoa">{t('orderNote')}: </span>
                {note}
              </div>
            )}

            <div className="space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between text-espresso">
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
              <div className="flex justify-between border-t border-line/70 pt-3 text-base font-bold text-cocoa">
                <span>{t('total')}</span>
                <span className="font-display text-2xl text-berry tabular-nums">
                  {finalTotal} {t('currency')}
                </span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
