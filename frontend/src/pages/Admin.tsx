import { useEffect, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Banknote,
  ChefHat,
  KeyRound,
  LogOut,
  Package,
  ShoppingBag,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import type { CateringRequest, Order, Product } from '@shared/types';
import { api } from '../lib/api';
import { adminApi, adminToken } from '../lib/adminApi';
import { useI18n } from '../lib/i18n';
import ProductsPanel from '../components/admin/ProductsPanel';
import OrdersPanel from '../components/admin/OrdersPanel';
import CateringPanel from '../components/admin/CateringPanel';

type Tab = 'orders' | 'products' | 'catering';

export default function Admin() {
  const { l, t } = useI18n();
  const [authed, setAuthed] = useState(!!adminToken.get());
  const [token, setToken] = useState('');
  const [err, setErr] = useState('');
  const [tab, setTab] = useState<Tab>('orders');
  const [kpis, setKpis] = useState({ revenue: 0, orders: 0, products: 0, lowStock: 0, catering: 0 });

  const logout = () => {
    adminToken.clear();
    setAuthed(false);
  };

  const onError = (e: unknown) => {
    if ((e as Error).message === 'Unauthorized') logout();
  };

  const loadKpis = async () => {
    try {
      const [ords, prods, cats] = await Promise.all([
        adminApi<Order[]>('/api/admin/orders'),
        api<Product[]>('/api/products'),
        adminApi<CateringRequest[]>('/api/admin/catering'),
      ]);
      const revenue = ords
        .filter(o => o.status !== 'cancelled')
        .reduce((acc, o) => acc + o.total, 0);
      const lowStock = prods.filter(p => p.stock <= 5).length;
      setKpis({
        revenue,
        orders: ords.length,
        products: prods.length,
        lowStock,
        catering: cats.length,
      });
    } catch (e) {
      onError(e);
    }
  };

  useEffect(() => {
    if (authed) loadKpis();
  }, [authed, tab]);

  const login = async (e: FormEvent) => {
    e.preventDefault();
    setErr('');
    adminToken.set(token);
    try {
      await adminApi('/api/admin/orders');
      setAuthed(true);
    } catch {
      adminToken.clear();
      setErr(l({ ar: 'الرمز غير صحيح', en: 'Invalid token' }));
    }
  };

  if (!authed) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <motion.form
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={login}
          className="space-y-4 rounded-3xl border border-line bg-ivory p-8 shadow-sm"
        >
          <div className="flex size-12 items-center justify-center rounded-2xl bg-parchment text-saffron">
            <KeyRound className="size-6" />
          </div>
          <div>
            <h1 className="font-display text-3xl text-cocoa">
              {l({ ar: 'دخول إدارة المخبز', en: 'Atelier Admin Sign-In' })}
            </h1>
            <p className="mt-1 text-xs text-espresso/80">
              {l({
                ar: 'أدخل رمز الإدارة لإدارة الطلبات والمنتجات.',
                en: 'Enter your ADMIN_TOKEN to manage orders, catalog, and catering.',
              })}
            </p>
          </div>
          <input
            type="password"
            required
            value={token}
            onChange={e => setToken(e.target.value)}
            placeholder="ADMIN_TOKEN"
            className="w-full rounded-2xl border border-line bg-sugar px-4 py-3 text-sm text-cocoa focus:border-saffron focus:outline-none"
          />
          {err && (
            <p role="alert" className="rounded-xl bg-berry/10 px-3 py-2 text-xs font-semibold text-berry">
              {err}
            </p>
          )}
          <button className="w-full rounded-full bg-cocoa py-3 text-sm font-bold text-sugar transition hover:bg-berry">
            {l({ ar: 'دخول', en: 'Sign in' })}
          </button>
        </motion.form>
      </div>
    );
  }

  const tabs: { id: Tab; label: string; icon: typeof ShoppingBag; count: number }[] = [
    { id: 'orders', label: l({ ar: 'الطلبات', en: 'Orders' }), icon: ShoppingBag, count: kpis.orders },
    { id: 'products', label: l({ ar: 'المنتجات', en: 'Products' }), icon: Package, count: kpis.products },
    { id: 'catering', label: l({ ar: 'طلبات الضيافة', en: 'Catering' }), icon: UtensilsCrossed, count: kpis.catering },
  ];

  const kpiCards = [
    {
      label: l({ ar: 'إجمالي المبيعات', en: 'Revenue' }),
      value: `${kpis.revenue} ${t('currency')}`,
      icon: Banknote,
      tone: 'text-pistachio bg-pistachio/15',
    },
    {
      label: l({ ar: 'الطلبات', en: 'Orders' }),
      value: kpis.orders,
      icon: ShoppingBag,
      tone: 'text-berry bg-berry/12',
    },
    {
      label: l({ ar: 'أصناف القائمة', en: 'Menu Items' }),
      value: kpis.products,
      icon: ChefHat,
      tone: 'text-saffron bg-saffron/15',
    },
    {
      label: l({ ar: 'مخزون منخفض', en: 'Low Stock' }),
      value: kpis.lowStock,
      icon: AlertTriangle,
      tone: 'text-caramel bg-parchment',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-saffron">
            <Sparkles className="size-3.5" />
            Halawa Atelier
          </span>
          <h1 className="font-display text-3xl text-cocoa md:text-4xl">{t('admin')}</h1>
        </div>

        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 rounded-full border border-line bg-ivory px-4 py-2 text-xs font-semibold text-espresso transition hover:border-berry hover:text-berry"
        >
          <LogOut className="size-3.5" />
          <span>{l({ ar: 'خروج', en: 'Sign out' })}</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpiCards.map((k, idx) => {
          const Icon = k.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="flex items-center justify-between rounded-2xl border border-line bg-ivory p-4 shadow-xs"
            >
              <div>
                <p className="text-xs font-medium text-espresso/75">{k.label}</p>
                <p className="mt-1 font-display text-2xl font-bold text-cocoa tabular-nums">
                  {k.value}
                </p>
              </div>
              <span className={`flex size-10 items-center justify-center rounded-xl ${k.tone}`}>
                <Icon className="size-5" />
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* Sidebar + Content */}
      <div className="grid items-start gap-6 lg:grid-cols-[220px_1fr]">
        <aside
          role="tablist"
          className="flex gap-2 overflow-x-auto rounded-2xl border border-line bg-ivory p-2 lg:flex-col"
        >
          {tabs.map(({ id, label, icon: Icon, count }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                role="tab"
                aria-selected={active}
                onClick={() => setTab(id)}
                className={`relative flex shrink-0 items-center justify-between gap-2.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                  active ? 'text-sugar' : 'text-espresso hover:bg-parchment/70'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-tab"
                    className="absolute inset-0 rounded-xl bg-cocoa"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-2.5">
                  <Icon className="size-4" />
                  <span>{label}</span>
                </span>
                <span
                  className={`relative z-10 rounded-full px-2 py-0.5 text-[10px] tabular-nums ${
                    active ? 'bg-saffron text-obsidian' : 'bg-parchment text-espresso/80'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </aside>

        <section className="min-w-0">
          {tab === 'orders' && <OrdersPanel onError={onError} onMutate={loadKpis} />}
          {tab === 'products' && <ProductsPanel onError={onError} onMutate={loadKpis} />}
          {tab === 'catering' && <CateringPanel onError={onError} onMutate={loadKpis} />}
        </section>
      </div>
    </div>
  );
}
