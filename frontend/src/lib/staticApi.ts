import { products as seedProducts, defaultSizes } from '@shared/seed/products';
import { occasions, testimonials, faq, cateringPackages } from '@shared/seed/content';
import { IMG } from '@shared/assets';
import type { CateringRequest, CateringStatus, Category, Order, OrderInput, OrderStatus, Product } from '@shared/types';
import { readJSON, writeJSON } from './storage';

const COUPONS: Record<string, number> = { SWEET10: 10, EID20: 20 };
const ORDERS_KEY = 'static_orders_v1';
const CATERING_KEY = 'static_catering_v1';

// Mutable in-session copy cloned from canonical seed
const liveProducts: Product[] = seedProducts.map(p => ({ ...p, sizes: [...p.sizes] }));

function readOrders(): Order[] {
  return readJSON<Order[]>(ORDERS_KEY, [], (v): v is Order[] => Array.isArray(v));
}

function writeOrders(next: Order[]): void {
  writeJSON(ORDERS_KEY, next);
}

function readCatering(): CateringRequest[] {
  return readJSON<CateringRequest[]>(CATERING_KEY, [], (v): v is CateringRequest[] => Array.isArray(v));
}

function writeCatering(next: CateringRequest[]): void {
  writeJSON(CATERING_KEY, next);
}

function serializeTrackedOrder(o: Order) {
  return {
    id: o.id,
    status: o.status,
    total: o.total,
    discount: o.discount,
    createdAt: o.createdAt,
    slot: o.input.slot,
    fulfillment: o.input.fulfillment,
    customerName: o.input.customer.name,
    address: o.input.customer.address,
    coupon: o.input.coupon,
    items: o.input.lines.map(line => {
      const p = liveProducts.find(x => x.id === line.productId);
      const sz = p?.sizes.find(s => s.id === line.sizeId);
      return {
        productId: line.productId,
        slug: p?.slug ?? line.productId,
        name: p?.name ?? { ar: line.productId, en: line.productId },
        image: p?.image ?? IMG.product(line.productId),
        sizeLabel: sz?.label ?? { ar: line.sizeId, en: line.sizeId },
        qty: line.qty,
        unitPrice: (p?.basePrice ?? 0) + (sz?.priceDelta ?? 0),
      };
    }),
  };
}

/**
 * In-browser API handler mirroring all Express endpoints when hosted
 * statically (e.g. GitHub Pages) without a running Node server.
 */
