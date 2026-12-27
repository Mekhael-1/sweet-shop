import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { readJSON, writeJSON } from './storage';

interface WishlistCtx {
  ids: string[];
  has: (id: string) => boolean;
  toggle: (id: string) => void;
  count: number;
}

const isIds = (v: unknown): v is string[] => Array.isArray(v) && v.every(x => typeof x === 'string');

const Ctx = createContext<WishlistCtx>(null!);
export const useWishlist = () => useContext(Ctx);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>(() => readJSON<string[]>('wishlist', [], isIds));

  const value = useMemo<WishlistCtx>(
    () => ({
      ids,
      has: id => ids.includes(id),
      toggle: id => {
        const next = ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id];
        writeJSON('wishlist', next);
        setIds(next);
      },
      count: ids.length,
    }),
    [ids]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
