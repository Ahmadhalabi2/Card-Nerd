# كرت ونرد | Kart W Nard

## 🎮 وصف المشروع

منصة لإيجار وشراء ألعاب الطاولة (Board Games) مع نظام اشتراكات ومقاهي الألعاب.

---

## 🚀 الوضع الحالي: Full-Stack Application

**التطبيق الآن مربوط مع Backend!**

تم ربط Frontend مع Backend (NestJS) بشكل كامل:
- ✅ Authentication & Session Management
- ✅ Games CRUD (عام + Admin)
- ✅ Categories Management
- ✅ Orders System (Rental + Purchase)
- ✅ Addresses Management
- ✅ Favorites & Reviews
- ✅ Subscriptions (B2C + B2B)
- ✅ Cafe Applications
- ✅ Admin Panel

---

## 📁 بنية المشروع

```
kart_w_nard/
├── client/                    # تطبيق React Frontend
│   ├── src/
│   │   ├── components/       # مكونات React
│   │   ├── pages/           # صفحات التطبيق
│   │   ├── lib/             # Utilities & API
│   │   │   ├── api.ts       # HTTP Client
│   │   │   └── endpoints.ts # API Endpoints
│   │   └── mocks/           # Mock Data (للتطوير المستقل)
│   ├── public/              # ملفات ثابتة
│   └── package.json
├── server/                   # Backend (NestJS)
│   ├── src/
│   │   ├── modules/         # Feature modules
│   │   ├── games/           # Games module
│   │   └── main.ts
│   └── package.json
├── design-reference/         # مراجع التصميم
└── README.md
```

---

## 🛠️ التشغيل

### المتطلبات
- Node.js (v18+)
- npm أو yarn
- PostgreSQL (للـ Backend)
- Redis (للـ Sessions)

### التثبيت والتشغيل

**1. Backend:**
```bash
**1. Backend:**
```bash
# دخول مجلد server
cd server

# تثبيت المكتبات
npm install

# إعداد .env (انسخ من .env.example)
cp .env.example .env
# عدّل DATABASE_URL, REDIS_URL, SESSION_SECRET

# تشغيل migrations
npm run migration:run

# تشغيل seeders (بيانات افتراضية)
npm run seed

# تشغيل Backend
npm run start:dev

# Backend يعمل على: http://localhost:3000
```

**2. Frontend:**
```bash
# دخول مجلد client
cd client

# تثبيت المكتبات
npm install

# تشغيل الـ dev server
npm run dev

# Frontend يعمل على: http://localhost:5173
```

### البناء للإنتاج (Production Build)

```bash
# Backend
cd server
npm run build
npm run start:prod

# Frontend
cd client
npm run build
# الملفات المبنية في: client/dist/
```

---

## 🔐 بيانات الدخول الافتراضية

### حساب عميل (Customer)
- **Email:** `ahmad@example.com`
- **Password:** `password`

### حساب مدير (Admin)
- **Email:** `admin@example.com`
- **Password:** `password`

---

## 📦 المميزات الحالية (Mock Data)

✅ **الألعاب**
- عرض قائمة الألعاب (15 لعبة افتراضية)
- تفاصيل اللعبة
- الفلترة والبحث
- المفضلة (محفوظة في localStorage)

✅ **المقاهي**
- عرض المقاهي (3 مقاهي افتراضية)
- تفاصيل المقهى
- الألعاب المتوفرة في المقهى

✅ **السلة والطلبات**
- إضافة للسلة (localStorage)
- إنشاء طلبات (محفوظة في localStorage)
- عرض الطلبات

✅ **الاشتراكات**
- عرض الباقات (5 باقات)
- إنشاء اشتراك
- إدارة الاشتراكات

✅ **المصادقة**
- تسجيل دخول (mock)
- تسجيل حساب جديد (mock)
- تسجيل خروج

✅ **لوحة الإدارة (Admin Panel)**
- إدارة الألعاب (CRUD)
- إدارة المقاهي (CRUD)
- إدارة الفئات (CRUD)
- عرض الطلبات

---

## 🔄 ربط Backend جديد (خطوات مستقبلية)

عند توفر Backend جديد، يمكن ربطه تدريجياً:

### الخطوة 1: إعداد Backend
```bash
# في مجلد المشروع الجذر
mkdir server
cd server
# إضافة ملفات الـ backend الجديدة هنا
```

### الخطوة 2: تعديل endpoints.ts
في `client/src/lib/endpoints.ts`، استبدل mock functions بـ HTTP calls:

```typescript
// بدلاً من:
export const gamesApi = {
  list: () => mockGamesApi.list(),
  // ...
}

