import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { IMG } from '@shared/assets';
import { assetUrl } from '../lib/assets';
import { useI18n } from '../lib/i18n';

export default function IntroSplash() {
  const { lang, l } = useI18n();
  const prefersReduced = useReducedMotion();
  const [phase, setPhase] = useState<'active' | 'parting' | 'done'>(() =>
    prefersReduced ? 'done' : 'active'
  );

  useEffect(() => {
    if (prefersReduced) {
      setPhase('done');
      return;
    }
    const t1 = setTimeout(() => setPhase('parting'), 1150);
    const t2 = setTimeout(() => setPhase('done'), 1880);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [prefersReduced]);

  useEffect(() => {
    if (phase === 'active') {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== 'active') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        setPhase('parting');
        setTimeout(() => setPhase('done'), 750);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase]);

  if (phase === 'done') return null;

  const isParting = phase === 'parting';

  const dismiss = () => {
    if (phase === 'active') {
      setPhase('parting');
      setTimeout(() => setPhase('done'), 750);
    }
  };

  return (
    <AnimatePresence>
      <div
        role="presentation"
        onClick={dismiss}
        dir="ltr"
        className={`fixed inset-0 z-[100] overflow-hidden ${
          isParting ? 'pointer-events-none' : 'cursor-pointer'
        }`}
      >
        {/* Left Velvet Curtain Panel */}
        <motion.div
          initial={{ x: '0%' }}
          animate={{ x: isParting ? '-100%' : '0%' }}
          transition={{ duration: 0.8, ease: [0.77, 0, 0.175, 1] }}
          className="absolute inset-y-0 left-0 w-1/2 overflow-hidden border-r border-saffron/30 bg-[#0B0609]"
        >
          <img
            src={assetUrl(IMG.hero)}
            alt=""
            className="h-full w-[200%] max-w-none object-cover opacity-20 blur-[2px]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 100% 50%, rgba(232,175,84,0.16), transparent 60%), linear-gradient(135deg, rgba(11,6,9,0.92), rgba(24,13,18,0.88))',
            }}
          />
          {/* Classic corner frame ornament (left) */}
          <div className="pointer-events-none absolute inset-y-6 left-6 right-0 rounded-l-3xl border border-r-0 border-saffron/25" />
        </motion.div>

        {/* Right Velvet Curtain Panel */}
        <motion.div
          initial={{ x: '0%' }}
          animate={{ x: isParting ? '100%' : '0%' }}
          transition={{ duration: 0.8, ease: [0.77, 0, 0.175, 1] }}
          className="absolute inset-y-0 right-0 w-1/2 overflow-hidden border-l border-saffron/30 bg-[#0B0609]"
        >
          <img
            src={assetUrl(IMG.hero)}
            alt=""
            className="h-full w-[200%] max-w-none -translate-x-1/2 object-cover opacity-20 blur-[2px]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 0% 50%, rgba(232,175,84,0.16), transparent 60%), linear-gradient(225deg, rgba(11,6,9,0.92), rgba(24,13,18,0.88))',
            }}
          />
          {/* Classic corner frame ornament (right) */}
          <div className="pointer-events-none absolute inset-y-6 left-0 right-6 rounded-r-3xl border border-l-0 border-saffron/25" />
        </motion.div>

        {/* Center Classic Patisserie Crest & Typography */}
        <motion.div
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          initial={{ opacity: 1, scale: 1 }}
          animate={{
            opacity: isParting ? 0 : 1,
            scale: isParting ? 1.06 : 1,
          }}
          transition={{ duration: 0.42, ease: 'easeOut' }}
          className="relative z-10 flex size-full flex-col items-center justify-center px-6 text-center text-[#FAF4EC]"
        >
          {/* Ornamental SVG Crest */}
          <div className="relative mb-5 flex size-24 items-center justify-center sm:mb-6 sm:size-28">
            <svg viewBox="0 0 120 120" className="absolute inset-0 size-full -rotate-90">
              <motion.circle
                cx="60"
                cy="60"
                r="54"
                fill="none"
                stroke="#E8AF54"
                strokeWidth="1.2"
                strokeOpacity="0.45"
                strokeDasharray={340}
                initial={{ strokeDashoffset: 340 }}
                animate={{ strokeDashoffset: 0 }}
                transition={{ duration: 0.85, ease: 'easeInOut' }}
              />
              <motion.circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#E8AF54"
                strokeWidth="0.9"
                strokeDasharray="3 5"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.7 }}
                transition={{ delay: 0.25, duration: 0.6 }}
              />
            </svg>
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="font-body text-4xl font-bold leading-none text-[#E8AF54]"
            >
              <span className={lang === 'ar' ? 'inline-block -translate-y-1' : ''}>
                {lang === 'ar' ? 'ح' : 'H'}
              </span>
            </motion.span>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.5 }}
            className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#E8AF54]"
          >
            {l({ ar: 'الإسكندرية · منذ ١٩٩٨', en: 'Alexandria · Est. 1998' })}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.55 }}
            className="mt-2 font-display text-3xl font-bold tracking-wide text-[#FAF4EC] sm:text-5xl md:text-6xl"
          >
            {lang === 'ar' ? 'حلاوة للحلويات الفاخرة' : 'Halawa Patisserie'}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.8 }}
            transition={{ delay: 0.55, duration: 0.5 }}
            className="mt-3 max-w-md text-xs tracking-wide text-[#CFC1C6]"
          >
            {l({
              ar: 'أصالة الحلويات الشرقية وبراعة الباتيسيري الفرنسي',
              en: 'Artisanal Levantine heritage & French patisserie craft',
            })}
          </motion.p>

          {/* Golden Loading Hairline */}
          <div className="mt-8 h-0.5 w-44 overflow-hidden rounded-full bg-[#FAF4EC]/15">
            <motion.div
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: 1.45, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full bg-gradient-to-r from-[#C88A36] via-[#F2C172] to-[#D14D65]"
            />
          </div>

          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            transition={{ delay: 0.7 }}
            className="mt-5 text-[10px] font-medium uppercase tracking-[0.25em] text-[#FAF4EC]/60"
          >
            {l({ ar: 'اضغط للدخول', en: 'Tap anywhere to enter' })}
          </motion.span>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
