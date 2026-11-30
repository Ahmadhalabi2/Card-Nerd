/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** عنوان الـ API، الافتراضي /api/v1 (عبر بروكسي Vite) */
  readonly VITE_API_URL?: string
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
