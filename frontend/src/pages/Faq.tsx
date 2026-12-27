import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import type { FaqItem } from '@shared/types';
import { api } from '../lib/api';
import { useI18n } from '../lib/i18n';

export default function Faq() {
  const { l, t } = useI18n();
  const [items, setItems] = useState<FaqItem[]>([]);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    api<FaqItem[]>('/api/faq').then(setItems).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:px-8">
      <div className="mb-8 space-y-2 text-center">
        <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-saffron">
          {l({ ar: 'إجابات سريعة', en: 'Atelier Guide' })}
        </span>
        <h1 className="font-display text-4xl text-cocoa">{t('faq')}</h1>
      </div>

      <ul className="space-y-3">
        {items.map((x, idx) => {
          const isOpen = open === x.id;
          return (
            <li
              key={x.id}
              className={`overflow-hidden rounded-[1.5rem] border bg-ivory/90 shadow-xs backdrop-blur-md transition duration-300 ${
                isOpen ? 'border-saffron/70 shadow-md' : 'border-line hover:border-saffron/45'
              }`}
            >
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : x.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 px-6 py-4 text-start font-display text-xl text-cocoa"
              >
                <span className="flex items-center gap-3.5">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-line bg-parchment/80 font-sans text-xs font-semibold tabular-nums text-saffron">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{l(x.q)}</span>
                </span>
                <motion.span
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex size-8 shrink-0 items-center justify-center rounded-full transition ${
                    isOpen ? 'bg-saffron text-obsidian' : 'bg-parchment text-cocoa'
                  }`}
                >
                  <Plus className="size-4" />
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <p className="border-t border-line/60 px-6 py-4 text-sm leading-relaxed text-espresso">
                      {l(x.a)}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
