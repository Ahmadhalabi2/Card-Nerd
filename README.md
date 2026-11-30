# Kart W Nard — React + TypeScript

واجهة الصفحة الرئيسية مبنية باستخدام React 18 وTypeScript وVite، مع اعتماد ملف نظام التصميم والصور المرجعية المرفقة.

## التشغيل

```bash
npm install
npm run dev
```

## التشغيل مع الباك إند

1. انسخ `server/.env.example` إلى `server/.env` وعدّل `DATABASE_URL`، وخلي `SESSION_SECRET` و`OTP_SECRET` بطول 32 حرف على الأقل.
2. ثبّت مكتبات السيرفر (من داخل `server`): `npm ci --prefix .`
3. جهّز قاعدة البيانات (من داخل `server`):
   ```bash
   npm run migration:run
   npm run seed -- roles.seeder.ts
   npm run seed -- categories.seeder.ts
   npm run seed -- games.seeder.ts
   ```
4. شغّل السيرفر: `npm run dev:server` (على المنفذ 3000)، والواجهة: `npm run dev` (على 5173).

الواجهة بتحكي مع `/api/v1` عبر بروكسي Vite، فكوكي الجلسة بيشتغل بدون إعدادات CORS إضافية.
لتغيير عنوان السيرفر: `VITE_API_TARGET` (للبروكسي) أو `VITE_API_URL` (لعنوان API كامل).

### الصفحات

| المسار | الوصف | الـ API |
|---|---|---|
| `/games`، `/games/:id` | الألعاب والتفاصيل | `GET /games`، `/games/:id`، `/games/top-rated`، `/categories` |
| `/cafes`، `/cafes/:id` | المقاهي الشريكة | `GET /cafes`، `/cafes/:id` |
| `/login`، `/register`، `/verify` | الحساب وتأكيد الإيميل | `/auth/*` |
| `/account` | معلوماتي وعناويني | `/auth/me`، `/addresses` |
| `/cart` | السلة وتأكيد الطلب | `POST /orders` |
| `/orders`، `/orders/:id` | طلباتي | `GET /orders` |
| `/admin/orders`، `/admin/categories` | لوحة المسؤول | `/admin/orders`، `/categories` |

## البناء للإنتاج

```bash
npm run build
npm run preview
```

## التقنيات

- React + TypeScript + Vite
- React Router
- Lucide React icons

## نظام التصميم

- الخلفية: `#15132A`
- الأسطح: `#1F1C3B` و`#2A2650`
- الذهبي: `#F3BA5A`
- البرتقالي: `#FF6D06`
- الوردي: `#C27D93`
- البنفسجي: `#4E498E`
- العناوين: Lalezar
- النصوص: Tajawal

ملف `design-reference/kart-w-nard-design-system.html` والصور داخل `design-reference/` مرفقة كمرجع بصري للمشروع.

## ملاحظة الصور

الرسومات والصور داخل بعض البطاقات حالياً placeholders تجريبية؛ استبدلها بالصور النهائية من `src/assets/images` عند توفر ملفات الصور الأصلية.
