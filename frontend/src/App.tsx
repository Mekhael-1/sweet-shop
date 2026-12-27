import { lazy, Suspense, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUp,
  Check,
  Clock,
  Globe,
  MapPin,
  Menu,
  MessageCircle,
  Moon,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';
import { IMG } from '@shared/assets';
import { assetUrl } from './lib/assets';
import { useI18n } from './lib/i18n';
import { useCart } from './lib/cart';
import CartDrawer from './components/CartDrawer';
import IntroSplash from './components/IntroSplash';
import PatisserieImage from './components/PatisserieImage';

const Home = lazy(() => import('./pages/Home'));
const Shop = lazy(() => import('./pages/Shop'));
const ProductPage = lazy(() => import('./pages/ProductPage'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Track = lazy(() => import('./pages/Track'));
const Bundles = lazy(() => import('./pages/Bundles'));
const Catering = lazy(() => import('./pages/Catering'));
const Account = lazy(() => import('./pages/Account'));
const About = lazy(() => import('./pages/About'));
const Faq = lazy(() => import('./pages/Faq'));
const Admin = lazy(() => import('./pages/Admin'));

export default function App() {
  const { t, l, toggle, lang, catLabel } = useI18n();
  const { count, total, open: cartOpen, setOpen, lastAdded, dismissAdded, catalog, add } = useCart();
  const loc = useLocation();
  const nav = useNavigate();

  const [menu, setMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [navSearch, setNavSearch] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const [copiedPromo, setCopiedPromo] = useState(false);
  const [theme, setTheme] = useState<'caramel' | 'latte'>(() => {
    try { return localStorage.getItem('halawaPalette') === 'latte' ? 'latte' : 'caramel'; } catch { return 'caramel'; }
  });

  useEffect(() => {
    if (theme === 'latte') document.documentElement.setAttribute('data-theme', 'latte');
    else document.documentElement.removeAttribute('data-theme');
    try { localStorage.setItem('halawaPalette', theme); } catch {}
  }, [theme]);

  useEffect(() => {
    setMenu(false);
    setSearchOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [loc.pathname]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(s => !s);
      } else if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen]);

  const liveMatches = useMemo(() => {
    const q = navSearch.trim().toLowerCase();
    if (!q) return [];
    const all = Array.from(catalog.values());
    return all
      .filter(p => `${p.name.ar} ${p.name.en} ${p.flavor} ${p.category}`.toLowerCase().includes(q))
      .slice(0, 5);
  }, [navSearch, catalog]);

  const links: [string, string][] = [
    ['/shop', t('shop')],
    ['/bundles', t('bundles')],
    ['/catering', t('catering')],
    ['/about', t('about')],
    ['/track', t('track')],
  ];

  const handleNavSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = navSearch.trim();
    setSearchOpen(false);
    nav(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  const handleNewsletter = (e: FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail('');
  };

  const showMobileBagBar =
    count > 0 && !cartOpen && loc.pathname !== '/checkout' && loc.pathname !== '/admin';

  const copyPromo = () => {
    navigator.clipboard?.writeText('SWEET10').catch(() => {});
    setCopiedPromo(true);
    setTimeout(() => setCopiedPromo(false), 1800);
  };

  return (
    <div className="atelier-canvas relative flex min-h-dvh flex-col text-cocoa">
      {/* Warm Caramel Amber & Roasted Chestnut Patisserie Backdrop */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <img
          src={assetUrl(IMG.atelierCaramel)}
          alt=""
          className="size-full scale-105 object-cover"
        />
        <div className="atelier-veil absolute inset-0 transition-all duration-500" />
        <motion.div
          animate={{ x: [0, 28, 0], y: [0, -20, 0], scale: [1, 1.06, 1] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -end-28 -top-24 size-72 rounded-full bg-saffron/18 blur-3xl md:size-[34rem] md:blur-[110px]"
        />
        <motion.div
          animate={{ x: [0, -24, 0], y: [0, 24, 0], scale: [1, 1.08, 1] }}
          transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -start-32 bottom-8 size-64 rounded-full bg-berry/12 blur-3xl md:size-[30rem] md:blur-[120px]"
        />
      </div>

      <IntroSplash />
      {/* Subtle luxury editorial top bar */}
      <div className="relative z-10 border-b border-line/40 bg-ivory/25 px-4 py-1.5 text-center text-[11px] font-medium tracking-wide text-cocoa/95 backdrop-blur-sm">
        <span className="inline-flex flex-wrap items-center justify-center gap-2">
          <Sparkles className="size-3 text-saffron" />
          <span>
            {l({
              ar: 'تُخبز كل فجر في الإسكندرية · خصم ١٠٪ بكود',
              en: 'Baked fresh every dawn in Alexandria · 10% off with code',
            })}
          </span>
          <button
            type="button"
            onClick={copyPromo}
            className="inline-flex items-center gap-1 rounded-full border border-saffron/45 bg-saffron/15 px-2.5 py-0.5 text-[10px] font-bold text-saffron transition hover:bg-saffron hover:text-obsidian"
          >
            <span>SWEET10</span>
            {copiedPromo && <span>· ✓ {t('copied')}</span>}
          </button>
        </span>
      </div>

      {/* Sticky Floating Glassmorphic Header */}
      <header className="sticky top-0 z-30 px-2.5 pt-2 sm:px-3 sm:pt-2.5 md:px-6">
        <div className="glass-panel mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-full border border-line/90 bg-ivory/80 px-3 py-2 shadow-[0_12px_36px_-14px_rgba(9,6,8,0.45)] sm:gap-4 sm:px-4 sm:py-2.5 md:px-6">
          <Link to="/" className="group flex min-w-0 shrink-0 items-center gap-2 sm:gap-2.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-saffron/55 bg-parchment font-body text-base font-bold leading-none text-berry shadow-xs transition-transform group-hover:scale-105 sm:size-9 sm:text-lg">
              <span className={lang === 'ar' ? '-translate-y-0.5' : ''}>
                {lang === 'ar' ? 'ح' : 'H'}
              </span>
            </span>
            <div className="leading-none">
              <span className="block font-display text-xl font-bold tracking-tight text-cocoa sm:text-2xl">
                {lang === 'ar' ? 'حلاوة' : 'Halawa'}
              </span>
              <span className="hidden text-[9px] font-semibold uppercase tracking-[0.26em] text-saffron sm:block">
                Patisserie
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 rounded-full border border-line/70 bg-sugar/70 p-1 text-xs font-semibold md:flex">
            {links.map(([to, label]) => {
              const active = loc.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={`relative rounded-full px-4 py-1.5 transition-colors ${
                    active ? 'text-obsidian-ink' : 'text-espresso hover:text-cocoa'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-berry shadow-xs"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 text-sm font-medium sm:gap-2">
            {/* Search toggle */}
            <button
              type="button"
              onClick={() => setSearchOpen(s => !s)}
              aria-label={t('search')}
              title="Ctrl+K"
              className="flex size-8 items-center justify-center rounded-full border border-line bg-sugar/85 text-cocoa transition hover:border-saffron sm:size-9"
            >
              {searchOpen ? <X className="size-4" /> : <Search className="size-4" />}
            </button>

            {/* Theme Toggle (Warm Caramel Brown / Honey Latte Cream) */}
            <button
              type="button"
              onClick={() => setTheme(th => (th === 'caramel' ? 'latte' : 'caramel'))}
              aria-label={theme === 'caramel' ? 'Switch to light honey latte theme' : 'Switch to warm caramel bronze theme'}
              className="hidden size-9 items-center justify-center rounded-full border border-line bg-sugar/85 text-cocoa transition hover:border-saffron sm:flex"
            >
              {theme === 'caramel' ? <Sun className="size-4 text-saffron" /> : <Moon className="size-4 text-berry" />}
            </button>

            {/* RTL/LTR Language toggle */}
            <button
              type="button"
              onClick={toggle}
              aria-label="language"
              className="hidden h-9 items-center gap-1.5 rounded-full border border-line bg-sugar/85 px-3 text-xs font-semibold text-cocoa transition hover:border-saffron sm:inline-flex"
            >
              <Globe className="size-3.5 text-saffron" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>

            {/* Account */}
            <Link
              to="/account"
              aria-label={t('account')}
              className="hidden size-9 items-center justify-center rounded-full border border-line bg-sugar/85 text-cocoa transition hover:border-saffron md:flex"
            >
              <User className="size-4" />
            </Link>

            {/* Animated Cart Counter */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => setOpen(true)}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-berry px-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-saffron hover:text-obsidian sm:h-9 sm:gap-2 sm:px-3.5"
            >
              <ShoppingBag className="size-3.5" />
              <span className="hidden sm:inline">{t('cart')}</span>
              <motion.span
                key={count}
                initial={{ scale: 1.4 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                className="flex size-5 items-center justify-center rounded-full bg-obsidian/90 text-[11px] font-bold text-saffron tabular-nums"
              >
                {count}
              </motion.span>
            </motion.button>

            {/* Mobile Menu toggle */}
            <button
              type="button"
              onClick={() => setMenu(!menu)}
              aria-expanded={menu}
              aria-label="menu"
              className="flex size-8 items-center justify-center rounded-full border border-line bg-sugar/85 text-cocoa sm:size-9 md:hidden"
            >
              {menu ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar with Instant Live Results */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0, y: -6 }}
              animate={{ height: 'auto', opacity: 1, y: 0 }}
              exit={{ height: 0, opacity: 0, y: -6 }}
              className="glass-panel mx-auto mt-2 max-w-3xl overflow-hidden rounded-3xl border border-line bg-ivory/92 shadow-2xl"
            >
              <div className="px-4 py-3">
                <form onSubmit={handleNavSearch} className="flex items-center gap-2">
                  <Search className="size-4 text-espresso/60" />
                  <input
                    autoFocus
                    value={navSearch}
                    onChange={e => setNavSearch(e.target.value)}
                    placeholder={t('search')}
                    className="flex-1 bg-transparent text-sm text-cocoa placeholder:text-espresso/50 focus:outline-none"
                  />
                  <span className="hidden rounded-md border border-line px-1.5 py-0.5 text-[10px] font-semibold text-espresso/60 sm:inline">
                    ESC
                  </span>
                  <button
                    type="submit"
                    className="rounded-full bg-cocoa px-4 py-1.5 text-xs font-semibold text-sugar transition hover:bg-berry"
                  >
                    {t('shop')}
                  </button>
                </form>

                {liveMatches.length > 0 && (
                  <div className="mt-3 divide-y divide-line/60 border-t border-line/70 pt-2">
                    {liveMatches.map(p => (
                      <div key={p.id} className="flex items-center justify-between gap-3 py-2">
                        <Link
                          to={`/product/${p.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex min-w-0 flex-1 items-center gap-3 group"
                        >
                          <PatisserieImage
                            src={p.image}
                            alt={l(p.name)}
                            fallbackLabel={l(p.name)}
                            className="size-10 shrink-0 rounded-xl border border-line"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-display text-sm font-bold text-cocoa group-hover:text-berry">
                              {l(p.name)}
                            </p>
                            <p className="text-[11px] text-espresso/75">
                              {catLabel(p.category)} ·{' '}
                              <span className="font-bold text-berry tabular-nums">
                                {p.basePrice} {t('currency')}
                              </span>
                            </p>
                          </div>
                        </Link>
                        {p.stock > 0 && (
                          <button
                            type="button"
                            onClick={() => add(p, p.sizes[0]?.id ?? 's')}
                            aria-label={`${t('add')} ${l(p.name)}`}
                            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-parchment text-cocoa transition hover:bg-berry hover:text-white"
                          >
                            <Plus className="size-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Drawer Nav */}
        <AnimatePresence>
          {menu && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="glass-panel mx-auto mt-2 flex max-w-7xl flex-col gap-1 overflow-hidden rounded-3xl border border-line bg-ivory/95 px-4 py-3 shadow-xl md:hidden"
            >
              {/* Quick Theme + Language Controls for Small Screens */}
              <div className="mb-1 flex items-center justify-between gap-2 border-b border-line/70 pb-2.5 sm:hidden">
                <button
                  type="button"
                  onClick={() => setTheme(th => (th === 'caramel' ? 'latte' : 'caramel'))}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-sugar px-3 py-2 text-xs font-semibold text-cocoa"
                >
                  {theme === 'caramel' ? <Sun className="size-3.5 text-saffron" /> : <Moon className="size-3.5 text-berry" />}
                  <span>
                    {theme === 'caramel'
                      ? l({ ar: 'الوضع الفاتح', en: 'Light Theme' })
                      : l({ ar: 'الوضع الدافئ', en: 'Caramel Theme' })}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={toggle}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-sugar px-4 py-2 text-xs font-semibold text-cocoa"
                >
                  <Globe className="size-3.5 text-saffron" />
                  <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
                </button>
              </div>

              {[
                ...links,
                ['/account', t('account')],
                ['/faq', t('faq')],
              ].map(([to, label]) => (
                <Link
                  key={to}
                  to={to}
                  className="rounded-xl px-3 py-2 text-sm font-medium text-cocoa transition hover:bg-parchment"
                >
                  {label}
                </Link>
              ))}
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <AnimatePresence mode="wait">
        <motion.main
          key={loc.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="relative z-10 flex-1"
        >
          <Suspense
            fallback={
              <div className="mx-auto max-w-7xl px-4 py-16 md:px-8">
                <div className="h-64 animate-pulse rounded-3xl bg-parchment" />
              </div>
            }
          >
            <Routes location={loc}>
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/product/:slug" element={<ProductPage />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/track" element={<Track />} />
              <Route path="/bundles" element={<Bundles />} />
              <Route path="/catering" element={<Catering />} />
              <Route path="/account" element={<Account />} />
              <Route path="/about" element={<About />} />
              <Route path="/faq" element={<Faq />} />
              <Route path="/admin" element={<Admin />} />
              <Route
                path="*"
                element={
                  <div className="mx-auto max-w-xl px-4 py-20 text-center">
                    <div className="space-y-4 rounded-3xl border border-line bg-ivory p-10 shadow-xs">
                      <span className="font-display text-5xl font-bold text-saffron">404</span>
                      <h1 className="font-display text-3xl text-cocoa">{t('pageNotFoundTitle')}</h1>
                      <p className="text-xs leading-relaxed text-espresso/80">{t('pageNotFoundSub')}</p>
                      <div className="flex flex-wrap justify-center gap-3 pt-2">
                        <Link
                          to="/"
                          className="rounded-full bg-cocoa px-6 py-2.5 text-xs font-bold text-sugar transition hover:bg-berry"
                        >
                          {t('backHome')}
                        </Link>
                        <Link
                          to="/shop"
                          className="rounded-full border border-line bg-sugar px-6 py-2.5 text-xs font-bold text-cocoa transition hover:border-saffron"
                        >
                          {t('shop')}
                        </Link>
                      </div>
                    </div>
                  </div>
                }
              />
            </Routes>
          </Suspense>
        </motion.main>
      </AnimatePresence>

      {/* Floating Add-to-Cart Spring Feedback Toast */}
      <AnimatePresence>
        {lastAdded && (
          <motion.div
            key={lastAdded.ts}
            initial={{ opacity: 0, y: 24, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26 }}
            className={`fixed inset-x-4 z-40 flex items-center justify-between gap-3 rounded-2xl border border-line bg-ivory p-3 shadow-2xl sm:inset-x-auto sm:end-5 sm:max-w-sm ${
              showMobileBagBar ? 'bottom-20 md:bottom-5' : 'bottom-5'
            }`}
          >
            <PatisserieImage
              src={lastAdded.image}
              alt={l(lastAdded.name)}
              fallbackLabel={l(lastAdded.name)}
              className="size-12 shrink-0 rounded-xl"
            />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1 text-[11px] font-bold text-pistachio">
                <Check className="size-3.5 shrink-0" />
                {t('added')}
              </p>
              <p className="truncate font-display text-sm font-semibold text-cocoa">
                {l(lastAdded.name)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                dismissAdded();
                setOpen(true);
              }}
              className="shrink-0 rounded-full bg-cocoa px-3.5 py-1.5 text-xs font-semibold text-sugar transition hover:bg-berry"
            >
              {t('cart')}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scroll to Top Floating Pill */}
      <AnimatePresence>
        {showTop && !cartOpen && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label={t('backToTop')}
            className={`fixed start-5 z-30 flex size-10 items-center justify-center rounded-full border border-line bg-ivory/95 text-cocoa shadow-lg backdrop-blur-sm transition hover:border-saffron hover:bg-cocoa hover:text-sugar ${
              showMobileBagBar ? 'bottom-20 md:bottom-5' : 'bottom-5'
            }`}
          >
            <ArrowUp className="size-4" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Mobile Sticky Bag Summary Bar */}
      <AnimatePresence>
        {showMobileBagBar && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="fixed inset-x-4 bottom-3 z-30 md:hidden"
          >
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex w-full items-center justify-between rounded-full bg-cocoa px-5 py-3 text-xs font-bold text-sugar shadow-2xl"
            >
              <span className="inline-flex items-center gap-2">
                <ShoppingBag className="size-4 text-saffron" />
                <span>
                  {t('cart')} ({count})
                </span>
              </span>
              <span className="tabular-nums text-saffron">
                {total} {t('currency')}
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Luxury Editorial Footer */}
      <footer className={`relative z-10 mt-20 border-t border-line bg-obsidian text-obsidian-ink ${showMobileBagBar ? 'pb-16 md:pb-0' : ''}`}>
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-[1.4fr_1fr_1fr_1.2fr] md:px-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="flex size-10 items-center justify-center rounded-full border border-saffron/50 bg-obsidian-ink/10 font-body text-lg font-bold leading-none text-saffron">
                <span className={lang === 'ar' ? '-translate-y-0.5' : ''}>
                  {lang === 'ar' ? 'ح' : 'H'}
                </span>
              </span>
              <div>
                <span className="block font-display text-2xl font-bold">
                  {lang === 'ar' ? 'حلاوة' : 'Halawa'}
                </span>
                <span className="block text-[10px] uppercase tracking-[0.24em] text-saffron">
                  Alexandria Patisserie
                </span>
              </div>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-obsidian-ink/75">
              {l({
                ar: 'حلويات شرقية وغربية تُخبز كل فجر بالسمن البلدي والفستق الحلبي في قلب الإسكندرية.',
                en: 'Artisanal Oriental & French patisserie baked at dawn with cultured butter and Aleppo pistachios in the heart of Alexandria.',
              })}
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="#instagram"
                onClick={e => e.preventDefault()}
                aria-label="Instagram"
                className="flex size-9 items-center justify-center rounded-full border border-obsidian-ink/20 text-obsidian-ink/80 transition hover:border-saffron hover:text-saffron"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="#whatsapp"
                onClick={e => e.preventDefault()}
                aria-label="WhatsApp"
                className="flex size-9 items-center justify-center rounded-full border border-obsidian-ink/20 text-obsidian-ink/80 transition hover:border-saffron hover:text-saffron"
              >
                <MessageCircle className="size-4" />
              </a>
            </div>
          </div>

          <div className="space-y-3 text-sm">
            <h3 className="font-display text-lg text-saffron">
              {l({ ar: 'الأقسام', en: 'Boutique' })}
            </h3>
            <ul className="space-y-2 text-obsidian-ink/80">
              <li><Link to="/shop" className="hover:text-obsidian-ink">{t('shop')}</Link></li>
              <li><Link to="/bundles" className="hover:text-obsidian-ink">{t('bundles')}</Link></li>
              <li><Link to="/catering" className="hover:text-obsidian-ink">{t('catering')}</Link></li>
              <li><Link to="/about" className="hover:text-obsidian-ink">{t('about')}</Link></li>
            </ul>
          </div>

          <div className="space-y-3 text-sm">
            <h3 className="font-display text-lg text-saffron">
              {l({ ar: 'خدمة العملاء', en: 'Client Care' })}
            </h3>
            <ul className="space-y-2 text-obsidian-ink/80">
              <li><Link to="/track" className="hover:text-obsidian-ink">{t('track')}</Link></li>
              <li><Link to="/account" className="hover:text-obsidian-ink">{t('account')}</Link></li>
              <li><Link to="/faq" className="hover:text-obsidian-ink">{t('faq')}</Link></li>
              <li><Link to="/admin" className="text-obsidian-ink/55 hover:text-obsidian-ink">{t('admin')}</Link></li>
            </ul>
            <div className="space-y-1.5 pt-2 text-xs text-obsidian-ink/70">
              <p className="flex items-center gap-1.5">
                <Clock className="size-3.5 text-saffron" />
                {l({ ar: 'يومياً · ٩:٠٠ ص – ١٠:٠٠ م', en: 'Daily · 9:00 AM – 10:00 PM' })}
              </p>
              <p className="flex items-center gap-1.5">
                <MapPin className="size-3.5 text-saffron" />
                {l({ ar: 'كفر عبده، الإسكندرية', en: 'Kafr Abdo, Alexandria' })}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-lg text-saffron">
              {l({ ar: 'نشرة المخبز', en: 'Patisserie Journal' })}
            </h3>
            <p className="text-xs leading-relaxed text-obsidian-ink/75">
              {l({
                ar: 'اشترك لتصلك الإصدارات الموسمية وعروض الأعياد قبل نفادها.',
                en: 'Receive seasonal tasting notes, Eid pre-orders, and limited atelier drops.',
              })}
            </p>
            {subscribed ? (
              <p className="rounded-2xl border border-pistachio/40 bg-pistachio/15 px-4 py-3 text-xs font-semibold text-pistachio">
                ✓ {l({ ar: 'تم الاشتراك بنجاح، أهلاً بك في عائلة حلاوة.', en: 'Welcome to the Halawa Atelier list.' })}
              </p>
            ) : (
              <form onSubmit={handleNewsletter} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={e => setNewsletterEmail(e.target.value)}
                  placeholder={l({ ar: 'بريدك الإلكتروني', en: 'Email address' })}
                  className="min-w-0 flex-1 rounded-full border border-obsidian-ink/20 bg-obsidian-ink/10 px-4 py-2 text-xs text-obsidian-ink placeholder:text-obsidian-ink/50 focus:border-saffron focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-saffron px-4 py-2 text-xs font-bold text-obsidian transition hover:bg-obsidian-ink"
                >
                  {l({ ar: 'اشترك', en: 'Join' })}
                </button>
              </form>
            )}
          </div>
        </div>
        <div className="border-t border-obsidian-ink/10 px-4 py-4 text-center text-xs text-obsidian-ink/55">
          © {new Date().getFullYear()} {lang === 'ar' ? 'حلاوة للحلويات الفاخرة' : 'Halawa Patisserie'} — {l({ ar: 'جميع الحقوق محفوظة', en: 'All rights reserved' })}
        </div>
      </footer>

      <CartDrawer />
    </div>
  );
}
