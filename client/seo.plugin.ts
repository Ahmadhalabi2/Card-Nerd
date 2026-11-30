import type { Plugin } from 'vite'

/** الصفحات العامة اللي بدنا محركات البحث تلاقيها (صفحات الحساب والسلة والإدارة noindex) */
const PUBLIC_ROUTES = ['/', '/games', '/cafes', '/quiz', '/about', '/rental-policy']

/**
 * ملفات البحث والمشاركة وقت البناء:
 * - robots.txt دايماً (بيمنع صفحات الحساب والإدارة).
 * - إذا VITE_SITE_URL محدد (مثال: https://kartwnard.sy):
 *   sitemap.xml + روابط og:image مطلقة (واتساب وفيسبوك ما بيقبلوا روابط نسبية).
 */
export function seoFiles(siteUrl?: string): Plugin {
  const base = siteUrl?.replace(/\/$/, '')
  return {
    name: 'kart-seo-files',
    apply: 'build',
    transformIndexHtml(html) {
      if (!base) return html
      return html.replace(/content="\/(og-image\.png)"/g, `content="${base}/$1"`)
    },
    generateBundle() {
      const robots = [
        'User-agent: *',
        'Disallow: /account',
        'Disallow: /orders',
        'Disallow: /cart',
        'Disallow: /admin',
        'Disallow: /login',
        'Disallow: /register',
        'Disallow: /verify',
        ...(base ? ['', `Sitemap: ${base}/sitemap.xml`] : []),
        '',
      ].join('\n')
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots })

      if (base) {
        const today = new Date().toISOString().slice(0, 10)
        const urls = PUBLIC_ROUTES.map(
          (r) => `  <url><loc>${base}${r}</loc><lastmod>${today}</lastmod></url>`,
        ).join('\n')
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
        })
      }
    },
  }
}
