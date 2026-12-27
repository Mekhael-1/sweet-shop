import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import type { Occasion } from '@shared/types';
import { api } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import PatisserieImage from '../PatisserieImage';

export default function Occasions() {
  const { l, lang } = useI18n();
  const [items, setItems] = useState<Occasion[]>([]);
  const ArrowIcon = lang === 'ar' ? ArrowUpLeft : ArrowUpRight;

  useEffect(() => {
    api<Occasion[]>('/api/occasions').then(setItems).catch(() => {});
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-saffron">
            {l({ ar: 'مواسم واحتفالات', en: 'Curated Moments' })}
          </span>
          <h2 className="mt-1 font-display text-3xl text-cocoa md:text-4xl">
            {l({ ar: 'لكل مناسبة حلوتها', en: 'A sweet for every occasion' })}
          </h2>
        </div>
        <Link
          to="/catering"
          className="text-xs font-semibold text-saffron underline underline-offset-4 hover:text-berry"
        >
          {l({ ar: 'تخطيط مناسبة خاصة؟', en: 'Planning a bespoke event?' })}
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {items.map((o, idx) => (
          <motion.div
            key={o.id}
            initial={{ opacity: 0.92, y: 14, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 'some', margin: '120px' }}
            transition={{ duration: 0.32, delay: Math.min(idx * 0.04, 0.16), ease: [0.22, 1, 0.36, 1] }}
          >
            <Link
              to={`/shop?occasion=${o.id}`}
              className="group relative block overflow-hidden rounded-t-[7rem] rounded-b-[1.75rem] border border-line/90 bg-ivory p-1.5 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-saffron/70 hover:shadow-xl"
            >
              <div className="relative overflow-hidden rounded-t-[6.5rem] rounded-b-[1.4rem]">
                <PatisserieImage
                  src={o.image}
                  alt={l(o.name)}
                  fallbackLabel={l(o.name)}
                  loading="lazy"
                  className="aspect-[3/4] w-full transition-transform duration-700 group-hover:scale-108"
                />
                <span className="absolute end-3 top-5 flex size-8 items-center justify-center rounded-full border border-obsidian-ink/25 bg-obsidian/70 text-obsidian-ink backdrop-blur-md transition-colors group-hover:border-saffron group-hover:bg-saffron group-hover:text-obsidian">
                  <ArrowIcon className="size-3.5" />
                </span>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-obsidian/95 via-obsidian/55 to-transparent p-4 pt-14 text-obsidian-ink">
                  <p className="font-display text-xl leading-tight">{l(o.name)}</p>
                  <p className="mt-0.5 text-[11px] text-obsidian-ink/80">{l(o.blurb)}</p>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
