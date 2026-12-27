import { useEffect, useState } from 'react';
import { BadgeCheck, Quote, Star } from 'lucide-react';
import type { Testimonial } from '@shared/types';
import { api } from '../../lib/api';
import { useI18n } from '../../lib/i18n';
import { assetUrl } from '../../lib/assets';
import Marquee from '../Marquee';

export default function Testimonials() {
  const { l, lang } = useI18n();
  const [items, setItems] = useState<Testimonial[]>([]);

  useEffect(() => {
    api<Testimonial[]>('/api/testimonials').then(setItems).catch(() => {});
  }, []);

  if (!items.length) return null;

  return (
    <section className="py-16">
      <div className="mx-auto mb-8 max-w-7xl px-4 md:px-8">
        <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-saffron">
          {l({ ar: 'آراء الذواقة', en: 'Client Notes' })}
        </span>
        <h2 className="mt-1 font-display text-3xl text-cocoa md:text-4xl">
          {l({ ar: 'ماذا قال عملاؤنا', en: 'Words from our tables' })}
        </h2>
      </div>

      <Marquee durationSec={48} reverse={lang === 'ar'} gapPx={20} copiesPerHalf={2}>
        {items.map(x => (
          <figure
            key={x.id}
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            className="flex w-[280px] shrink-0 flex-col justify-between rounded-[2rem] border border-line bg-ivory/90 p-5 shadow-sm backdrop-blur-md transition-all duration-300 hover:border-saffron/55 hover:shadow-lg sm:w-[360px] sm:p-6"
          >
            <div>
              <div className="flex items-center justify-between">
                <div aria-label={`${x.rating}/5`} className="flex gap-0.5 rounded-full bg-parchment px-2.5 py-1 text-saffron">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`size-3.5 ${i < x.rating ? 'fill-saffron text-saffron' : 'text-line'}`}
                    />
                  ))}
                </div>
                <Quote className="size-5 text-saffron/40" />
              </div>
              <blockquote className="my-4 border-s-2 border-saffron/45 ps-3.5 text-sm leading-relaxed text-espresso">
                “{l(x.text)}”
              </blockquote>
            </div>

            <figcaption className="flex items-center justify-between gap-3 border-t border-line/70 pt-4">
              <div className="flex items-center gap-3">
                <img
                  src={assetUrl(x.avatar)}
                  alt={x.name}
                  className="size-10 rounded-full border border-saffron/45 object-cover"
                />
                <div>
                  <p className="text-sm font-bold text-cocoa">{x.name}</p>
                  <p className="text-xs text-espresso/70">{l(x.city)}</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-pistachio/15 px-2.5 py-0.5 text-[10px] font-bold text-pistachio">
                <BadgeCheck className="size-3" />
                {l({ ar: 'طلب موثق', en: 'Verified' })}
              </span>
            </figcaption>
          </figure>
        ))}
      </Marquee>
    </section>
  );
}
