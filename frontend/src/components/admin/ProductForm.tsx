import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { Category, Product } from '@shared/types';
import { useI18n } from '../../lib/i18n';
import PatisserieImage from '../PatisserieImage';

const categories: Category[] = ['oriental', 'western', 'bakery', 'chocolate', 'drinks', 'boxes'];

interface Props {
  product: Product | null;
  onClose: () => void;
  onSave: (payload: Record<string, unknown>, id?: string) => Promise<void>;
}

export default function ProductForm({ product: p, onClose, onSave }: Props) {
  const { l, catLabel } = useI18n();
  const [s, setS] = useState({
    id: p?.id ?? '',
    nameAr: p?.name.ar ?? '',
    nameEn: p?.name.en ?? '',
    descAr: p?.description.ar ?? '',
    descEn: p?.description.en ?? '',
    ingAr: p?.ingredients.ar ?? '',
    ingEn: p?.ingredients.en ?? '',
    category: (p?.category ?? 'oriental') as Category,
    basePrice: p?.basePrice ?? 0,
    stock: p?.stock ?? 0,
    flavor: p?.flavor ?? '',
    glutenFree: p?.glutenFree ?? false,
    sugarFree: p?.sugarFree ?? false,
    bestSeller: p?.bestSeller ?? false,
    allergens: (p?.allergens ?? []).join(', '),
    occasions: (p?.occasions ?? []).join(', '),
    image: p?.image ?? '',
  });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const list = (x: string) =>
    x
      .split(',')
      .map(v => v.trim())
      .filter(Boolean);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    const payload: Record<string, unknown> = {
      id: s.id,
      name: { ar: s.nameAr, en: s.nameEn },
      description: { ar: s.descAr, en: s.descEn },
      category: s.category,
      basePrice: s.basePrice,
      stock: s.stock,
      flavor: s.flavor,
      glutenFree: s.glutenFree,
      sugarFree: s.sugarFree,
      bestSeller: s.bestSeller,
      allergens: list(s.allergens),
      occasions: list(s.occasions),
    };
    if (s.ingAr && s.ingEn) payload.ingredients = { ar: s.ingAr, en: s.ingEn };
    if (s.image) payload.image = s.image;
    try {
      await onSave(payload, p?.id);
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const inp =
    'w-full rounded-xl border border-line bg-sugar px-3 py-2 text-xs text-cocoa focus:border-saffron focus:outline-none';
  const lab = 'block space-y-1 text-xs font-semibold text-espresso';
  const txt = (k: keyof typeof s, label: string, extra = '') => (
    <label className={lab}>
      <span>{label}</span>
      <input
        className={inp}
        value={String(s[k])}
        onChange={e => setS({ ...s, [k]: e.target.value })}
        {...(extra ? { placeholder: extra } : {})}
      />
    </label>
  );
  const chk = (k: 'glutenFree' | 'sugarFree' | 'bestSeller', label: string) => (
    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line bg-sugar px-3.5 py-1.5 text-xs font-semibold text-cocoa">
      <input
        type="checkbox"
        checked={s[k]}
        onChange={e => setS({ ...s, [k]: e.target.checked })}
        className="accent-berry"
      />
      {label}
    </label>
  );

  const previewUrl = s.image || `/images/products/${s.id || 'baklava'}.jpg`;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 grid place-items-center overflow-auto bg-cocoa/55 p-3 backdrop-blur-xs sm:p-4"
      onClick={onClose}
    >
      <motion.form
        role="dialog"
        aria-modal="true"
        initial={{ y: 28, scale: 0.97 }}
        animate={{ y: 0, scale: 1 }}
        onClick={e => e.stopPropagation()}
        onSubmit={submit}
        className="max-h-[92dvh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-3xl border border-line bg-ivory p-5 shadow-2xl sm:p-6"
      >
        <div className="flex items-center justify-between border-b border-line pb-3">
          <h2 className="font-display text-2xl text-cocoa">
            {p ? l({ ar: 'تعديل منتج', en: 'Edit product' }) : l({ ar: 'منتج جديد', en: 'New product' })}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-8 items-center justify-center rounded-full border border-line bg-sugar text-cocoa"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Live Image Preview */}
        <div className="flex items-center gap-4 rounded-2xl border border-line bg-sugar/70 p-3">
          <PatisserieImage
            src={previewUrl}
            alt={s.nameEn || s.nameAr || 'Preview'}
            fallbackLabel={s.nameEn || s.nameAr || 'Halawa'}
            className="size-20 shrink-0 rounded-xl border border-line"
          />
          <div className="flex-1">
            {txt('image', l({ ar: 'مسار الصورة', en: 'Image path' }), `/images/products/${s.id || 'id'}.jpg`)}
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <label className={lab}>
            <span>ID</span>
            <input
              required
              disabled={!!p}
              pattern="[a-z0-9-]+"
              className={`${inp} ${p ? 'opacity-60' : ''}`}
              value={s.id}
              onChange={e => setS({ ...s, id: e.target.value })}
            />
          </label>
          <label className={lab}>
            <span>{l({ ar: 'الفئة', en: 'Category' })}</span>
            <select
              className={inp}
              value={s.category}
              onChange={e => setS({ ...s, category: e.target.value as Category })}
            >
              {categories.map(c => (
                <option key={c} value={c}>
                  {catLabel(c)}
                </option>
              ))}
            </select>
          </label>
          {txt('nameAr', 'الاسم (عربي)')}
          {txt('nameEn', 'Name (English)')}
          {txt('descAr', 'الوصف (عربي)')}
          {txt('descEn', 'Description (English)')}
          {txt('ingAr', 'المكونات (عربي)')}
          {txt('ingEn', 'Ingredients (English)')}
          <label className={lab}>
            <span>{l({ ar: 'السعر', en: 'Price' })}</span>
            <input
              required
              type="number"
              min={0}
              className={inp}
              value={s.basePrice}
              onChange={e => setS({ ...s, basePrice: +e.target.value })}
            />
          </label>
          <label className={lab}>
            <span>{l({ ar: 'المخزون', en: 'Stock' })}</span>
            <input
              required
              type="number"
              min={0}
              className={inp}
              value={s.stock}
              onChange={e => setS({ ...s, stock: +e.target.value })}
            />
          </label>
          {txt('flavor', l({ ar: 'النكهة', en: 'Flavor' }))}
          {txt('allergens', l({ ar: 'الحساسية (مفصولة بفواصل)', en: 'Allergens (comma separated)' }))}
          {txt('occasions', l({ ar: 'المناسبات (eid, ramadan…)', en: 'Occasions (eid, ramadan…)' }))}
        </div>

        <div className="flex flex-wrap gap-2.5 pt-1">
          {chk('glutenFree', 'Gluten-free')}
          {chk('sugarFree', 'Sugar-free')}
          {chk('bestSeller', 'Best seller')}
        </div>

        {err && (
          <p role="alert" className="rounded-xl bg-berry/10 px-3 py-2 text-xs font-semibold text-berry">
            {err}
          </p>
        )}

        <div className="flex justify-end gap-3 border-t border-line pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-line bg-sugar px-5 py-2 text-xs font-semibold text-espresso"
          >
            {l({ ar: 'إلغاء', en: 'Cancel' })}
          </button>
          <button
            disabled={busy}
            className="rounded-full bg-berry px-6 py-2 text-xs font-bold text-white transition hover:bg-cocoa disabled:opacity-50"
          >
            {l({ ar: 'حفظ', en: 'Save' })}
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}