export async function staticApi<T>(url: string, init?: RequestInit): Promise<T> {
  const [path, rawQuery = ''] = url.split('?');
  const params = new URLSearchParams(rawQuery);
  const method = (init?.method ?? 'GET').toUpperCase();
  const body = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : {};

  if (method === 'GET' && path === '/api/products') {
    const category = params.get('category') ?? '';
    const occasion = params.get('occasion') ?? '';
    const search = params.get('search') ?? '';
    const maxPrice = params.get('maxPrice') ?? '';
    const glutenFree = params.get('glutenFree') ?? '';
    const sugarFree = params.get('sugarFree') ?? '';
    const inStock = params.get('inStock') ?? '';
    const sort = params.get('sort') ?? '';

    let r = liveProducts.filter(
      p =>
        (!category || p.category === category) &&
        (!occasion || (p.occasions ?? []).includes(occasion)) &&
        (!maxPrice || p.basePrice <= +maxPrice) &&
        (glutenFree !== 'true' || p.glutenFree) &&
        (sugarFree !== 'true' || p.sugarFree) &&
        (inStock !== 'true' || p.stock > 0) &&
        (!search || `${p.name.ar} ${p.name.en} ${p.flavor}`.toLowerCase().includes(search.toLowerCase()))
    );
    if (sort === 'price_asc') r = [...r].sort((a, b) => a.basePrice - b.basePrice);
    if (sort === 'price_desc') r = [...r].sort((a, b) => b.basePrice - a.basePrice);
    return r as T;
  }

  if (method === 'GET' && path.startsWith('/api/products/')) {
    const slug = decodeURIComponent(path.slice('/api/products/'.length));
    const product = liveProducts.find(x => x.slug === slug);
    if (!product) throw new Error('Product not found');
    const related = liveProducts.filter(x => x.category === product.category && x.id !== product.id).slice(0, 4);
    return { product, related } as T;
  }

  if (method === 'GET' && path === '/api/bundles') {
    return liveProducts.filter(p => p.bundleItems?.length) as T;
  }
  if (method === 'GET' && path === '/api/occasions') return occasions as T;
  if (method === 'GET' && path === '/api/testimonials') return testimonials as T;
  if (method === 'GET' && path === '/api/faq') return faq as T;
  if (method === 'GET' && path === '/api/catering/packages') return cateringPackages as T;

  if (method === 'POST' && path === '/api/coupons/validate') {
    const pct = COUPONS[String(body.code ?? '').toUpperCase()];
    if (!pct) throw new Error('Invalid coupon');
    return { percent: pct } as T;
  }

  if (method === 'POST' && path === '/api/orders') {
    const input = body as unknown as OrderInput;
    if (!input.lines?.length || !input.customer?.name || !input.customer?.phone) {
      throw new Error('Missing order fields');
    }
    if (input.fulfillment === 'delivery' && !input.customer.address) {
      throw new Error('Address required for delivery');
    }
    let subtotal = 0;
    const need = new Map<string, number>();
    for (const l of input.lines) {
      const p = liveProducts.find(x => x.id === l.productId);
      const sz = p?.sizes.find(s => s.id === l.sizeId);
      if (!p || !sz) throw new Error(`Unknown item ${l.productId}`);
      need.set(p.id, (need.get(p.id) ?? 0) + l.qty);
      subtotal += (p.basePrice + sz.priceDelta) * l.qty;
    }
    for (const [id, qty] of need) {
      const p = liveProducts.find(x => x.id === id)!;
      if (p.stock < qty) throw new Error(`Insufficient stock: ${p.name.en}`);
    }
    for (const [id, qty] of need) liveProducts.find(x => x.id === id)!.stock -= qty;
    const discount = Math.round(subtotal * ((COUPONS[(input.coupon ?? '').toUpperCase()] ?? 0) / 100));
    const order: Order = {
      id: `ORD-${Date.now().toString(36).toUpperCase()}`,
      total: subtotal - discount,
      discount,
      status: 'pending',
      createdAt: new Date().toISOString(),
      input,
    };
    writeOrders([...readOrders(), order]);
    return order as T;
  }

  if (method === 'POST' && path.startsWith('/api/orders/') && path.endsWith('/cancel')) {
    const id = decodeURIComponent(path.slice('/api/orders/'.length, -'/cancel'.length));
    const all = readOrders();
    const o = all.find(x => x.id === id);
    if (!o) throw new Error('Order not found');
    if (o.status !== 'pending') throw new Error('Order is already being prepared');
    for (const line of o.input.lines) {
      const p = liveProducts.find(x => x.id === line.productId);
      if (p) p.stock += line.qty;
    }
    o.status = 'cancelled';
    writeOrders(all);
    return serializeTrackedOrder(o) as T;
  }

  if (method === 'GET' && path.startsWith('/api/orders/')) {
    const id = decodeURIComponent(path.slice('/api/orders/'.length));
    const o = readOrders().find(x => x.id === id);
    if (!o) throw new Error('Order not found');
    return serializeTrackedOrder(o) as T;
  }

  if (method === 'POST' && path === '/api/catering/requests') {
    const req = body as { name: string; phone: string; eventType: string; eventDate: string; guests: number; packageId?: string; notes?: string };
    const pkg = req.packageId ? cateringPackages.find(x => x.id === req.packageId) : undefined;
    if (req.packageId && !pkg) throw new Error('Unknown package');
    if (pkg && req.guests < pkg.minGuests) throw new Error(`Minimum ${pkg.minGuests} guests for this package`);
    const item: CateringRequest = {
      id: `CAT-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      status: 'new',
      ...req,
    };
    writeCatering([...readCatering(), item]);
    return item as T;
  }

  if (method === 'GET' && path === '/api/account/orders') {
    const phone = params.get('phone') ?? '';
    if (phone.length < 8) throw new Error('Phone required');
    return readOrders()
      .filter(o => o.input.customer.phone === phone)
      .map(o => ({ id: o.id, status: o.status, total: o.total, createdAt: o.createdAt, slot: o.input.slot }))
      .reverse() as T;
  }

  // Static Demo Admin routes
  if (method === 'GET' && path === '/api/admin/orders') return readOrders() as T;
  if (method === 'PATCH' && path.startsWith('/api/admin/orders/')) {
    const id = decodeURIComponent(path.slice('/api/admin/orders/'.length));
    const all = readOrders();
    const o = all.find(x => x.id === id);
    if (!o) throw new Error('Order not found');
    o.status = body.status as OrderStatus;
    writeOrders(all);
    return o as T;
  }
  if (method === 'POST' && path === '/api/admin/products') {
    const d = body as unknown as Partial<Product> & { id: string; category: Category; basePrice: number };
    if (liveProducts.some(x => x.id === d.id)) throw new Error('Product id already exists');
    const created: Product = {
      id: d.id,
      slug: d.id,
      name: d.name ?? { ar: d.id, en: d.id },
      description: d.description ?? { ar: '', en: '' },
      category: d.category,
      basePrice: Number(d.basePrice ?? 0),
      stock: Number(d.stock ?? 0),
      flavor: d.flavor ?? '',
      glutenFree: Boolean(d.glutenFree),
      sugarFree: Boolean(d.sugarFree),
      bestSeller: Boolean(d.bestSeller),
      allergens: d.allergens ?? [],
      occasions: d.occasions ?? [],
      image: d.image || IMG.product(d.id),
      ingredients: d.ingredients ?? { ar: '', en: '' },
      sizes: d.sizes ?? defaultSizes(Number(d.basePrice ?? 0), d.category),
    };
    liveProducts.push(created);
    return created as T;
  }
  if (method === 'PATCH' && path.startsWith('/api/admin/products/')) {
    const id = decodeURIComponent(path.slice('/api/admin/products/'.length));
    const p = liveProducts.find(x => x.id === id);
    if (!p) throw new Error('Product not found');
    Object.assign(p, body);
    return p as T;
  }
  if (method === 'DELETE' && path.startsWith('/api/admin/products/')) {
    const id = decodeURIComponent(path.slice('/api/admin/products/'.length));
    const idx = liveProducts.findIndex(x => x.id === id);
    if (idx < 0) throw new Error('Product not found');
    liveProducts.splice(idx, 1);
    return undefined as T;
  }
  if (method === 'GET' && path === '/api/admin/catering') return [...readCatering()].reverse() as T;
  if (method === 'PATCH' && path.startsWith('/api/admin/catering/')) {
    const id = decodeURIComponent(path.slice('/api/admin/catering/'.length));
    const all = readCatering();
    const c = all.find(x => x.id === id);
    if (!c) throw new Error('Catering request not found');
    c.status = body.status as CateringStatus;
    writeCatering(all);
    return c as T;
  }

  throw new Error(`Endpoint not available (${path})`);
}
