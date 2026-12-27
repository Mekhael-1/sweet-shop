import { motion } from 'framer-motion';
import { Clock, Flame, ShieldCheck, Sparkles } from 'lucide-react';
import { IMG } from '@shared/assets';
import { useI18n } from '../lib/i18n';
import PatisserieImage from '../components/PatisserieImage';

export default function About() {
  const { l } = useI18n();
  const values = [
    {
      icon: ShieldCheck,
      t: { ar: 'مكونات واضحة وأصيلة', en: 'Pure, Honest Ingredients' },
      d: { ar: 'نكتب المكونات ومسببات الحساسية بوضوح على كل منتج.', en: 'Every creation lists transparent ingredients and clear allergen notes.' },
    },
    {
      icon: Flame,
      t: { ar: 'خَبز يومي كل فجر', en: 'Baked Fresh Every Dawn' },
      d: { ar: 'لا نخزّن الحلويات؛ كل صينية تُخبز طازجة في صباح يومها.', en: 'Zero frozen stock — each tray is shaped and baked fresh the same morning.' },
    },
    {
      icon: Clock,
      t: { ar: 'مواعيد تسليم دقيقة', en: 'Punctual Delivery Slots' },
      d: { ar: 'تختار الموعد المناسب لضيافتك ونلتزم بالوصول فيه.', en: 'Select your preferred delivery window and rely on crisp arrival.' },
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 md:px-8">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-saffron">
            <Sparkles className="size-3.5" />
            {l({ ar: 'حكايتنا', en: 'Our Heritage' })}
          </span>
          <h1 className="font-display text-4xl leading-tight text-cocoa md:text-6xl">
            {l({ ar: 'من نحن', en: 'Rooted in Alexandria' })}
          </h1>
          <p className="max-w-prose text-base leading-8 text-espresso">
            {l({
              ar: 'بدأنا من مطبخ عائلي صغير في الإسكندرية بوصفات الجدة. اليوم ما زلنا نعجن ونخبز كل صباح بالسمن البلدي والفستق الحلبي، لكن بحجم يكفي مدينة كاملة.',
              en: 'We began in a sunlit family kitchen in Alexandria with our grandmother’s handwritten notebooks. Decades later, we still laminate dough and roast pistachios at dawn — marrying Levantine warmth with French patisserie discipline.',
            })}
          </p>
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-ivory px-4 py-2 text-xs font-semibold text-cocoa">
            <Clock className="size-4 text-saffron" />
            <span>
              {l({
                ar: 'نفتح يومياً من ٩:٠٠ صباحاً حتى ١٠:٠٠ مساءً',
                en: 'Open daily · 9:00 a.m. to 10:00 p.m.',
              })}
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="overflow-hidden rounded-[2rem] border border-line bg-ivory/90 p-2 shadow-xl backdrop-blur-md"
        >
          <PatisserieImage
            src={IMG.about}
            alt="Halawa Kitchen"
            fallbackLabel="Halawa Atelier"
            className="aspect-[4/3] w-full rounded-[1.5rem]"
          />
        </motion.div>
      </div>

      <div className="mt-16 grid gap-6 md:grid-cols-3">
        {values.map((v, i) => {
          const Icon = v.icon;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 1, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some', margin: '120px' }}
              transition={{ delay: i * 0.03, duration: 0.22 }}
              className="relative overflow-hidden rounded-[2rem] border border-line bg-ivory/90 p-7 shadow-xs backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-saffron/60 hover:shadow-md"
            >
              <div className="mb-5 flex items-center justify-between">
                <div className="flex size-12 items-center justify-center rounded-2xl border border-line bg-parchment/80 text-saffron">
                  <Icon className="size-5" />
                </div>
                <span className="font-display text-sm font-semibold tabular-nums text-saffron/70">
                  0{i + 1}
                </span>
              </div>
              <h2 className="font-display text-2xl text-cocoa">{l(v.t)}</h2>
              <p className="mt-2 text-sm leading-relaxed text-espresso/85">{l(v.d)}</p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
