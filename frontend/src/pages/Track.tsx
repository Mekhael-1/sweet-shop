import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChefHat,
  Clock,
  Copy,
  HelpCircle,
  MapPin,
  PackageCheck,
  RefreshCw,
  RotateCcw,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  Truck,
  XCircle,
} from 'lucide-react';
import type { L10n, OrderStatus } from '@shared/types';
import { api } from '../lib/api';
import { useI18n } from '../lib/i18n';
import { useCart } from '../lib/cart';
import { orderStatusLabel } from '../lib/status';
import { readJSON, readProfile } from '../lib/storage';
import PatisserieImage from '../components/PatisserieImage';

interface TrackItem {
  productId: string;
  slug: string;
  name: L10n;
  image: string;
  sizeLabel: L10n;
  qty: number;
  unitPrice: number;
}

interface TrackResponse {
  id: string;
  status: OrderStatus;
  total: number;
  discount: number;
  createdAt: string;
  slot: string;
  fulfillment: 'delivery' | 'pickup';
  customerName: string;
  address?: string;
  coupon?: string;
  items: TrackItem[];
}

interface AccountOrderRow {
  id: string;
  status: OrderStatus;
  total: number;
  createdAt: string;
  slot: string;
}

const timeline: OrderStatus[] = ['pending', 'preparing', 'out_for_delivery', 'done'];
const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every(x => typeof x === 'string');

