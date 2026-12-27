import { useEffect, useState } from 'react';
import { Edit3, Plus, Search, Trash2 } from 'lucide-react';
import type { Category, Product } from '@shared/types';
import { api } from '../../lib/api';
import { adminApi } from '../../lib/adminApi';
import { useI18n } from '../../lib/i18n';
import ProductForm from './ProductForm';
import PatisserieImage from '../PatisserieImage';

const categories: Category[] = ['oriental', 'western', 'bakery', 'chocolate', 'drinks', 'boxes'];

export default function ProductsPanel({ onError, onMutate }: { onError: (e: unknown) => void; onMutate?: () => void }) {
  const { l, t, catLabel } = useI18n();
  const [items, setItems] = useState<Product[]>([]);
  const [editing, setEditing] = useState<Product | 'new' | null>(null);
  const [msg, setMsg] = useState('');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<'' | Category>('');

  const load = () => api<Product[]>('/api/products').then(setItems).catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const patch = async (id: string, body: object) => {
    try {
      const u = await adminApi<Product>(`/api/admin/products/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      });
      setItems(xs => xs.map(x => (x.id === id ? u : x)));
      setMsg('✓');
      onMutate?.();
      setTimeout(() => setMsg(''), 2000);
    } catch (e) {
      onError(e);
      setMsg((e as Error).message);
      load();
    }
  };

  const save = async (payload: Record<string, unknown>, id?: string) => {
    if (id) {
      const { id: _drop, ...rest } = payload;
      await patch(id, rest);
    } else {
      await adminApi<Product>('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      await load();
      onMutate?.();
    }
    setEditing(null);
  };

  const remove = async (p: Product) => {
    if (!window.confirm(`${l({ ar: 'حذف', en: 'Delete' })} ${l(p.name)}?`)) return;
    try {
      await adminApi(`/api/admin/products/${p.id}`, { method: 'DELETE' });
      setItems(xs => xs.filter(x => x.id !== p.id));
      onMutate?.();
    } catch (e) {
      onError(e);
      setMsg((e as Error).message);
    }
  };

  const filtered = items.filter(
    p =>
      (!cat || p.category === cat) &&
      (!q || `${p.name.ar} ${p.name.en} ${p.id}`.toLowerCase().includes(q.toLowerCase()))
  );

  const num =
    'w-22 rounded-xl border border-line bg-sugar px-2.5 py-1.5 text-xs font-semibold text-cocoa tabular-nums focus:border-saffron focus:outline-none';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-ivory p-3">
        <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:min-w-[200px] sm:flex-1">
          <div className="relative min-w-[140px] flex-1">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-espresso/50" />
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder={t('search')}
              className="w-full rounded-full border border-line bg-sugar py-2 ps-9 pe-4 text-xs text-cocoa focus:border-saffron focus:outline-none"
            />
          </div>

          <select
            value={cat}
            onChange={e => setCat(e.target.value as '' | Category)}
            aria-label="Filter category"
            className="rounded-full border border-line bg-sugar px-3 py-2 text-xs font-semibold text-cocoa"
          >
            <option value="">{t('allCategories')}</option>
            {categories.map(c => (
              <option key={c} value={c}>
                {catLabel(c)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          {msg && (
            <span
              role="status"
              className={`text-xs font-bold ${msg === '✓' ? 'text-pistachio' : 'text-berry'}`}
            >
              {msg}
            </span>
          )}
          <button
            type="button"
            onClick={() => setEditing('new')}
            className="inline-flex items-center gap-1.5 rounded-full bg-berry px-5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-cocoa"
          >
            <Plus className="size-4" />
            <span>{l({ ar: 'منتج جديد', en: 'New product' })}</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-line bg-ivory shadow-xs">
        <table className="w-full min-w-[600px] text-start text-xs">
          <thead className="border-b border-line bg-sugar/70 text-[11px] uppercase tracking-wider text-espresso">
            <tr>
              <th className="px-4 py-3.5 text-start">{l({ ar: 'المنتج', en: 'Product' })}</th>
              <th className="px-4 py-3.5 text-start">{l({ ar: 'الفئة', en: 'Category' })}</th>
              <th className="px-4 py-3.5 text-start">{l({ ar: 'السعر', en: 'Price' })}</th>
              <th className="px-4 py-3.5 text-start">{l({ ar: 'المخزون', en: 'Stock' })}</th>
              <th className="px-4 py-3.5 text-end">{l({ ar: 'إجراءات', en: 'Actions' })}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/70">
            {filtered.map(p => (
              <tr key={p.id} className="transition-colors hover:bg-sugar/50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <PatisserieImage
                      src={p.image}
                      alt={l(p.name)}
                      fallbackLabel={l(p.name)}
                      loading="lazy"
                      className="size-11 shrink-0 rounded-xl border border-line"
                    />
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-cocoa">{l(p.name)}</p>
                      <p className="text-[11px] text-espresso/65">{p.id}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-parchment px-2.5 py-1 text-[11px] font-semibold text-espresso">
                    {catLabel(p.category)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <input
                    type="number"
                    min={0}
                    defaultValue={p.basePrice}
                    key={`${p.id}-${p.basePrice}`}
                    className={num}
                    aria-label="price"
                    onBlur={e => +e.target.value !== p.basePrice && patch(p.id, { basePrice: +e.target.value })}
                  />
                </td>
                <td className="px-4 py-3">
                  <input
                    type="number"
                    min={0}
                    defaultValue={p.stock}
                    key={`${p.id}-s${p.stock}`}
                    className={num}
                    aria-label="stock"
                    onBlur={e => +e.target.value !== p.stock && patch(p.id, { stock: +e.target.value })}
                  />
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing(p)}
                      className="inline-flex items-center gap-1 rounded-full border border-line bg-sugar px-3 py-1.5 font-semibold text-cocoa transition hover:border-cocoa"
                    >
                      <Edit3 className="size-3" />
                      <span>{l({ ar: 'تعديل', en: 'Edit' })}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(p)}
                      aria-label={`Delete ${l(p.name)}`}
                      className="inline-flex items-center gap-1 rounded-full border border-berry/25 bg-berry/10 px-3 py-1.5 font-semibold text-berry transition hover:bg-berry hover:text-white"
                    >
                      <Trash2 className="size-3" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <ProductForm
          product={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}
    </div>
  );
}