// استخدم:
export const gamesApi = {
  list: () => http.get<GameListItem[]>('/games'),
  // ...
}
```

### الخطوة 3: تفعيل Vite Proxy
في `client/vite.config.ts`:

```typescript
const proxy = {
  '/api': { target: 'http://localhost:3000', changeOrigin: true },
  '/uploads': { target: 'http://localhost:3000', changeOrigin: true },
}
```

### الخطوة 4: استعادة api.ts
استرجع الـ HTTP functions في `client/src/lib/api.ts`.

---

## 🗂️ Mock Data

### الموقع
كل البيانات الافتراضية موجودة في: `client/src/mocks/`

### البيانات المتوفرة
- **15 لعبة** (ألعاب استراتيجية، عائلية، أطفال...)
- **3 مقاهي** (بمواقع وساعات عمل)
- **6 فئات** (ألعاب استراتيجية، عائلية، أطفال، ذكاء، مغامرات، ألغاز)
- **5 باقات اشتراك** (B2C و B2B)
- **مستخدمين** (عميل + مدير)
- **عناوين افتراضية**

### التخزين المحلي (localStorage)
البيانات التالية تُحفظ في localStorage:
- 🛒 السلة
- ⭐ المفضلة
- 📦 الطلبات
- 🔐 المستخدم الحالي
- 📮 العناوين

---

## 🎨 التصميم والواجهة

- **اللغة الأساسية:** العربية (RTL)
- **الألوان:** داكن (Purple/Dark theme)
- **المكتبات:**
  - React 18
  - React Router 7
  - Swiper (Carousels)
  - Phosphor Icons
  - PWA Support

---

## 📱 Progressive Web App (PWA)

التطبيق يدعم التثبيت على الهاتف:
- ✅ Offline support
- ✅ App manifest
- ✅ Service Worker
- ✅ Icons & Splash screens

---

## 🚢 النشر (Deployment)

### Netlify / Vercel

```bash
# Build
cd client
npm run build

# رفع مجلد dist/
# أو ربط الريبو مباشرة
```

### إعدادات النشر
- **Build Command:** `cd client && npm run build`
- **Publish Directory:** `client/dist`
- **Node Version:** 18+

---

## 📝 ملاحظات مهمة

1. **كل البيانات مؤقتة:** البيانات المحفوظة في localStorage قد تُفقد عند مسح الذاكرة
2. **الصور Placeholder:** روابط الصور تشير لـ `/api/placeholder/...` (يمكن استبدالها بصور حقيقية)
3. **OTP Code:** الكود الافتراضي للتحقق هو `123456`
4. **Passwords:** كل كلمات المرور الافتراضية هي `password`

---

## 🛣️ الخارطة المستقبلية

### قصيرة المدى
- [ ] إضافة صور حقيقية للألعاب
- [ ] تحسين البيانات الافتراضية
- [ ] إضافة المزيد من الألعاب

### متوسطة المدى
- [ ] ربط Backend جديد تدريجياً
- [ ] إضافة قاعدة بيانات حقيقية
- [ ] نظام دفع حقيقي

### طويلة المدى
- [ ] Mobile Apps (React Native)
- [ ] Real-time notifications
- [ ] Advanced analytics

---

## 🤝 المساهمة

المشروع حالياً في مرحلة التطوير. يمكنك المساهمة بـ:
- 🐛 الإبلاغ عن المشاكل
- 💡 اقتراح ميزات جديدة
- 🎨 تحسين التصميم
- 📝 تحسين التوثيق

---

## 📄 الترخيص

[محفوظة الحقوق] - المشروع خاص

---

## 📞 التواصل

للاستفسارات أو الدعم، يرجى التواصل عبر:
- Email: [your-email@example.com]
- GitHub Issues: [link to repo issues]

---

**🎲 استمتع باللعب! | Happy Gaming!**
