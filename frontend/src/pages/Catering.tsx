import { useEffect, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarDays,
  Check,
  Clock,
  Crown,
  Sparkles,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import type { CateringPackage, CateringRequest } from '@shared/types';
import { IMG } from '@shared/assets';
import { assetUrl } from '../lib/assets';
import { api } from '../lib/api';
import { useI18n } from '../lib/i18n';
import PatisserieImage from '../components/PatisserieImage';

const EVENT_PRESETS = [
  { ar: 'حفل زفاف / خطوبة', en: 'Wedding & Engagement' },
  { ar: 'اجتماع شركات', en: 'Corporate Morning' },
  { ar: 'تجمع عائلي', en: 'Family Gathering' },
  { ar: 'حفل تخرج', en: 'Graduation Soirée' },
];

export default function Catering() {
  const { l, t } = useI18n();
  const [pkgs, setPkgs] = useState<CateringPackage[]>([]);
  const [f, setF] = useState({
    name: '',
    phone: '',
    eventType: '',
    eventDate: '',
    guests: 25,
    packageId: '',
    notes: '',
  });
  const [err, setErr] = useState('');
  const [done, setDone] = useState<CateringRequest | null>(null);

  useEffect(() => {
    api<CateringPackage[]>('/api/catering/packages')
      .then(list => {
        setPkgs(list);
        if (list.length > 0) {
          const preferred = list.find(p => p.id === 'premium') ?? list[0];
          setF(prev =>
            prev.packageId
              ? prev
              : { ...prev, packageId: preferred.id, guests: Math.max(prev.guests, preferred.minGuests) }
          );
        }
      })
      .catch(() => {});
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    try {
      setDone(
        await api<CateringRequest>('/api/catering/requests', {
          method: 'POST',
          body: JSON.stringify({
            ...f,
            packageId: f.packageId || undefined,
            notes: f.notes || undefined,
            eventDate: new Date(f.eventDate + 'T12:00:00').toISOString(),
          }),
        })
      );
    } catch (x) {
      setErr((x as Error).message);
    }
  };

  const inp =
    'w-full rounded-2xl border border-line bg-sugar px-4 py-3 text-sm text-cocoa placeholder:text-espresso/50 focus:border-saffron focus:outline-none transition';
  const today = new Date().toISOString().slice(0, 10);
  const selectedPkg = pkgs.find(p => p.id === f.packageId);
  const billableGuests = selectedPkg ? Math.max(f.guests, selectedPkg.minGuests) : f.guests;
  const estimatedQuote = selectedPkg ? selectedPkg.pricePerGuest * billableGuests : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
      {/* Bespoke Hospitality Obsidian Hero Showcase */}
      <section className="relative mb-12 overflow-hidden rounded-[2.25rem] border border-saffron/40 bg-obsidian text-obsidian-ink shadow-2xl">
        <img
          src={assetUrl(IMG.catering('royal'))}
          alt={t('catering')}
          className="absolute inset-0 size-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian/95 via-obsidian/88 to-obsidian/70 md:bg-gradient-to-r md:rtl:bg-gradient-to-l md:from-obsidian md:via-obsidian/90 md:to-obsidian/65" />

        <div className="relative grid items-center gap-6 p-5 sm:gap-8 sm:p-7 md:grid-cols-[1.25fr_0.9fr] md:p-12">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-saffron/45 bg-obsidian-ink/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-saffron backdrop-blur-md">
              <Crown className="size-3.5" />
              {l({ ar: 'ضيافة الموائد والمناسبات', en: 'Bespoke Event Hospitality' })}
            </span>
            <h1 className="font-display text-3xl leading-tight sm:text-4xl md:text-5xl">
              {l({
                ar: 'بوفيهات حلويات تليق بلحظاتكم الاستثنائية',
                en: 'Signature Dessert Tables Framed for Memorable Gatherings',
              })}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-obsidian-ink/80 md:text-base">
              {l({
                ar: 'من القهوة الصباحية لاجتماعات الشركات حتى موائد الأفراح الفاخرة — نصمم طاولات ضيافة متكاملة بأطباقنا الحجرية والذهبية وطاقم التقديم.',
                en: 'From executive coffee mornings to grand wedding dessert corners—tailored brass & marble presentation paired with dawn-baked pastries.',
              })}
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1 text-[11px] font-semibold text-obsidian-ink/90">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-obsidian-ink/20 bg-obsidian/55 px-3.5 py-1.5 backdrop-blur-md">
                <Users className="size-3.5 text-saffron" />
                {l({ ar: '١٥ – ٥٠٠+ ضيف', en: '15 – 500+ Guests' })}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-obsidian-ink/20 bg-obsidian/55 px-3.5 py-1.5 backdrop-blur-md">
                <UtensilsCrossed className="size-3.5 text-saffron" />
                {l({ ar: 'تجهيز وطاقم ضيافة', en: 'Full Styling & Staff' })}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-obsidian-ink/20 bg-obsidian/55 px-3.5 py-1.5 backdrop-blur-md">
                <Clock className="size-3.5 text-saffron" />
                {l({ ar: 'تأكيد خلال ساعتين', en: '2-Hour Quote Response' })}
              </span>
            </div>
          </div>

          <div className="space-y-3 rounded-3xl border border-obsidian-ink/20 bg-obsidian/70 p-5 backdrop-blur-md">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-saffron">
              {l({ ar: 'خطوات التنسيق', en: 'How It Works' })}
            </p>
            {[
              { ar: 'اختر باقة الضيافة المناسبة لمناسبتك', en: 'Choose Classic, Premium, or Royal tier' },
              { ar: 'حدد عدد الضيوف والتاريخ لحساب التقدير الفوري', en: 'Set guest count & date for live budget' },
              { ar: 'يتواصل معك الشيف لتخصيص القائمة والذوق', en: 'Chef calls to personalize sweets & setup' },
            ].map((step, i) => (
              <div key={i} className="flex items-center gap-3 text-xs text-obsidian-ink/85">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-saffron/45 bg-saffron/15 font-bold text-saffron tabular-nums">
                  0{i + 1}
                </span>
                <span>{l(step)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tier Package Cards */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-saffron">
              {l({ ar: 'الخطوة الأولى', en: 'Step 01 · Select Tier' })}
            </span>
            <h2 className="mt-1 font-display text-3xl text-cocoa">
              {l({ ar: 'اختر مستوى الضيافة', en: 'Choose your hospitality tier' })}
            </h2>
          </div>
          <span className="text-xs font-medium text-espresso/80">
            {l({ ar: 'اضغط على الباقة لتحديث عرض السعر تلقائياً', en: 'Select any tier to preview live pricing below' })}
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {pkgs.map((p, idx) => {
            const selected = f.packageId === p.id;
            const popular = p.id === 'premium';
            const tierMinTotal = p.pricePerGuest * p.minGuests;
            return (
              <motion.button
                type="button"
                whileHover={{ y: -5 }}
                whileTap={{ scale: 0.99 }}
                key={p.id}
                onClick={() => setF({ ...f, packageId: p.id, guests: Math.max(f.guests, p.minGuests) })}
                aria-pressed={selected}
                className={`group relative flex flex-col justify-between overflow-hidden rounded-[2rem] border p-3 text-start backdrop-blur-md transition duration-300 ${
                  selected
                    ? 'border-saffron bg-ivory/95 ring-4 ring-saffron/25 shadow-2xl'
                    : popular
                      ? 'border-saffron/55 bg-ivory/92 shadow-md hover:border-saffron hover:shadow-xl'
                      : 'border-line bg-ivory/88 shadow-xs hover:border-saffron/55 hover:shadow-lg'
                }`}
              >
                <div>
                  {/* Inset Photo Stage */}
                  <div className="relative aspect-[16/10] overflow-hidden rounded-[1.45rem] bg-parchment">
                    <PatisserieImage
                      src={p.image}
                      alt={l(p.name)}
                      fallbackLabel={l(p.name)}
                      loading="lazy"
                      className="size-full transition-transform duration-700 group-hover:scale-106"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-obsidian/80 via-obsidian/20 to-transparent" />

                    <div className="absolute inset-x-3 top-3 flex items-center justify-between">
                      <span className="rounded-full border border-obsidian-ink/20 bg-obsidian/75 px-3 py-1 text-[10px] font-bold tracking-wider text-saffron backdrop-blur-md tabular-nums">
                        0{idx + 1} · {p.id.toUpperCase()}
                      </span>
                      {popular && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-saffron px-3 py-1 text-[10px] font-bold text-obsidian shadow-md">
                          <Sparkles className="size-3" />
                          {t('bestSellerBadge')}
                        </span>
                      )}
                    </div>

                    <div className="absolute inset-x-3 bottom-3 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 rounded-full border border-obsidian-ink/20 bg-obsidian/75 px-3 py-1 text-[11px] font-bold text-obsidian-ink backdrop-blur-md tabular-nums">
                        <Users className="size-3 text-saffron" />
                        {l({ ar: 'الحد الأدنى', en: 'Min' })} {p.minGuests} {l({ ar: 'ضيف', en: 'guests' })}
                      </span>
                    </div>
                  </div>

                  {/* Title & Per Guest Rate */}
                  <div className="space-y-4 px-2.5 pt-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-2xl text-cocoa md:text-3xl">{l(p.name)}</h3>
                        <p className="text-[11px] font-semibold text-espresso/70 tabular-nums">
                          {l({ ar: 'تبدأ من', en: 'Starts at' })} {tierMinTotal} {t('currency')}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-line bg-parchment/75 px-3.5 py-2 text-end">
                        <p className="font-display text-2xl font-bold leading-none text-saffron tabular-nums">
                          {p.pricePerGuest}
                        </p>
                        <p className="mt-0.5 text-[10px] font-bold text-espresso">
                          {t('currency')} / {l({ ar: 'ضيف', en: 'guest' })}
                        </p>
                      </div>
                    </div>

                    <ul className="space-y-2 border-t border-line/70 pt-3.5 text-xs text-espresso">
                      {p.includes.map((x, i) => (
                        <li key={i} className="flex items-center gap-2.5">
                          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-pistachio/15 text-pistachio">
                            <Check className="size-3" />
                          </span>
                          <span className="font-medium">{l(x)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Selection Capsule Footer */}
                <div className="px-2 pb-1 pt-5">
                  <div
                    className={`flex items-center justify-center gap-2 rounded-2xl py-3 text-xs font-bold transition ${
                      selected
                        ? 'bg-pistachio text-white shadow-sm'
                        : 'border border-line bg-sugar text-cocoa group-hover:border-saffron group-hover:bg-saffron group-hover:text-obsidian'
                    }`}
                  >
                    {selected && <Check className="size-4" />}
                    <span>
                      {selected
                        ? l({ ar: 'تم اختيار هذه الباقة', en: 'Selected Tier' })
                        : l({ ar: `اختر باقة ${l(p.name)}`, en: `Select ${l(p.name)}` })}
                    </span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Split Proposal Studio & Live Concierge Summary */}
      <section className="mt-14">
        {done ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            role="status"
            className="mx-auto max-w-2xl overflow-hidden rounded-[2rem] border border-pistachio/45 bg-obsidian p-8 text-center text-obsidian-ink shadow-2xl md:p-10"
          >
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-pistachio text-white shadow-lg">
              <Check className="size-7" />
            </div>
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-saffron">
              {l({ ar: 'تأكيد التسجيل', en: 'Request Confirmed' })}
            </span>
            <h2 className="mt-2 font-display text-3xl">
              {l({ ar: 'تم استلام طلب الضيافة بنجاح', en: 'Hospitality Request Received' })}
            </h2>
            <p className="mt-2 text-sm text-obsidian-ink/80">
              {l({
                ar: 'سيتواصل معك مسؤول الضيافة خلال ساعتين لتأكيد قائمة الحلويات والتجهيزات.',
                en: 'Our concierge will contact you within 2 hours to finalize sweets curation and presentation.',
              })}
            </p>
            <div className="mx-auto mt-6 grid max-w-md grid-cols-1 gap-3 rounded-2xl border border-obsidian-ink/15 bg-obsidian-ink/10 p-4 text-xs sm:grid-cols-3">
              <div>
                <p className="text-obsidian-ink/60">{l({ ar: 'رقم الطلب', en: 'Ref' })}</p>
                <p className="mt-0.5 font-bold text-saffron tabular-nums">#{done.id.slice(0, 8)}</p>
              </div>
              <div>
                <p className="text-obsidian-ink/60">{l({ ar: 'الضيوف', en: 'Guests' })}</p>
                <p className="mt-0.5 font-bold tabular-nums">{done.guests}</p>
              </div>
              <div>
                <p className="text-obsidian-ink/60">{l({ ar: 'المناسبة', en: 'Occasion' })}</p>
                <p className="mt-0.5 truncate font-bold">{done.eventType}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setDone(null)}
              className="mt-6 rounded-full border border-saffron/45 px-6 py-2.5 text-xs font-bold text-saffron transition hover:bg-saffron hover:text-obsidian"
            >
              {l({ ar: 'تقديم طلب ضيافة آخر', en: 'Submit Another Request' })}
            </button>
          </motion.div>
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-[1.25fr_0.85fr]">
            {/* Left Form Card */}
            <form
              onSubmit={submit}
              className="space-y-6 rounded-[2rem] border border-line bg-ivory/92 p-6 shadow-sm backdrop-blur-md md:p-9"
            >
              <div className="space-y-1 border-b border-line/70 pb-4">
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-saffron">
                  {l({ ar: 'الخطوة الثانية', en: 'Step 02 · Event Brief' })}
                </span>
                <h2 className="font-display text-3xl text-cocoa">
                  {l({ ar: 'تفاصيل مناسبتك', en: 'Tell Us About Your Event' })}
                </h2>
              </div>

              {/* Quick Occasion Presets */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-espresso">
                  {l({ ar: 'اختيار سريع لنوع المناسبة', en: 'Quick Occasion Presets' })}
                </span>
                <div className="flex flex-wrap gap-2">
                  {EVENT_PRESETS.map((preset, i) => {
                    const text = l(preset);
                    const active = f.eventType === text;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setF({ ...f, eventType: text })}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                          active
                            ? 'bg-cocoa text-sugar'
                            : 'border border-line bg-sugar text-cocoa hover:border-saffron'
                        }`}
                      >
                        {text}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-xs font-semibold text-espresso">
                  <span>{l({ ar: 'الاسم الكامل', en: 'Full Name' })}</span>
                  <input
                    required
                    className={inp}
                    placeholder={l({ ar: 'مثال: سارة نبيل', en: 'e.g. Sara Nabil' })}
                    value={f.name}
                    onChange={e => setF({ ...f, name: e.target.value })}
                  />
                </label>

                <label className="space-y-1.5 text-xs font-semibold text-espresso">
                  <span>{l({ ar: 'رقم الهاتف', en: 'Phone Number' })}</span>
                  <input
                    required
                    className={inp}
                    placeholder="01XXXXXXXXX"
                    value={f.phone}
                    onChange={e => setF({ ...f, phone: e.target.value })}
                  />
                </label>

                <label className="space-y-1.5 text-xs font-semibold text-espresso">
                  <span>{l({ ar: 'نوع المناسبة', en: 'Event Type' })}</span>
                  <input
                    required
                    className={inp}
                    placeholder={l({ ar: 'فرح، مؤتمر، حفل خاص...', en: 'Wedding, Gala, Workshop...' })}
                    value={f.eventType}
                    onChange={e => setF({ ...f, eventType: e.target.value })}
                  />
                </label>

                <label className="space-y-1.5 text-xs font-semibold text-espresso">
                  <span>{l({ ar: 'تاريخ المناسبة', en: 'Event Date' })}</span>
                  <div className="relative">
                    <input
                      required
                      type="date"
                      min={today}
                      className={inp}
                      value={f.eventDate}
                      onChange={e => setF({ ...f, eventDate: e.target.value })}
                    />
                  </div>
                </label>
              </div>

              {/* Interactive Guest Slider & Quick Presets */}
              <div className="space-y-3 rounded-2xl border border-line bg-sugar/75 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cocoa">
                    <Users className="size-4 text-saffron" />
                    {l({ ar: 'عدد الضيوف المتوقع', en: 'Estimated Guest Count' })}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[20, 50, 100, 200].map(preset => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setF({ ...f, guests: preset })}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold tabular-nums transition ${
                          f.guests === preset
                            ? 'bg-saffron text-obsidian'
                            : 'border border-line bg-ivory text-espresso hover:border-saffron'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={10}
                    max={300}
                    step={5}
                    value={Math.min(300, Math.max(10, f.guests || 10))}
                    onChange={e => setF({ ...f, guests: +e.target.value })}
                    className="h-2 min-w-0 flex-1 cursor-pointer accent-saffron"
                  />
                  <input
                    required
                    type="number"
                    min={10}
                    value={f.guests}
                    onChange={e => setF({ ...f, guests: +e.target.value })}
                    className="w-20 shrink-0 rounded-xl border border-line bg-ivory px-2.5 py-2 text-center text-sm font-bold text-cocoa tabular-nums focus:border-saffron focus:outline-none sm:w-24 sm:px-3"
                  />
                </div>
              </div>

              <label className="block space-y-1.5 text-xs font-semibold text-espresso">
                <span>{l({ ar: 'ملاحظات التنسيق أو الأصناف المفضلة', en: 'Styling & Flavor Preferences' })}</span>
                <textarea
                  className={inp}
                  rows={3}
                  placeholder={l({
                    ar: 'أخبرنا إذا كنت تفضل أصنافاً محددة أو خيارات بدون سكر / جلوتين...',
                    en: 'Mention desired assortments, ribbon colors, or dietary requirements...',
                  })}
                  value={f.notes}
                  onChange={e => setF({ ...f, notes: e.target.value })}
                />
              </label>

              {err && (
                <p role="alert" className="rounded-xl bg-berry/10 px-4 py-2.5 text-xs font-semibold text-berry">
                  {err}
                </p>
              )}

              <motion.button
                type="submit"
                whileTap={{ scale: 0.98 }}
                className="w-full rounded-full bg-berry py-4 text-sm font-bold text-white shadow-md transition hover:bg-saffron hover:text-obsidian"
              >
                {l({ ar: 'إرسال طلب الضيافة وعرض السعر', en: 'Submit Bespoke Catering Inquiry' })}
              </motion.button>
            </form>

            {/* Right Sticky Obsidian Proposal Concierge Card */}
            <aside className="space-y-5 rounded-[2rem] border border-saffron/40 bg-obsidian p-6 text-obsidian-ink shadow-2xl md:p-8 lg:sticky lg:top-24">
              <div className="flex items-center justify-between border-b border-obsidian-ink/15 pb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-saffron">
                    {l({ ar: 'تقدير فوري', en: 'Live Proposal Estimate' })}
                  </span>
                  <h3 className="mt-0.5 font-display text-2xl">
                    {l({ ar: 'ملخص الباقة المختارة', en: 'Proposal Summary' })}
                  </h3>
                </div>
                <CalendarDays className="size-6 text-saffron" />
              </div>

              {selectedPkg ? (
                <>
                  <div className="flex items-center gap-3.5 rounded-2xl border border-obsidian-ink/15 bg-obsidian-ink/10 p-3">
                    <PatisserieImage
                      src={selectedPkg.image}
                      alt={l(selectedPkg.name)}
                      className="size-16 shrink-0 rounded-xl border border-saffron/35"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-saffron">
                        {l({ ar: 'الباقة المختارة', en: 'Active Tier' })}
                      </p>
                      <p className="truncate font-display text-xl">{l(selectedPkg.name)}</p>
                      <p className="text-xs text-obsidian-ink/75 tabular-nums">
                        {selectedPkg.pricePerGuest} {t('currency')} / {l({ ar: 'ضيف', en: 'guest' })}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between text-obsidian-ink/80">
                      <span>{l({ ar: 'عدد الضيوف المحتسب', en: 'Guests Calculated' })}</span>
                      <span className="font-bold tabular-nums">
                        {billableGuests} {l({ ar: 'ضيف', en: 'guests' })}
                      </span>
                    </div>
                    {f.guests < selectedPkg.minGuests && (
                      <p className="rounded-xl bg-saffron/15 px-3 py-2 text-[11px] text-saffron">
                        {l({
                          ar: `الحد الأدنى لهذه الباقة هو ${selectedPkg.minGuests} ضيفاً وتم احتساب التقدير عليه.`,
                          en: `This tier requires a ${selectedPkg.minGuests}-guest minimum, reflected below.`,
                        })}
                      </p>
                    )}
                    <div className="flex items-baseline justify-between border-t border-obsidian-ink/15 pt-3">
                      <span className="font-semibold">{l({ ar: 'التكلفة التقديرية', en: 'Estimated Total' })}</span>
                      <span className="font-display text-3xl font-bold text-saffron tabular-nums">
                        {estimatedQuote}{' '}
                        <span className="font-body text-xs font-semibold text-obsidian-ink">
                          {t('currency')}
                        </span>
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <p className="rounded-2xl border border-obsidian-ink/15 bg-obsidian-ink/5 p-4 text-xs text-obsidian-ink/75">
                  {l({
                    ar: 'اختر إحدى الباقات أعلاه لعرض التقدير المباشر لعدد الضيوف.',
                    en: 'Choose any hospitality package above to compute your live guest estimate.',
                  })}
                </p>
              )}

              <div className="space-y-2.5 border-t border-obsidian-ink/15 pt-4 text-xs text-obsidian-ink/80">
                <p className="font-bold text-saffron">
                  {l({ ar: 'يشمل كل طلب ضيافة:', en: 'Every Catering Order Includes:' })}
                </p>
                {[
                  { ar: 'استشارة وتخصيص مجاني لقائمة الحلويات', en: 'Complimentary tasting menu curation' },
                  { ar: 'أطباق التقديم النحاسية والرخامية الفاخرة', en: 'Brass & marble display platters' },
                  { ar: 'توصيل مبرد ومجدول قبل بدء المناسبة', en: 'Scheduled temperature-controlled setup' },
                ].map((line, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Check className="size-3.5 shrink-0 text-saffron" />
                    <span>{l(line)}</span>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        )}
      </section>
    </div>
  );
}
