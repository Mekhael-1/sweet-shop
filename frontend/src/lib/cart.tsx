import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from './api';
import { readJSON, writeJSON } from './storage';
import type { CartLine, L10n, Product } from '@shared/types';

export interface AddedFeedback {
  id: string;
  name: L10n;
  image: string;
  ts: number;
}

interface CartCtx {
  lines: CartLine[];
  open: boolean;
  setOpen: (o: boolean) => void;
  add: (p: Product, sizeId: string, openDrawer?: boolean, qty?: number) => void;
  addMany: (items: { product: Product; sizeId: string; qty?: number }[], openDrawer?: boolean) => void;
  setQty: (id: string, size: string, q: number) => void;
  clear: () => void;
  price: (l: CartLine) => number;
  total: number;
  count: number;
  catalog: Map<string, Product>;
  note: string;
  setNote: (n: string) => void;
  coupon: string;
  setCoupon: (c: string) => void;
  discountPct: number;
  setDiscountPct: (pct: number) => void;
  lastAdded: AddedFeedback | null;
  dismissAdded: () => void;
}

const isLines = (v: unknown): v is CartLine[] =>
  Array.isArray(v) &&
  v.every(l => typeof l?.productId === 'string' && typeof l?.sizeId === 'string' && Number.isInteger(l?.qty) && l.qty > 0);

const Ctx = createContext<CartCtx>(null!);
export const useCart = () => useContext(Ctx);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(() => readJSON<CartLine[]>('cart', [], isLines));
  const [open, setOpen] = useState(false);
  const [note, setNoteState] = useState<string>(() => {
    try { return localStorage.getItem('cartNote') ?? ''; } catch { return ''; }
  });
  const [coupon, setCouponState] = useState<string>(() => {
    try { return localStorage.getItem('cartCoupon') ?? ''; } catch { return ''; }
  });
  const [discountPct, setDiscountPct] = useState<number>(0);
  const [lastAdded, setLastAdded] = useState<AddedFeedback | null>(null);
  const [catalog] = useState(() => new Map<string, Product>());

  useEffect(() => {
    api<Product[]>('/api/products')
      .then(ps => {
        ps.forEach(p => catalog.set(p.id, p));
        setLines(x => [...x]);
      })
      .catch(() => {});
  }, [catalog]);

  useEffect(() => {
    if (!coupon.trim()) return;
    api<{ percent: number }>('/api/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code: coupon.trim() }),
    })
      .then(r => setDiscountPct(r.percent))
      .catch(() => {
        setDiscountPct(0);
        setCouponState('');
        try { localStorage.removeItem('cartCoupon'); } catch {}
      });
  }, []);

  useEffect(() => {
    if (!lastAdded) return;
    const id = setTimeout(() => setLastAdded(null), 2600);
    return () => clearTimeout(id);
  }, [lastAdded]);

  const updateLines = useCallback((updater: (prev: CartLine[]) => CartLine[]) => {
    setLines(prev => {
      const next = updater(prev);
      writeJSON('cart', next);
      return next;
    });
  }, []);

  const setNote = useCallback((n: string) => {
    setNoteState(n);
    try { localStorage.setItem('cartNote', n); } catch {}
  }, []);

  const setCoupon = useCallback((c: string) => {
    setCouponState(c);
    try { localStorage.setItem('cartCoupon', c); } catch {}
  }, []);

  const price = useCallback(
    (l: CartLine) => {
      const p = catalog.get(l.productId);
      return p ? (p.basePrice + (p.sizes.find(s => s.id === l.sizeId)?.priceDelta ?? 0)) * l.qty : 0;
    },
    [catalog]
  );

  const addMany = useCallback(
    (items: { product: Product; sizeId: string; qty?: number }[], openDrawer = false) => {
      if (!items.length) return;
      items.forEach(it => catalog.set(it.product.id, it.product));
      updateLines(prev => {
        let next = [...prev];
        for (const { product: p, sizeId, qty = 1 } of items) {
          const maxStock = Math.max(p.stock, 1);
          const idx = next.findIndex(l => l.productId === p.id && l.sizeId === sizeId);
          if (idx >= 0) {
            next[idx] = { ...next[idx], qty: Math.min(next[idx].qty + qty, maxStock) };
          } else {
            next.push({ productId: p.id, sizeId, qty: Math.min(qty, maxStock) });
          }
        }
        return next;
      });
      const last = items[items.length - 1].product;
      setLastAdded({ id: last.id, name: last.name, image: last.image, ts: Date.now() });
      if (openDrawer) setOpen(true);
    },
    [catalog, updateLines]
  );

  const add = useCallback(
    (p: Product, sizeId: string, openDrawer = false, qty = 1) => {
      addMany([{ product: p, sizeId, qty }], openDrawer);
    },
    [addMany]
  );

  const setQty = useCallback(
    (id: string, size: string, q: number) => {
      updateLines(prev =>
        prev.map(l => (l.productId === id && l.sizeId === size ? { ...l, qty: q } : l)).filter(l => l.qty > 0)
      );
    },
    [updateLines]
  );

  const clear = useCallback(() => {
    updateLines(() => []);
    setNote('');
    setCoupon('');
    setDiscountPct(0);
  }, [updateLines, setNote, setCoupon]);

  const value = useMemo<CartCtx>(
    () => ({
      lines,
      open,
      setOpen,
      catalog,
      price,
      note,
      setNote,
      coupon,
      setCoupon,
      discountPct,
      setDiscountPct,
      lastAdded,
      dismissAdded: () => setLastAdded(null),
      add,
      addMany,
      setQty,
      clear,
      total: lines.reduce((a, l) => a + price(l), 0),
      count: lines.reduce((a, l) => a + l.qty, 0),
    }),
    [lines, open, catalog, price, note, setNote, coupon, setCoupon, discountPct, lastAdded, add, addMany, setQty, clear]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
