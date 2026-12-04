import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { seoFiles } from './seo.plugin'

// ══════════════════════════════════════════════════════════════════════
// Backend Proxy - Frontend متصل بالـ Backend
// يمكن تعديل الـ target من .env عبر VITE_API_TARGET
// ══════════════════════════════════════════════════════════════════════
export default defineConfig(({ mode }) => {
  // VITE_SITE_URL (مثال: https://kartwnard.sy) → sitemap.xml وروابط معاينة مطلقة
  // VITE_API_TARGET (مثال: http://116.203.254.150:8015) → عنوان Backend
  const env = loadEnv(mode, process.cwd(), '')
  
  const apiTarget = env.VITE_API_TARGET || 'http://localhost:3000'
  
  const proxy = {
    '/api': {
      target: apiTarget,
      changeOrigin: true,
      rewrite: (path: string) => path.replace(/^\/api/, '/API'),
    },
    '/uploads': {
      target: apiTarget,
      changeOrigin: true,
    },
  }

  return {
    plugins: [
      react(),
      seoFiles(env.VITE_SITE_URL),
      // تطبيق قابل للتثبيت على الموبايل + كاش للملفات الثابتة (الـ API دايماً من الشبكة)
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: 'auto',
        includeAssets: ['favicon.png', 'apple-touch-icon.png', 'og-image.png'],
        manifest: {
          name: 'كرت ونرد | Kart W Nard',
          short_name: 'كرت ونرد',
          description: 'ألعاب طاولة للإيجار والشراء. جرّب بالإيجار… وامتلك اللي بتحبه.',
          lang: 'ar',
          dir: 'rtl',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          orientation: 'portrait',
          background_color: '#15132A',
          theme_color: '#15132A',
          categories: ['entertainment', 'games', 'shopping'],
          icons: [
            { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
          shortcuts: [
            { name: 'الألعاب', short_name: 'الألعاب', url: '/games', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
            { name: 'محتار؟', short_name: 'محتار؟', url: '/quiz', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
            { name: 'السلة', short_name: 'السلة', url: '/cart', icons: [{ src: '/icon-192.png', sizes: '192x192' }] },
          ],
        },
        workbox: {
          // الصفحات كلها SPA: أي تنقّل بيرجّع index.html (حتى بدون نت بعد أول زيارة)
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [/^\/api\//, /^\/uploads\//],
          // تخزين مسبق للكود بس (خفيف). الصور بتتخزّن أول ما تنشاف، كرمال ما نحمّل
          // ميغابايتات على باقات الموبايل وقت التثبيت.
          globPatterns: ['**/*.{js,css,html,woff2}', '*.png'],
          runtimeCaching: [
            // صور وأيقونات الموقع (الأسماء فيها hash، فما بتتغيّر)
            {
              urlPattern: ({ url }) => url.pathname.startsWith('/assets/') && /\.(svg|png|jpe?g|webp)$/.test(url.pathname),
              handler: 'CacheFirst',
              options: { cacheName: 'site-images', expiration: { maxEntries: 80, maxAgeSeconds: 30 * 24 * 3600 } },
            },
            // بيانات السيرفر: دايماً من الشبكة (أسعار ومخزون لازم يكونوا حديثين)
            { urlPattern: ({ url }) => url.pathname.startsWith('/api/'), handler: 'NetworkOnly' },
            // صور الألعاب المرفوعة: من الكاش وبتتحدّث بالخلفية
            {
              urlPattern: ({ url }) => url.pathname.startsWith('/uploads/'),
              handler: 'StaleWhileRevalidate',
              options: { cacheName: 'uploads', expiration: { maxEntries: 200, maxAgeSeconds: 7 * 24 * 3600 } },
            },
            // خطوط جوجل
            {
              urlPattern: ({ url }) => url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com',
              handler: 'CacheFirst',
              options: { cacheName: 'google-fonts', expiration: { maxEntries: 20, maxAgeSeconds: 365 * 24 * 3600 } },
            },
          ],
        },
        devOptions: { enabled: false },
      }),
    ],
    server: { proxy },
    preview: { proxy },
  }
})
