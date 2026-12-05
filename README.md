# كرت ونرد | Kart W Nard

## 🎮 وصف المشروع

منصة لإيجار وشراء ألعاب الطاولة (Board Games) مع نظام اشتراكات ومقاهي الألعاب.

---

## 🚀 الوضع الحالي: Full-Stack Application

**التطبيق الآن مربوط مع Backend بشكل كامل!**

تم ربط Frontend مع Backend (NestJS) على Production Server:
- ✅ Authentication & Session Management
- ✅ Games CRUD (عام + Admin)
- ✅ Categories Management
- ✅ Orders System (Rental + Purchase)
- ✅ Cart with DatePicker & CustomSelect
- ✅ Addresses Management
- ✅ Favorites & Reviews
- ✅ Subscriptions (B2C + B2B)
- ✅ Cafe Applications & Reservations
- ✅ Admin Panel
- ✅ Light & Dark Theme Support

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
**1. Backend (Production Server):**

Backend يعمل على Production Server:
```
http://116.203.254.150:8015/API/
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

**ملاحظة:** Frontend مربوط تلقائياً مع Production Backend عبر proxy configuration.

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

## 📦 المميزات الحالية

✅ **الألعاب**
- عرض قائمة الألعاب (متصل بالـ Backend)
- تفاصيل اللعبة مع الصور والمعلومات
- الفلترة والبحث
- المفضلة (مع حفظ بالـ Backend)
- التقييمات والمراجعات

✅ **المقاهي**
- عرض المقاهي (متصل بالـ Backend)
- تفاصيل المقهى وساعات العمل
- الألعاب المتوفرة في المقهى
- حجز طاولات في المقاهي

✅ **السلة والطلبات**
- إضافة للسلة مع DatePicker و CustomSelect
- اختيار تاريخ التوصيل
- اختيار مدة الإيجار (1-4 أسابيع)
- إنشاء طلبات (Rental + Purchase)
- عرض الطلبات وتفاصيلها
- تتبع حالة الطلب

✅ **Checkout**
- صفحة إتمام طلب محسّنة
- CustomSelect للمدن
- دعم Light & Dark Mode
- Hover & Focus effects

✅ **الاشتراكات**
- عرض الباقات (B2C + B2B)
- إنشاء اشتراك
- إدارة الاشتراكات
- اختيار الألعاب الأسبوعية

✅ **المصادقة**
- تسجيل دخول (متصل بالـ Backend)
- تسجيل حساب جديد مع OTP
- Session Management
- تسجيل خروج

✅ **لوحة الإدارة (Admin Panel)**
- إدارة الألعاب (CRUD)
- إدارة المقاهي (CRUD)
- إدارة الفئات (CRUD)
- عرض الطلبات وتعديل حالاتها
- إدارة المستخدمين

✅ **الثيمات**
- Dark Mode (الوضع الليلي)
- Light Mode (الوضع النهاري)
- تبديل سلس بين الثيمات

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

- **اللغة:** العربية (RTL) مع دعم الإنجليزية
- **الثيمات:** Dark Mode & Light Mode
- **الألوان:** Purple/Gold theme مع دعم كامل للوضع النهاري
- **المكتبات:**
  - React 18
  - React Router 7
  - Swiper (Carousels)
  - Phosphor Icons
  - Custom DatePicker
  - Custom Select Component
  - PWA Support

### المكونات المخصصة
- **DatePicker** - تقويم لاختيار تاريخ التوصيل
- **CustomSelect** - قائمة منسدلة محسّنة
- **FloatingPieces** - قطع ألعاب متحركة في الخلفية
- **BackToTop** - زر العودة للأعلى
- **AuthModal** - نافذة تسجيل الدخول المنبثقة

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
