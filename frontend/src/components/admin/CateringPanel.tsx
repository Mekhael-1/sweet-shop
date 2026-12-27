import { useEffect, useState } from 'react';
import { Calendar, Users } from 'lucide-react';
import type { CateringRequest, CateringStatus } from '@shared/types';
import { adminApi } from '../../lib/adminApi';
import { useI18n } from '../../lib/i18n';
import { cateringStatuses, cateringStatusLabel } from '../../lib/status';

const tone: Record<CateringStatus, string> = {
  new: 'bg-saffron/20 text-caramel',
  contacted: 'bg-parchment text-cocoa',
  confirmed: 'bg-pistachio/20 text-pistachio',
  declined: 'bg-berry/12 text-berry',
};

export default function CateringPanel({ onError, onMutate }: { onError: (e: unknown) => void; onMutate?: () => void }) {
  const { l, lang } = useI18n();
  const [rows, setRows] = useState<CateringRequest[]>([]);

  useEffect(() => {
    adminApi<CateringRequest[]>('/api/admin/catering').then(setRows).catch(onError);
  }, []);

  const setStatus = async (id: string, status: CateringStatus) => {
    try {
      const u = await adminApi<CateringRequest>(`/api/admin/catering/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setRows(xs => xs.map(x => (x.id === id ? u : x)));
      onMutate?.();
    } catch (e) {
      onError(e);
    }
  };

  if (!rows.length) {
    return (
      <div className="rounded-3xl border border-line bg-ivory p-10 text-center text-sm text-espresso/75">
        {l({ ar: 'لا توجد طلبات ضيافة.', en: 'No catering requests yet.' })}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {rows.map(r => (
        <article
          key={r.id}
          className="grid gap-4 rounded-2xl border border-line bg-ivory p-5 shadow-xs md:grid-cols-[1fr_auto]"
        >
          <div className="space-y-1.5 text-xs text-espresso">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display text-lg font-bold text-cocoa tabular-nums">{r.id}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${tone[r.status]}`}>
                {l(cateringStatusLabel[r.status])}
              </span>
              <span className="font-semibold text-berry">{r.eventType}</span>
            </div>
            <p className="font-medium text-cocoa">
              {r.name} · {r.phone}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-espresso/80">
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Users className="size-3.5 text-saffron" />
                {r.guests} {l({ ar: 'ضيف', en: 'guests' })}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="size-3.5 text-saffron" />
                {new Date(r.eventDate).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB')}
              </span>
              {r.packageId && (
                <span className="rounded-full bg-parchment px-2.5 py-0.5 font-semibold text-cocoa">
                  {r.packageId}
                </span>
              )}
            </div>
            {r.notes && <p className="rounded-xl bg-sugar px-3 py-2 text-cocoa">{r.notes}</p>}
          </div>

          <select
            value={r.status}
            onChange={e => setStatus(r.id, e.target.value as CateringStatus)}
            aria-label="catering status"
            className="self-start rounded-full border border-line bg-sugar px-3.5 py-2 text-xs font-semibold text-cocoa"
          >
            {cateringStatuses.map(s => (
              <option key={s} value={s}>
                {l(cateringStatusLabel[s])}
              </option>
            ))}
          </select>
        </article>
      ))}
    </div>
  );
}
