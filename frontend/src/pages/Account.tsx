import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Package, UserCheck } from 'lucide-react';
import type { OrderStatus } from '@shared/types';
import { api } from '../lib/api';
import { useI18n } from '../lib/i18n';
import { orderStatusLabel } from '../lib/status';
import { readProfile, writeJSON } from '../lib/storage';

interface Row {
  id: string;
  status: OrderStatus;
  total: number;
  createdAt: string;
  slot: string;
}

export default function Account() {
  const { l, t, lang } = useI18n();
  const [p, setP] = useState(readProfile);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState('');

  const load = (phone: string) =>
    api<Row[]>(`/api/account/orders?phone=${encodeURIComponent(phone)}`)
      .then(setRows)
      .catch(e => setErr(e.message));

  useEffect(() => {
    if (p.phone.length >= 8) load(p.phone);
  }, []);

  const save = () => {
    writeJSON('profile', p);
    setErr('');
    load(p.phone);
  };

  const inp =
    'w-full rounded-2xl border border-line bg-sugar px-4 py-3 text-sm text-cocoa placeholder:text-espresso/50 focus:border-saffron focus:outline-none';
  const fmt = (d: string) => new Date(d).toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-GB');
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-12 md:px-8">
      <div className="space-y-1">
        <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-saffron">
          {l({ ar: 'ملفي الشخصي', en: 'Client Profile' })}
        </span>
        <h1 className="font-display text-4xl text-cocoa">{t('account')}</h1>
      </div>

      <div className="space-y-4 rounded-3xl border border-line bg-ivory p-6 shadow-xs">
        <div className="flex items-center gap-2 text-sm font-bold text-cocoa">
          <UserCheck className="size-4 text-saffron" />
          <span>{l({ ar: 'بيانات التواصل المحفوظة', en: 'Saved Contact Details' })}</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            className={inp}
            placeholder={l({ ar: 'الاسم', en: 'Name' })}
            value={p.name}
            onChange={e => setP({ ...p, name: e.target.value })}
          />
          <input
            className={inp}
            placeholder={l({ ar: 'الهاتف', en: 'Phone' })}
            value={p.phone}
            onChange={e => setP({ ...p, phone: e.target.value })}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-espresso/75">
            {l({
              ar: 'تُحفظ البيانات على هذا الجهاز لتعبئة صفحة الطلب تلقائياً.',
              en: 'Saved locally on this device to pre-fill checkout.',
            })}
          </p>
          <button
            type="button"
            onClick={save}
            className="rounded-full bg-cocoa px-6 py-2.5 text-xs font-bold text-sugar transition hover:bg-berry"
          >
            {l({ ar: 'حفظ وعرض طلباتي', en: 'Save & View Orders' })}
          </button>
        </div>
      </div>

      {err && (
        <p role="alert" className="rounded-2xl bg-berry/10 px-4 py-3 text-xs font-semibold text-berry">
          {err}
        </p>
      )}

      {rows && (
        <section className="space-y-4">
          <h2 className="font-display text-2xl text-cocoa">
            {l({ ar: 'سجل الطلبات', en: 'Order History' })}
          </h2>
          {rows.length === 0 ? (
            <div className="rounded-3xl border border-line bg-ivory p-8 text-center text-sm text-espresso">
              <Package className="mx-auto mb-2 size-7 text-saffron" />
              {l({ ar: 'لا توجد طلبات بهذا الرقم بعد.', en: 'No orders found for this number yet.' })}
            </div>
          ) : (
            <ul className="space-y-3">
              {rows.map(r => (
                <motion.li
                  key={r.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-ivory p-5 shadow-xs"
                >
                  <div>
                    <Link
                      to={`/track?id=${r.id}`}
                      className="inline-flex items-center gap-1.5 font-display text-xl font-bold text-cocoa hover:text-berry tabular-nums"
                    >
                      <span>{r.id}</span>
                      <ArrowIcon className="size-4" />
                    </Link>
                    <p className="mt-0.5 text-xs text-espresso/75">{fmt(r.createdAt)}</p>
                  </div>
                  <div className="text-end">
                    <p className="font-display text-xl font-bold text-berry tabular-nums">
                      {r.total} {t('currency')}
                    </p>
                    <span className="mt-1 inline-block rounded-full bg-parchment px-3 py-0.5 text-[11px] font-semibold text-cocoa">
                      {l(orderStatusLabel[r.status])}
                    </span>
                  </div>
                </motion.li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
