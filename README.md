# Halawa — Sweets Shop (React + Express, TypeScript)
## التشغيل / Run
المتطلبات: Node.js 20 أو أحدث (مجرَّب على 22) و npm 10+.

1. `npm install` (من جذر المشروع؛ يثبّت الـ workspaces: backend و frontend)
2. `cp backend/.env.example backend/.env` ثم عدّل `ADMIN_TOKEN`
3. الطرفية 1: `npm run dev:api` (http://localhost:4000)
4. الطرفية 2: `npm run dev:web` (http://localhost:5173)

فحص الأنواع والبناء: `npm run typecheck` · `npm run build` (الـ backend يُبنى إلى `backend/dist` ويُشغَّل بـ `npm -w backend run start`).

### متغيرات البيئة
| المتغير | أين | الوصف |
|---|---|---|
| `PORT` | `backend/.env` | منفذ الـ API (الافتراضي 4000). إن غيّرته شغّل الواجهة بـ `API_URL=http://127.0.0.1:<PORT> npm run dev:web` |
| `ADMIN_TOKEN` | `backend/.env` | رمز دخول لوحة الإدارة (`x-admin-token`). **إن لم يُضبط تُغلق مسارات الإدارة بالكامل (401)** |
| `DATABASE_URL` | `backend/.env` | غير مستخدم حالياً (البيانات في الذاكرة)؛ سيُفعَّل عند ربط Prisma/PostgreSQL |
| `API_URL` | عند تشغيل الواجهة | وجهة وكيل Vite لمسار `/api` (الافتراضي `http://127.0.0.1:4000`) |

## API
GET /api/products (category, search, maxPrice, glutenFree, sugarFree, inStock, sort) · GET /api/products/:slug · POST /api/coupons/validate · POST /api/orders · GET /api/orders/:id
Admin (header `x-admin-token`): GET /api/admin/orders · PATCH /api/admin/orders/:id · POST /api/admin/products · PATCH /api/admin/products/:id
كوبونات تجريبية: SWEET10, EID20

## الصفحات / Pages
/ · /shop · /product/:slug · /bundles · /catering · /about · /faq · /account · /checkout · /track · /admin (أدخل ADMIN_TOKEN من backend/.env)

## نقاط API الإضافية
GET /api/bundles · /api/occasions · /api/testimonials · /api/faq · /api/catering/packages · POST /api/catering/requests · GET /api/account/orders?phone=
Admin: DELETE /api/admin/products/:id · GET/PATCH /api/admin/catering

## الصور
المسارات معرّفة في `shared/src/assets.ts` والملفات في `frontend/public/images/{products,occasions,process,avatars,catering,hero,about}`.
لإعادة توليد الصور المؤقتة: `node scripts/generate-images.mjs`. لاستبدالها بصور حقيقية ضع الملف بنفس الاسم (أو غيّر الامتداد في assets.ts).

## ملاحظات
- البيانات في الذاكرة (backend/src/data) والمخطط الهدف في backend/prisma/schema.prisma.
- الباقات منتجات من فئة boxes لها bundleItems، وتُباع وتُخصم من المخزون كأي منتج.
- حساب العميل يعتمد على رقم الهاتف للعرض فقط؛ أضف مصادقة حقيقية قبل الإنتاج.
- التعديلات في الإدارة تُفقد عند إعادة تشغيل الخادم حتى تربط قاعدة البيانات.