export default function Track() {
  const [sp, setSp] = useSearchParams();
  const { l, t, lang } = useI18n();
  const { catalog, addMany } = useCart();

  const [id, setId] = useState(sp.get('id') ?? '');
  const [order, setOrder] = useState<TrackResponse | null>(null);
  const [recentIds, setRecentIds] = useState<{ id: string; status?: OrderStatus; total?: number }[]>([]);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [reordered, setReordered] = useState(false);

  const isNewOrder = sp.get('new') === '1';
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  const lookup = useCallback(
    (targetId: string, silent = false) => {
      const clean = targetId.trim();
      if (!clean) return;
      if (!silent) {
        setErr('');
        setLoading(true);
        setConfirmCancel(false);
      }
      api<TrackResponse>(`/api/orders/${encodeURIComponent(clean)}`)
        .then(res => {
          setOrder(res);
          setErr('');
        })
        .catch(e => {
          if (!silent) {
            setOrder(null);
            setErr((e as Error).message);
          }
        })
        .finally(() => {
          if (!silent) setLoading(false);
        });
    },
    []
  );

  useEffect(() => {
    const initial = sp.get('id');
    if (initial) {
      setId(initial);
      lookup(initial);
    }
  }, [sp, lookup]);

  // Discover recent orders from browser history + saved phone profile
  useEffect(() => {
    const localIds = readJSON<string[]>('recentOrders', [], isStringArray);
    const merged = new Map<string, { id: string; status?: OrderStatus; total?: number }>();
    for (const oid of localIds) merged.set(oid, { id: oid });

    const prof = readProfile();
    if (prof.phone.length >= 8) {
      api<AccountOrderRow[]>(`/api/account/orders?phone=${encodeURIComponent(prof.phone)}`)
        .then(rows => {
          for (const r of rows.slice(0, 6)) {
            merged.set(r.id, { id: r.id, status: r.status, total: r.total });
          }
          setRecentIds(Array.from(merged.values()).slice(0, 6));
        })
        .catch(() => setRecentIds(Array.from(merged.values()).slice(0, 6)));
    } else {
      setRecentIds(Array.from(merged.values()).slice(0, 6));
    }
  }, [order?.id]);

  // Live 15s auto-polling while an order is in active flight
  useEffect(() => {
    if (!order || !autoRefresh) return;
    if (order.status === 'done' || order.status === 'cancelled') return;
    const timer = setInterval(() => lookup(order.id, true), 15000);
    return () => clearInterval(timer);
  }, [order, autoRefresh, lookup]);

  const selectOrder = (targetId: string) => {
    setId(targetId);
    setSp({ id: targetId });
    lookup(targetId);
  };

  const copyOrderId = () => {
    if (!order) return;
    navigator.clipboard?.writeText(order.id).catch(() => {});
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1800);
  };

  const cancelOrder = async () => {
    if (!order) return;
    setCancelling(true);
    setErr('');
    try {
      const updated = await api<TrackResponse>(`/api/orders/${encodeURIComponent(order.id)}/cancel`, {
        method: 'POST',
      });
      setOrder(updated);
      setConfirmCancel(false);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setCancelling(false);
    }
  };

  const reorderItems = () => {
    if (!order) return;
    const batch = order.items
      .map(it => {
        const product = catalog.get(it.productId);
        if (!product || product.stock <= 0) return null;
        const size = product.sizes.find(s => s.label.en === it.sizeLabel.en || s.label.ar === it.sizeLabel.ar) ?? product.sizes[0];
        return { product, sizeId: size?.id ?? 's', qty: Math.min(it.qty, product.stock) };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
    if (!batch.length) return;
    addMany(batch, true);
    setReordered(true);
    setTimeout(() => setReordered(false), 2000);
  };

  const activeIdx = order ? timeline.indexOf(order.status) : -1;
  const progressRatio = activeIdx <= 0 ? 0 : activeIdx / (timeline.length - 1);
  const fmtDate = (iso: string) => new Date(iso).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB');

  const stepMeta = useMemo(() => {
    const isPickup = order?.fulfillment === 'pickup';
    return [
      {
        status: 'pending' as OrderStatus,
        icon: Clock,
        label: l(orderStatusLabel.pending),
        desc: l({ ar: 'تم تسجيل طلبك وجدولته', en: 'Order logged & scheduled' }),
      },
      {
        status: 'preparing' as OrderStatus,
        icon: ChefHat,
        label: l(orderStatusLabel.preparing),
        desc: l({ ar: 'الشيف يجهز الحلويات طازجة', en: 'Pâtissiers baking fresh' }),
      },
      {
        status: 'out_for_delivery' as OrderStatus,
        icon: isPickup ? Store : Truck,
        label: isPickup
          ? l({ ar: 'جاهز للاستلام', en: 'Ready at Boutique' })
          : l(orderStatusLabel.out_for_delivery),
        desc: isPickup
          ? l({ ar: 'جاهز في فرع كفر عبده', en: 'Ready in Kafr Abdo' })
          : l({ ar: 'مع مندوب التوصيل المبرد', en: 'On refrigerated courier' }),
      },
      {
        status: 'done' as OrderStatus,
        icon: PackageCheck,
        label: l(orderStatusLabel.done),
        desc: l({ ar: 'تم التسليم بنجاح', en: 'Completed & delivered' }),
      },
    ];
  }, [order?.fulfillment, l]);

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 md:px-8 md:py-14">
      {/* Obsidian Live Concierge Header & Search Console */}
      <section className="relative overflow-hidden rounded-[2.25rem] border border-saffron/40 bg-obsidian p-5 text-obsidian-ink shadow-2xl sm:p-6 md:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-20 -top-20 size-72 rounded-full bg-saffron/15 blur-3xl"
        />

        <div className="relative space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-saffron/40 bg-obsidian-ink/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-saffron">
                <Sparkles className="size-3.5" />
                {l({ ar: 'متابعة حية من الفرن لبابك', en: 'Live Oven-to-Door Concierge' })}
              </span>
              <h1 className="font-display text-3xl md:text-5xl">{t('track')}</h1>
              <p className="max-w-xl text-xs leading-relaxed text-obsidian-ink/75 sm:text-sm">
                {l({
                  ar: 'أدخل رقم الطلب لمتابعة حالة التحضير والتوصيل، مراجعة الأصناف المطلوبة، أو إعادة الطلب بضغطة واحدة.',
                  en: 'Enter your order reference to monitor live kitchen stages, review ordered sweets, or reorder in one tap.',
                })}
              </p>
            </div>

            {order && order.status !== 'done' && order.status !== 'cancelled' && (
              <button
                type="button"
                onClick={() => setAutoRefresh(r => !r)}
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition ${
                  autoRefresh
                    ? 'border-pistachio/50 bg-pistachio/15 text-pistachio'
                    : 'border-obsidian-ink/20 bg-obsidian-ink/5 text-obsidian-ink/70'
                }`}
              >
                <span className={`size-2 rounded-full ${autoRefresh ? 'animate-pulse bg-pistachio' : 'bg-espresso/50'}`} />
                <span>
                  {autoRefresh
                    ? l({ ar: 'تحديث تلقائي كل ١٥ ث', en: 'Live 15s Polling' })
                    : l({ ar: 'التحديث التلقائي متوقف', en: 'Auto-Refresh Paused' })}
                </span>
              </button>
            )}
          </div>

          {/* Search Pill Bar */}
          <form
            onSubmit={e => {
              e.preventDefault();
              selectOrder(id);
            }}
            className="flex items-center gap-2 rounded-full border border-obsidian-ink/20 bg-obsidian-ink/10 p-1.5 backdrop-blur-md focus-within:border-saffron"
          >
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-saffron" />
              <input
                value={id}
                onChange={e => setId(e.target.value)}
                placeholder="ORD-..."
                className="w-full bg-transparent py-2.5 ps-11 pe-4 text-sm text-obsidian-ink placeholder:text-obsidian-ink/45 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !id.trim()}
              className="shrink-0 rounded-full bg-saffron px-5 py-2.5 text-xs font-bold text-obsidian shadow-md transition hover:bg-obsidian-ink disabled:opacity-45 sm:px-7"
            >
              {loading ? '...' : l({ ar: 'تتبع الآن', en: 'Track Order' })}
            </button>
          </form>

          {/* One-Tap Recent Orders Selector */}
          {recentIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-obsidian-ink/65">
                {l({ ar: 'طلباتك الأخيرة:', en: 'Your recent orders:' })}
              </span>
              {recentIds.map(r => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => selectOrder(r.id)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold tabular-nums transition ${
                    order?.id === r.id
                      ? 'border-saffron bg-saffron text-obsidian'
                      : 'border-obsidian-ink/20 bg-obsidian-ink/5 text-obsidian-ink hover:border-saffron/60'
                  }`}
                >
                  <span>{r.id}</span>
                  {r.status && (
                    <span className="text-[10px] opacity-80">· {l(orderStatusLabel[r.status])}</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {isNewOrder && order && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3.5 rounded-[1.5rem] border border-pistachio/45 bg-pistachio/15 p-4 text-xs text-cocoa backdrop-blur-md"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-pistachio text-white shadow-sm">
            <Sparkles className="size-4" />
          </span>
          <div>
            <p className="text-sm font-bold">
              {l({ ar: 'تم تأكيد طلبك بنجاح!', en: 'Your order is confirmed!' })}
            </p>
            <p className="mt-0.5 text-espresso">
              {l({
                ar: 'تم حفظ رقم الطلب في هذه الصفحة لمتابعة التحضير والتوصيل لحظة بلحظة.',
                en: 'Your reference is saved here so you can follow preparation and dispatch anytime.',
              })}
            </p>
          </div>
        </motion.div>
      )}

      {err && (
        <div role="alert" className="rounded-2xl border border-berry/40 bg-berry/10 px-5 py-4 text-center text-xs font-semibold text-berry">
          {err}
        </div>
      )}

      {/* Loaded Order Cockpit */}
      {order ? (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid items-start gap-7 lg:grid-cols-[1.35fr_0.85fr]"
        >
          {/* Left Column: Timeline + Items */}
          <div className="space-y-6">
            {/* Timeline Card */}
            <div className="rounded-[2rem] border border-line bg-ivory/92 p-6 shadow-sm backdrop-blur-md md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line/70 pb-5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-espresso/70">
                    {l({ ar: 'رقم الطلب المرجعي', en: 'Order Reference' })}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <h2 dir="ltr" className="font-display text-2xl font-bold text-cocoa tabular-nums sm:text-3xl">
                      {order.id}
                    </h2>
                    <button
                      type="button"
                      onClick={copyOrderId}
                      aria-label="Copy order ID"
                      className="inline-flex items-center gap-1 rounded-full border border-line bg-sugar px-3 py-1 text-[11px] font-bold text-espresso transition hover:border-saffron hover:text-cocoa"
                    >
                      {copiedId ? <Check className="size-3 text-pistachio" /> : <Copy className="size-3" />}
                      <span>{copiedId ? t('copied') : 'ID'}</span>
                    </button>
                  </div>
                  <p className="mt-1 text-[11px] text-espresso/70 tabular-nums">
                    {l({ ar: 'أُنْشئ في:', en: 'Placed:' })} {fmtDate(order.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <span
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                      order.status === 'cancelled'
                        ? 'bg-berry/15 text-berry'
                        : order.status === 'done'
                          ? 'bg-pistachio/20 text-pistachio'
                          : 'bg-saffron/20 text-saffron'
                    }`}
                  >
                    {l(orderStatusLabel[order.status])}
                  </span>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => lookup(order.id)}
                    aria-label="Refresh status"
                    className="flex size-9 items-center justify-center rounded-full border border-line bg-sugar text-cocoa transition hover:border-saffron disabled:opacity-40"
                  >
                    <RefreshCw className={`size-4 ${loading ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {order.status === 'cancelled' ? (
                <div className="mt-6 flex items-center gap-3.5 rounded-2xl border border-berry/30 bg-berry/10 p-5 text-berry">
                  <XCircle className="size-6 shrink-0" />
                  <div>
                    <p className="font-bold">{l(orderStatusLabel.cancelled)}</p>
                    <p className="mt-0.5 text-xs opacity-85">
                      {l({
                        ar: 'تم إلغاء هذا الطلب وإعادة الكميات للمخزون المتاح.',
                        en: 'This order was cancelled and inventory has been restored.',
                      })}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="relative mt-7">
                  {/* Animated Desktop Horizontal Progress Connector */}
                  <div className="pointer-events-none absolute inset-x-10 top-6 hidden h-1 overflow-hidden rounded-full bg-parchment sm:block">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.round(progressRatio * 100)}%` }}
                      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full bg-gradient-to-r from-pistachio to-saffron"
                    />
                  </div>

                  <ol className="relative grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {stepMeta.map((step, idx) => {
                      const Icon = step.icon;
                      const done = idx <= activeIdx;
                      const active = idx === activeIdx && order.status !== 'done';
                      return (
                        <li
                          key={step.status}
                          className={`flex flex-col items-center gap-2 rounded-2xl border p-3.5 text-center transition ${
                            done
                              ? 'border-pistachio/50 bg-pistachio/10 text-cocoa'
                              : 'border-line bg-sugar/65 text-espresso/60'
                          }`}
                        >
                          <span
                            className={`relative flex size-10 items-center justify-center rounded-full shadow-xs ${
                              done ? 'bg-pistachio text-white' : 'bg-parchment text-espresso/55'
                            } ${active ? 'ring-4 ring-saffron/35' : ''}`}
                          >
                            {done && idx < activeIdx ? (
                              <Check className="size-4" />
                            ) : (
                              <Icon className="size-4" />
                            )}
                          </span>
                          <div>
                            <p className="text-xs font-bold">{step.label}</p>
                            <p className="mt-0.5 text-[10px] leading-snug opacity-80">{step.desc}</p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}
            </div>

            {/* Ordered Creations Card */}
            <div className="rounded-[2rem] border border-line bg-ivory/92 p-6 shadow-sm backdrop-blur-md md:p-8">
              <div className="mb-4 flex items-center justify-between border-b border-line/70 pb-3">
                <h3 className="font-display text-2xl text-cocoa">
                  {l({ ar: 'تفاصيل الحلويات المطلوبة', en: 'Ordered Creations' })}
                </h3>
                <span className="rounded-full bg-parchment px-3 py-1 text-xs font-bold text-saffron tabular-nums">
                  {order.items.reduce((s, x) => s + x.qty, 0)} {l({ ar: 'قطع', en: 'items' })}
                </span>
              </div>

              <ul className="divide-y divide-line/60">
                {order.items.map((it, i) => (
                  <li key={`${it.productId}-${i}`} className="flex items-center justify-between gap-4 py-3.5">
                    <Link to={`/product/${it.slug}`} className="group flex min-w-0 flex-1 items-center gap-3.5">
                      <PatisserieImage
                        src={it.image}
                        alt={l(it.name)}
                        className="size-14 shrink-0 rounded-2xl border border-line"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-display text-lg font-bold text-cocoa transition group-hover:text-saffron">
                          {l(it.name)}
                        </p>
                        <p className="text-xs text-espresso/80">
                          {l(it.sizeLabel)} ·{' '}
                          <span dir="ltr" className="font-bold text-saffron tabular-nums">
                            ×{it.qty}
                          </span>
                        </p>
                      </div>
                    </Link>

                    <span className="shrink-0 font-display text-lg font-bold text-cocoa tabular-nums">
                      {it.unitPrice * it.qty}{' '}
                      <span className="font-body text-[11px] font-medium text-espresso">{t('currency')}</span>
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-2 border-t border-line pt-4 text-xs">
                {order.discount > 0 && (
                  <div className="flex justify-between font-semibold text-pistachio">
                    <span>
                      {l({ ar: 'خصم الكوبون', en: 'Coupon Savings' })}{' '}
                      {order.coupon ? `(${order.coupon})` : ''}
                    </span>
                    <span className="tabular-nums">
                      -{order.discount} {t('currency')}
                    </span>
                  </div>
                )}
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-bold text-cocoa">{t('total')}</span>
                  <span className="font-display text-2xl font-bold text-berry tabular-nums">
                    {order.total} <span className="font-body text-xs font-semibold">{t('currency')}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sticky Concierge Sidebar */}
          <aside className="space-y-5 rounded-[2rem] border border-line bg-ivory/92 p-6 shadow-sm backdrop-blur-md lg:sticky lg:top-24">
            <h3 className="font-display text-2xl text-cocoa">
              {l({ ar: 'معلومات التسليم', en: 'Fulfillment Details' })}
            </h3>

            <div className="space-y-3 rounded-2xl border border-line bg-sugar/75 p-4 text-xs">
              <div className="flex items-center justify-between border-b border-line/60 pb-2.5">
                <span className="text-espresso/75">{l({ ar: 'العميل', en: 'Guest' })}</span>
                <span className="font-bold text-cocoa">{order.customerName}</span>
              </div>

              <div className="flex items-center justify-between border-b border-line/60 pb-2.5">
                <span className="text-espresso/75">{l({ ar: 'الطريقة', en: 'Method' })}</span>
                <span className="inline-flex items-center gap-1.5 font-bold text-saffron">
                  {order.fulfillment === 'pickup' ? (
                    <>
                      <Store className="size-3.5" />
                      {t('pickup')}
                    </>
                  ) : (
                    <>
                      <Truck className="size-3.5" />
                      {t('delivery')}
                    </>
                  )}
                </span>
              </div>

              <div>
                <p className="text-espresso/75">{l({ ar: 'موعد التسليم المجدول', en: 'Scheduled Slot' })}</p>
                <p className="mt-1 font-bold text-cocoa tabular-nums">{fmtDate(order.slot)}</p>
              </div>

              <div className="border-t border-line/60 pt-2.5">
                <p className="text-espresso/75">
                  {order.fulfillment === 'pickup'
                    ? l({ ar: 'عنوان الاستلام', en: 'Boutique Address' })
                    : l({ ar: 'عنوان التوصيل', en: 'Delivery Address' })}
                </p>
                <p className="mt-1 flex items-start gap-1.5 font-semibold text-cocoa">
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-saffron" />
                  <span>
                    {order.fulfillment === 'pickup'
                      ? l({ ar: 'فرع كفر عبده، الإسكندرية · يومياً ٩ ص – ١٠ م', en: 'Kafr Abdo Flagship, Alexandria · 9 AM – 10 PM' })
                      : order.address}
                  </span>
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={reorderItems}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-berry py-3 text-xs font-bold text-white shadow-sm transition hover:bg-saffron hover:text-obsidian"
              >
                {reordered ? <Check className="size-4" /> : <RotateCcw className="size-4" />}
                <span>
                  {reordered
                    ? l({ ar: 'أُضيفت للسلة!', en: 'Added to Bag!' })
                    : l({ ar: 'إعادة طلب نفس المنتجات', en: 'Re-order Same Items' })}
                </span>
              </button>

              {order.status === 'pending' && (
                <div className="pt-1">
                  {!confirmCancel ? (
                    <button
                      type="button"
                      onClick={() => setConfirmCancel(true)}
                      className="w-full rounded-full border border-berry/40 py-2.5 text-xs font-bold text-berry transition hover:bg-berry/10"
                    >
                      {l({ ar: 'إلغاء الطلب', en: 'Cancel Pending Order' })}
                    </button>
                  ) : (
                    <div className="space-y-2 rounded-2xl border border-berry/40 bg-berry/10 p-3 text-center">
                      <p className="text-[11px] font-bold text-berry">
                        {l({ ar: 'هل أنت متأكد من إلغاء الطلب؟', en: 'Confirm order cancellation?' })}
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={cancelling}
                          onClick={cancelOrder}
                          className="flex-1 rounded-full bg-berry py-2 text-[11px] font-bold text-white disabled:opacity-50"
                        >
                          {cancelling ? '...' : l({ ar: 'نعم، إلغاء', en: 'Yes, Cancel' })}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmCancel(false)}
                          className="flex-1 rounded-full border border-line bg-sugar py-2 text-[11px] font-bold text-cocoa"
                        >
                          {l({ ar: 'تراجع', en: 'Keep' })}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="flex items-center justify-between border-t border-line/70 pt-3 text-xs">
                <Link
                  to="/account"
                  className="inline-flex items-center gap-1 font-semibold text-cocoa hover:text-saffron"
                >
                  <span>{t('account')}</span>
                  <ArrowIcon className="size-3.5" />
                </Link>
                <Link
                  to="/faq"
                  className="inline-flex items-center gap-1 font-semibold text-espresso hover:text-saffron"
                >
                  <HelpCircle className="size-3.5" />
                  <span>{t('faq')}</span>
                </Link>
              </div>
            </div>
          </aside>
        </motion.div>
      ) : (
        /* Helpful Empty Guide Cards before searching */
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              icon: ShoppingBag,
              title: { ar: 'أين أجد رقم طلبي؟', en: 'Where is my Order ID?' },
              desc: {
                ar: 'يظهر بصيغة ORD-... فور تأكيد الشراء، ويمكنك العثور عليه في صفحة حسابك برقم الهاتف.',
                en: 'Starts with ORD-... right after checkout, or under your Account order history.',
              },
              link: '/account',
              linkLabel: t('account'),
            },
            {
              icon: Clock,
              title: { ar: 'مواعيد التحضير الطازج', en: 'Dawn Baking Schedule' },
              desc: {
                ar: 'تُحضّر كل الطلبات طازجة قبل الموعد المحدد لضمان وصول الحلويات بأفضل قوام وطعم.',
                en: 'Every order is baked and glazed ahead of your chosen hour for peak crispness.',
              },
              link: '/shop',
              linkLabel: t('shop'),
            },
            {
              icon: HelpCircle,
              title: { ar: 'هل تود تعديل طلبك؟', en: 'Need to Modify an Order?' },
              desc: {
                ar: 'طالما حالة الطلب "قيد الانتظار"، يمكنك إلغاؤه مباشرة من هنا أو مراجعة الأسئلة الشائعة.',
                en: 'While pending, orders can be cancelled right here, or visit our FAQ guide.',
              },
              link: '/faq',
              linkLabel: t('faq'),
            },
          ].map((card, i) => {
            const Icon = card.icon;
            return (
              <div
                key={i}
                className="flex flex-col justify-between rounded-[1.75rem] border border-line bg-ivory/90 p-6 shadow-xs backdrop-blur-md"
              >
                <div>
                  <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-parchment text-saffron">
                    <Icon className="size-5" />
                  </div>
                  <h2 className="font-display text-xl text-cocoa">{l(card.title)}</h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-espresso/85">{l(card.desc)}</p>
                </div>
                <Link
                  to={card.link}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-saffron hover:text-berry"
                >
                  <span>{card.linkLabel}</span>
                  <ArrowIcon className="size-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
