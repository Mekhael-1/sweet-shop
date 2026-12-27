import { useEffect, useState } from 'react';
import { Download, RefreshCw, Search } from 'lucide-react';
import type { Order, OrderStatus } from '@shared/types';
import { adminApi } from '../../lib/adminApi';
import { useI18n } from '../../lib/i18n';
import { orderStatuses, orderStatusLabel } from '../../lib/status';

const badgeTone: Record<OrderStatus, string> = {
  pending: 'bg-saffron/20 text-caramel',
  preparing: 'bg-parchment text-cocoa',
  out_for_delivery: 'bg-rose/30 text-berry',
  done: 'bg-pistachio/20 text-pistachio',
  cancelled: 'bg-espresso/10 text-espresso/70',
};

export default function OrdersPanel({ onError, onMutate }: { onError: (e: unknown) => void; onMutate?: () => void }) {
  const { l, t, lang } = useI18n();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<'' | OrderStatus>('');
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState('');

  const load = () =>
    adminApi<Order[]>('/api/admin/orders')
      .then(r => setOrders([...r].reverse()))
      .catch(onError);

  useEffect(() => {
    load();
  }, []);

  const setStatus = async (id: string, status: OrderStatus) => {
    try {
      const u = await adminApi<Order>(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setOrders(xs => xs.map(o => (o.id === id ? u : o)));
      setMsg('');
      onMutate?.();
    } catch (e) {
      onError(e);
      setMsg((e as Error).message);
    }
  };

  const shown = orders.filter(
    o =>
      (!filter || o.status === filter) &&
      (!q ||
        `${o.id} ${o.input.customer.name} ${o.input.customer.phone}`
          .toLowerCase()
          .includes(q.toLowerCase()))
  );

  const exportCsv = () => {
    const header = ['ID', 'Status', 'Total', 'Discount', 'Customer', 'Phone', 'Fulfillment', 'Slot', 'Items'];
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = shown.map(o => [
      o.id,
      o.status,
      o.total,
      o.discount,
      o.input.customer.name,
      o.input.customer.phone,
      o.input.fulfillment,
      o.input.slot,
      o.input.lines.map(x => `${x.qty}x ${x.productId}(${x.sizeId})`).join(' | '),
    ]);
    const csv = [header, ...rows].map(r => r.map(esc).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `halawa-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Status Summary Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter('')}
          className={`rounded-full border px-3 py-1 text-[11px] font-bold transition ${
            filter === '' ? 'border-cocoa bg-cocoa text-sugar' : 'border-line bg-ivory text-espresso'
          }`}
        >
          {l({ ar: 'الكل', en: 'All' })} ({orders.length})
        </button>
        {orderStatuses.map(s => {
          const count = orders.filter(o => o.status === s).length;
          return (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(filter === s ? '' : s)}
              className={`rounded-full border px-3 py-1 text-[11px] font-bold transition tabular-nums ${
                filter === s
                  ? 'border-saffron bg-saffron text-obsidian'
                  : 'border-line bg-ivory text-espresso hover:border-saffron/60'
              }`}
            >
              {l(orderStatusLabel[s])} ({count})
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-ivory p-3">
        <div className="relative w-full min-w-0 sm:min-w-[200px] sm:flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-espresso/50" />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder={l({ ar: 'بحث برقم الطلب أو العميل...', en: 'Search ID, client, phone...' })}
            className="w-full rounded-full border border-line bg-sugar py-2 ps-9 pe-4 text-xs text-cocoa focus:border-saffron focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filter}
            onChange={e => setFilter(e.target.value as '' | OrderStatus)}
            className="rounded-full border border-line bg-sugar px-3.5 py-2 text-xs font-semibold text-cocoa"
            aria-label="status filter"
          >
            <option value="">{l({ ar: 'كل الحالات', en: 'All statuses' })}</option>
            {orderStatuses.map(s => (
              <option key={s} value={s}>
                {l(orderStatusLabel[s])}
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={!shown.length}
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-sugar px-3.5 py-2 text-xs font-semibold text-cocoa transition hover:border-saffron disabled:opacity-40"
          >
            <Download className="size-3.5" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={load}
            aria-label="Refresh orders"
            className="flex size-9 items-center justify-center rounded-full border border-line bg-sugar text-cocoa transition hover:bg-parchment"
          >
            <RefreshCw className="size-4" />
          </button>
        </div>
      </div>

      {msg && (
        <p role="alert" className="rounded-xl bg-berry/10 px-4 py-2 text-xs font-semibold text-berry">
          {msg}
        </p>
      )}

      {shown.length === 0 ? (
        <div className="rounded-3xl border border-line bg-ivory p-10 text-center text-sm text-espresso/75">
          {l({ ar: 'لا توجد طلبات مطابقة.', en: 'No orders found.' })}
        </div>
      ) : (
        <div className="space-y-3">
          {shown.map(o => (
            <article
              key={o.id}
              className="grid gap-4 rounded-2xl border border-line bg-ivory p-5 shadow-xs md:grid-cols-[1fr_auto]"
            >
              <div className="space-y-1.5 text-xs text-espresso">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-lg font-bold text-cocoa tabular-nums">{o.id}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badgeTone[o.status]}`}>
                    {l(orderStatusLabel[o.status])}
                  </span>
                  <span className="font-bold text-berry tabular-nums">
                    {o.total} {t('currency')}
                    {o.discount ? ` (−${o.discount})` : ''}
                  </span>
                </div>
                <p className="font-medium text-cocoa">
                  {o.input.customer.name} · {o.input.customer.phone} ·{' '}
                  {o.input.fulfillment === 'delivery' ? t('delivery') : t('pickup')}
                  {o.input.customer.address ? ` · ${o.input.customer.address}` : ''}
                </p>
                <p className="text-espresso/75">
                  {new Date(o.input.slot).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB')}
                </p>
                <p className="rounded-xl bg-sugar px-3 py-1.5 font-medium text-cocoa">
                  {o.input.lines.map(x => `${x.qty}× ${x.productId} (${x.sizeId})`).join(' · ')}
                </p>
              </div>

              <select
                value={o.status}
                onChange={e => setStatus(o.id, e.target.value as OrderStatus)}
                aria-label="order status"
                className="self-start rounded-full border border-line bg-sugar px-3.5 py-2 text-xs font-semibold text-cocoa"
              >
                {orderStatuses.map(s => (
                  <option key={s} value={s}>
                    {l(orderStatusLabel[s])}
                  </option>
                ))}
              </select>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
