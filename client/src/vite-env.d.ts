/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** عنوان الـ API، الافتراضي /api/v1 (عبر بروكسي Vite) */
  readonly VITE_API_URL?: string
  /** عنوان Backend للـ proxy (مثال: http://116.203.254.150:8015) */
  readonly VITE_API_TARGET?: string
  /** عنوان الموقع الكامل للـ SEO (مثال: https://kartwnard.sy) */
  readonly VITE_SITE_URL?: string
}

declare module '*.png' {
  const src: string;
  export default src;
}

declare module '*.jpg' {
  const src: string;
  export default src;
}

declare module '*.jpeg' {
  const src: string;
  export default src;
}

declare module '*.svg' {
  const src: string;
  export default src;
}

declare module '*.webp' {
  const src: string;
  export default src;
}
