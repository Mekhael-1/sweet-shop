import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import { z } from 'zod';
import { products, defaultSizes } from './data/products.js';
import { occasions, testimonials, faq, cateringPackages } from './data/content.js';
import { IMG } from '../../shared/src/assets.js';
import type { CateringRequest, Order, OrderStatus, Product } from '../../shared/src/types.js';

const app = express();
app.use(cors(), express.json());
const orders: Order[] = [];
const coupons: Record<string, number> = { SWEET10: 10, EID20: 20 };
const wrap = (f: (q: Request, s: Response) => void) => (q: Request, s: Response, n: NextFunction) => { try { f(q, s); } catch (e) { n(e); } };
// Fail closed: without ADMIN_TOKEN every admin route returns 401 (previously `undefined === undefined` let anyone in).
const ADMIN_TOKEN = process.env.ADMIN_TOKEN;
if (!ADMIN_TOKEN) console.warn('[warn] ADMIN_TOKEN is not set: admin endpoints are disabled. Copy backend/.env.example to backend/.env.');
else if (ADMIN_TOKEN === 'change-me') console.warn('[warn] ADMIN_TOKEN is still the example value; change it before deploying.');
const admin = (q: Request, s: Response, n: NextFunction) =>
  ADMIN_TOKEN && q.header('x-admin-token') === ADMIN_TOKEN ? n() : void s.status(401).json({ error: 'Unauthorized' });
const fmt = (e: z.ZodError) => e.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ');

app.get('/api/products', wrap((q, s) => {
  const { category, occasion, search, maxPrice, glutenFree, sugarFree, inStock, sort } = q.query as Record<string, string>;
  let r = products.filter(p =>
    (!category || p.category === category) && (!occasion || (p.occasions ?? []).includes(occasion)) && (!maxPrice || p.basePrice <= +maxPrice) &&
    (glutenFree !== 'true' || p.glutenFree) && (sugarFree !== 'true' || p.sugarFree) && (inStock !== 'true' || p.stock > 0) &&
    (!search || `${p.name.ar} ${p.name.en} ${p.flavor}`.toLowerCase().includes(search.toLowerCase())));
  if (sort === 'price_asc') r = [...r].sort((a, b) => a.basePrice - b.basePrice);
  if (sort === 'price_desc') r = [...r].sort((a, b) => b.basePrice - a.basePrice);
  s.json(r);
}));
app.get('/api/products/:slug', wrap((q, s) => {
  const p = products.find(x => x.slug === q.params.slug);
  if (!p) return void s.status(404).json({ error: 'Product not found' });
  s.json({ product: p, related: products.filter(x => x.category === p.category && x.id !== p.id).slice(0, 4) });
}));
app.post('/api/coupons/validate', wrap((q, s) => {
  const pct = coupons[String(q.body.code ?? '').toUpperCase()];
  pct ? s.json({ percent: pct }) : s.status(404).json({ error: 'Invalid coupon' });
}));
const OrderSchema = z.object({
  lines: z.array(z.object({ productId: z.string(), sizeId: z.string(), qty: z.number().int().min(1).max(50) })).min(1),
  customer: z.object({ name: z.string().min(2), phone: z.string().min(8), address: z.string().optional() }),
  fulfillment: z.enum(['delivery', 'pickup']), slot: z.string().datetime(), coupon: z.string().optional(),
}).refine(o => o.fulfillment === 'pickup' || !!o.customer.address, { message: 'Address required for delivery' });

app.post('/api/orders', wrap((q, s) => {
  const parsed = OrderSchema.safeParse(q.body);
  if (!parsed.success) return void s.status(400).json({ error: fmt(parsed.error) });
  const input = parsed.data; let subtotal = 0;
  const need = new Map<string, number>(); // total qty per product: the same product may appear in several lines (different sizes)
  for (const l of input.lines) {
    const p = products.find(x => x.id === l.productId); const sz = p?.sizes.find(x => x.id === l.sizeId);
    if (!p || !sz) return void s.status(400).json({ error: `Unknown item ${l.productId}` });
    need.set(p.id, (need.get(p.id) ?? 0) + l.qty);
    subtotal += (p.basePrice + sz.priceDelta) * l.qty;
  }
  for (const [id, qty] of need) {
    const p = products.find(x => x.id === id)!;
    if (p.stock < qty) return void s.status(409).json({ error: `Insufficient stock: ${p.name.en}`, available: p.stock });
  }
  for (const [id, qty] of need) products.find(x => x.id === id)!.stock -= qty; // tentative stock deduction
  const discount = Math.round(subtotal * ((coupons[(input.coupon ?? '').toUpperCase()] ?? 0) / 100));
  const order: Order = { id: `ORD-${Date.now().toString(36).toUpperCase()}`, total: subtotal - discount, discount, status: 'pending', createdAt: new Date().toISOString(), input };
  orders.push(order); s.status(201).json(order);
}));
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
      const p = products.find(x => x.id === line.productId);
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

app.get('/api/orders/:id', wrap((q, s) => {
  const o = orders.find(x => x.id === q.params.id);
  o ? s.json(serializeTrackedOrder(o)) : s.status(404).json({ error: 'Order not found' });
}));

