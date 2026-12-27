import { motion } from 'framer-motion';
import { IMG } from '@shared/assets';
import { useI18n } from '../../lib/i18n';
import PatisserieImage from '../PatisserieImage';

const steps = [
  {
    ar: ['نختار المكونات', 'سمن بلدي ودقيق ومكسرات حلبيّة نشتريها طازجة كل أسبوع.'],
    en: ['Finest Sourcing', 'Cultured ghee, French butter, and Aleppo pistachios sourced weekly.'],
  },
  {
    ar: ['نعجن ونشكّل يدوياً', 'كل عجينة تُفرد وتُشكّل باليد في مطبخنا قبل الفجر.'],
    en: ['Hand-Shaped Craft', 'Every filo layer and dough is hand-shaped in our atelier before dawn.'],
  },
  {
    ar: ['نخبز في موعدنا', 'تدخل الأفران عند الخامسة صباحاً لتخرج ذهبية ومقرمشة.'],
    en: ['Dawn Baking', 'Ovens light at 5:00 a.m. so every tray emerges crisp and fragrant.'],
  },
  {
    ar: ['نغلّف ونوصّل', 'تغليف فاخر محكم ثم توصيل في الموعد الذي اخترته بدقة.'],
    en: ['Sealed & Delivered', 'Presented in signature keepsake boxes and delivered in your chosen slot.'],
  },
] as const;

export default function Process() {
  const { l, lang } = useI18n();

  return (
    <section className="border-y border-line bg-ivory/60 py-16 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl">
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-saffron">
              {l({ ar: 'حِرفة المخبز', en: 'Atelier Ritual' })}
            </span>
            <h2 className="mt-1 font-display text-3xl text-cocoa md:text-4xl">
              {l({ ar: 'من الفرن إلى بابك', en: 'From our oven to your table' })}
            </h2>
          </div>
          <span className="rounded-full border border-line bg-sugar px-4 py-1.5 text-xs font-semibold text-espresso tabular-nums">
            05:00 AM — {l({ ar: 'روتين الفجر اليومي', en: 'Daily Dawn Craft' })}
          </span>
        </div>

        <ol className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {/* Desktop timeline connector */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-12 top-10 hidden h-px bg-gradient-to-r from-saffron/15 via-saffron/60 to-saffron/15 lg:block"
          />

          {steps.map((s, i) => {
            const [title, text] = s[lang];
            return (
              <motion.li
                key={i}
                initial={{ opacity: 0.92, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some', margin: '120px' }}
                transition={{ delay: i * 0.05, duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="group relative flex flex-col rounded-[2rem] border border-line bg-sugar/80 p-3 shadow-xs backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-saffron/60 hover:shadow-lg"
              >
                <div className="relative mb-4 overflow-hidden rounded-[1.5rem] border border-line/70">
                  <PatisserieImage
                    src={IMG.process(i + 1)}
                    alt={title}
                    fallbackLabel={title}
                    loading="lazy"
                    className="aspect-[5/4] w-full transition-transform duration-700 group-hover:scale-106"
                  />
                  <span className="absolute start-3 top-3 flex size-9 items-center justify-center rounded-full border border-saffron/45 bg-obsidian/85 text-xs font-bold text-saffron shadow-md backdrop-blur-md tabular-nums">
                    0{i + 1}
                  </span>
                </div>
                <div className="px-2 pb-2">
                  <h3 className="font-display text-xl text-cocoa">{title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-espresso/85">{text}</p>
                </div>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