app.post('/api/orders/:id/cancel', wrap((q, s) => {
  const o = orders.find(x => x.id === q.params.id);
  if (!o) return void s.status(404).json({ error: 'Order not found' });
  if (o.status !== 'pending') return void s.status(409).json({ error: 'Order is already being prepared' });
  for (const line of o.input.lines) {
    const p = products.find(x => x.id === line.productId);
    if (p) p.stock += line.qty;
  }
  o.status = 'cancelled';
  s.json(serializeTrackedOrder(o));
}));
app.get('/api/admin/orders', admin, (_q, s) => void s.json(orders));
app.patch('/api/admin/orders/:id', admin, wrap((q, s) => {
  const st = z.enum(['pending', 'preparing', 'out_for_delivery', 'done', 'cancelled']).safeParse(q.body.status);
  const o = orders.find(x => x.id === q.params.id);
  if (!st.success || !o) return void s.status(400).json({ error: 'Bad request' });
  o.status = st.data as OrderStatus; s.json(o);
}));
const L = z.object({ ar: z.string().min(1), en: z.string().min(1) });
const ProductSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, 'lowercase letters, digits and dashes only'), name: L, description: L,
  category: z.enum(['oriental', 'western', 'bakery', 'chocolate', 'drinks', 'boxes']),
  basePrice: z.number().int().min(0), stock: z.number().int().min(0), flavor: z.string().default(''),
  glutenFree: z.boolean().default(false), sugarFree: z.boolean().default(false), bestSeller: z.boolean().default(false),
  allergens: z.array(z.string()).default([]), occasions: z.array(z.string()).default([]),
  ingredients: L.optional(), image: z.string().min(1).optional(),
  sizes: z.array(z.object({ id: z.string(), label: L, priceDelta: z.number().int() })).optional(),
});

// ---- Public content ----
app.get('/api/bundles', (_q, s) => void s.json(products.filter(p => p.bundleItems?.length)));
app.get('/api/occasions', (_q, s) => void s.json(occasions));
app.get('/api/testimonials', (_q, s) => void s.json(testimonials));
app.get('/api/faq', (_q, s) => void s.json(faq));
app.get('/api/catering/packages', (_q, s) => void s.json(cateringPackages));

const cateringRequests: CateringRequest[] = [];
const CateringSchema = z.object({
  name: z.string().min(2), phone: z.string().min(8), eventType: z.string().min(2), eventDate: z.string().datetime(),
  guests: z.number().int().min(10).max(2000), packageId: z.string().optional(), notes: z.string().max(1000).optional(),
});
app.post('/api/catering/requests', wrap((q, s) => {
  const r = CateringSchema.safeParse(q.body);
  if (!r.success) return void s.status(400).json({ error: fmt(r.error) });
  const pkg = r.data.packageId ? cateringPackages.find(x => x.id === r.data.packageId) : undefined;
  if (r.data.packageId && !pkg) return void s.status(400).json({ error: 'Unknown package' });
  if (pkg && r.data.guests < pkg.minGuests) return void s.status(400).json({ error: `Minimum ${pkg.minGuests} guests for this package` });
  const item: CateringRequest = { id: `CAT-${Date.now().toString(36).toUpperCase()}`, createdAt: new Date().toISOString(), status: 'new', ...r.data };
  cateringRequests.push(item); s.status(201).json(item);
}));

// Customer account: orders are looked up by phone (demo only; add real auth before production).
app.get('/api/account/orders', wrap((q, s) => {
  const phone = String(q.query.phone ?? '');
  if (phone.length < 8) return void s.status(400).json({ error: 'Phone required' });
  s.json(orders.filter(o => o.input.customer.phone === phone).map(o => ({ id: o.id, status: o.status, total: o.total, createdAt: o.createdAt, slot: o.input.slot })).reverse());
}));

// ---- Admin ----
app.post('/api/admin/products', admin, wrap((q, s) => {
  const r = ProductSchema.safeParse(q.body);
  if (!r.success) return void s.status(400).json({ error: fmt(r.error) });
  if (products.some(x => x.id === r.data.id)) return void s.status(409).json({ error: 'Product id already exists' });
  const d = r.data;
  const p: Product = { ...d, slug: d.id, image: d.image ?? IMG.product(d.id), ingredients: d.ingredients ?? { ar: '', en: '' }, sizes: d.sizes ?? defaultSizes(d.basePrice, d.category) };
  products.push(p); s.status(201).json(p);
}));
app.patch('/api/admin/products/:id', admin, wrap((q, s) => {
  const p = products.find(x => x.id === q.params.id);
  if (!p) return void s.status(404).json({ error: 'Product not found' });
  const r = ProductSchema.omit({ id: true }).partial().safeParse(q.body);
  if (!r.success) return void s.status(400).json({ error: fmt(r.error) });
  Object.assign(p, r.data); s.json(p);
}));
app.delete('/api/admin/products/:id', admin, wrap((q, s) => {
  const i = products.findIndex(x => x.id === q.params.id);
  if (i < 0) return void s.status(404).json({ error: 'Product not found' });
  products.splice(i, 1); s.status(204).end();
}));
app.get('/api/admin/catering', admin, (_q, s) => void s.json([...cateringRequests].reverse()));
app.patch('/api/admin/catering/:id', admin, wrap((q, s) => {
  const st = z.enum(['new', 'contacted', 'confirmed', 'declined']).safeParse(q.body.status);
  const c = cateringRequests.find(x => x.id === q.params.id);
  if (!st.success || !c) return void s.status(400).json({ error: 'Bad request' });
  c.status = st.data; s.json(c);
}));

app.use((e: Error, _q: Request, s: Response, _n: NextFunction) => { console.error(e); s.status(500).json({ error: 'Server error' }); });
app.listen(+(process.env.PORT ?? 4000), () => console.log('API on :' + (process.env.PORT ?? 4000)));
