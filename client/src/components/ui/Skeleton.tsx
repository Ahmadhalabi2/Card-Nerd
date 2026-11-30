import type { CSSProperties, ReactNode } from 'react'
import { usePreferences } from '../../context/PreferencesContext'
import './skeleton.css'

/* ═══════════════════════════════════════════════════════════════
   Skeletons — هياكل تحميل بنفس شكل المحتوى الحقيقي
   كل هيكل بيحمل aria-busy ونص مخفي لقارئات الشاشة.
   ═══════════════════════════════════════════════════════════════ */

type Size = number | string

export function Skeleton({
  width = '100%',
  height = 14,
  radius,
  className = '',
  style,
}: {
  width?: Size
  height?: Size
  radius?: Size
  className?: string
  style?: CSSProperties
}) {
  return (
    <span
      className={`sk ${className}`}
      style={{ width, height, borderRadius: radius, ...style }}
      aria-hidden="true"
    />
  )
}

export function SkeletonText({ lines = 3, lastWidth = '60%', gap = 8, height = 12 }: { lines?: number; lastWidth?: Size; gap?: number; height?: number }) {
  return (
    <span className="sk-text" style={{ gap }} aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} height={height} width={i === lines - 1 && lines > 1 ? lastWidth : '100%'} />
      ))}
    </span>
  )
}

/** غلاف بيعلن حالة التحميل لقارئات الشاشة */
export function SkeletonRegion({ label, className = '', children }: { label?: string; className?: string; children: ReactNode }) {
  const { t } = usePreferences()
  return (
    <div className={className} aria-busy="true" aria-live="polite">
      <span className="sr-only">{label ?? t('جارٍ التحميل', 'Loading')}...</span>
      {children}
    </div>
  )
}

/* ───────────── بطاقات الألعاب ───────────── */

export function GameCardSkeleton() {
  return (
    <div className="sk-card">
      <Skeleton className="sk-media" height="auto" radius="var(--r-md)" />
      <div className="sk-card-body">
        <Skeleton width="45%" height={11} />
        <Skeleton width="75%" height={18} />
        <SkeletonText lines={2} lastWidth="80%" />
        <div className="sk-row">
          <Skeleton width={84} height={26} radius="var(--r-pill)" />
          <Skeleton width={74} height={26} radius="var(--r-pill)" />
        </div>
        <Skeleton height={54} radius="var(--r-md)" />
        <div className="sk-row sk-row--fill">
          <Skeleton height={38} radius="var(--r-sm)" />
          <Skeleton height={38} radius="var(--r-sm)" />
        </div>
      </div>
    </div>
  )
}

export function GameGridSkeleton({ count = 8 }: { count?: number }) {
  const { t } = usePreferences()
  return (
    <SkeletonRegion label={t('جارٍ تحميل الألعاب', 'Loading games')} className="sk-grid">
      {Array.from({ length: count }, (_, i) => (
        <GameCardSkeleton key={i} />
      ))}
    </SkeletonRegion>
  )
}

/** هيكل الكاروسيل بالرئيسية: بطاقة بالنص وبطاقات جانبية أصغر */
export function CarouselSkeleton() {
  const { t } = usePreferences()
  return (
    <SkeletonRegion label={t('جارٍ تحميل الألعاب', 'Loading games')} className="sk-carousel">
      <div className="sk-carousel-side sk-carousel-side--far"><GameCardSkeleton /></div>
      <div className="sk-carousel-side"><GameCardSkeleton /></div>
      <div className="sk-carousel-center"><GameCardSkeleton /></div>
      <div className="sk-carousel-side"><GameCardSkeleton /></div>
      <div className="sk-carousel-side sk-carousel-side--far"><GameCardSkeleton /></div>
    </SkeletonRegion>
  )
}

/** هيكل بطاقات التصنيفات بالرئيسية */
function TypeCardSkeleton() {
  return (
    <div className="sk-card sk-type-card">
      <Skeleton width={68} height={68} radius="var(--r-md)" />
      <Skeleton width="55%" height={22} />
      <Skeleton width={64} height={20} radius="var(--r-pill)" />
      <SkeletonText lines={2} lastWidth="70%" />
      <Skeleton width={130} height={36} radius="var(--r-sm)" />
    </div>
  )
}

export function TypesSkeleton() {
  const { t } = usePreferences()
  return (
    <SkeletonRegion label={t('جارٍ تحميل التصنيفات', 'Loading categories')} className="sk-carousel">
      <div className="sk-carousel-side sk-carousel-side--far"><TypeCardSkeleton /></div>
      <div className="sk-carousel-side"><TypeCardSkeleton /></div>
      <div className="sk-carousel-center"><TypeCardSkeleton /></div>
      <div className="sk-carousel-side"><TypeCardSkeleton /></div>
      <div className="sk-carousel-side sk-carousel-side--far"><TypeCardSkeleton /></div>
    </SkeletonRegion>
  )
}

/* ───────────── المقاهي ───────────── */

export function CafeCardSkeleton({ compact = false }: { compact?: boolean }) {
  return (
    <div className="sk-card">
      <Skeleton className="sk-media sk-media--wide" height="auto" radius="var(--r-md)" />
      <div className="sk-card-body">
        <Skeleton width="55%" height={20} />
        <SkeletonText lines={compact ? 1 : 2} lastWidth="70%" />
        <Skeleton width="80%" height={12} />
        <Skeleton width="65%" height={12} />
        <Skeleton width={150} height={38} radius="var(--r-sm)" />
      </div>
    </div>
  )
}

export function CafeGridSkeleton({ count = 6, compact = false, className = 'sk-grid sk-grid--wide' }: { count?: number; compact?: boolean; className?: string }) {
  const { t } = usePreferences()
  return (
    <SkeletonRegion label={t('جارٍ تحميل المقاهي', 'Loading cafés')} className={className}>
      {Array.from({ length: count }, (_, i) => (
        <CafeCardSkeleton key={i} compact={compact} />
      ))}
    </SkeletonRegion>
  )
}

/* ───────────── الجداول والقوائم ───────────── */

export function TableSkeleton({ rows = 6, cols = 5 }: { rows?: number; cols?: number }) {
  const { t } = usePreferences()
  return (
    <SkeletonRegion label={t('جارٍ تحميل البيانات', 'Loading data')} className="sk-table">
      <div className="sk-table-row sk-table-row--head">
        {Array.from({ length: cols }, (_, c) => (
          <Skeleton key={c} height={10} width="55%" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="sk-table-row">
          {Array.from({ length: cols }, (_, c) => (
            <Skeleton key={c} height={c === 2 ? 24 : 13} width={c === 2 ? 86 : `${55 + ((r * 7 + c * 13) % 35)}%`} radius={c === 2 ? 'var(--r-pill)' : undefined} />
          ))}
        </div>
      ))}
    </SkeletonRegion>
  )
}

export function ListSkeleton({ rows = 3, media = false }: { rows?: number; media?: boolean }) {
  return (
    <SkeletonRegion className="sk-list">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="sk-list-item">
          {media && <Skeleton width={64} height={64} radius="var(--r-sm)" />}
          <div className="sk-list-body">
            <Skeleton width="40%" height={15} />
            <Skeleton width="75%" height={12} />
          </div>
          <Skeleton width={70} height={32} radius="var(--r-sm)" />
        </div>
      ))}
    </SkeletonRegion>
  )
}

/* ───────────── صفحات التفاصيل ───────────── */

/** تفاصيل لعبة: معرض + معلومات + أقسام */
export function GameDetailSkeleton() {
  const { t } = usePreferences()
  return (
    <SkeletonRegion label={t('جارٍ تحميل تفاصيل اللعبة', 'Loading game details')} className="sk-detail">
      <div className="sk-detail-head">
        <Skeleton width={150} height={36} radius="var(--r-sm)" />
        <Skeleton width={260} height={40} />
      </div>
      <div className="sk-panel sk-detail-main">
        <div className="sk-detail-gallery">
          <Skeleton className="sk-media" height="auto" radius="var(--r-lg)" />
          <div className="sk-row">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} width={72} height={56} radius="var(--r-sm)" />
            ))}
          </div>
        </div>
        <div className="sk-detail-info">
          <div className="sk-row sk-row--between">
            <Skeleton width={90} height={28} radius="var(--r-pill)" />
            <Skeleton width={60} height={18} />
          </div>
          <Skeleton width="65%" height={34} />
          <SkeletonText lines={3} lastWidth="55%" height={13} />
          <div className="sk-meta-grid">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} height={16} width="80%" />
            ))}
          </div>
          <Skeleton height={110} radius="var(--r-md)" />
          <div className="sk-row sk-row--fill">
            <Skeleton height={50} radius="var(--r-md)" />
            <Skeleton height={50} radius="var(--r-md)" />
          </div>
        </div>
      </div>
      <div className="sk-panel">
        <Skeleton width="35%" height={26} />
        <div className="sk-grid" style={{ marginTop: 20 }}>
          {Array.from({ length: 4 }, (_, i) => (
            <GameCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </SkeletonRegion>
  )
}

/** تفاصيل طلب: عناصر + ملخص */
export function OrderSkeleton() {
  const { t } = usePreferences()
  return (
    <SkeletonRegion label={t('جارٍ تحميل الطلب', 'Loading order')} className="sk-split">
      <div className="sk-panel">
        <Skeleton width={110} height={20} />
        {Array.from({ length: 2 }, (_, i) => (
          <div key={i} className="sk-box">
            <div className="sk-row sk-row--between">
              <div className="sk-text" style={{ gap: 8, width: '55%' }}>
                <Skeleton width="70%" height={16} />
                <Skeleton width="45%" height={12} />
              </div>
              <Skeleton width={80} height={18} />
            </div>
            <div className="sk-steps">
              {Array.from({ length: 6 }, (_, s) => (
                <Skeleton key={s} height={6} radius="var(--r-pill)" />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="sk-panel">
        <Skeleton width={120} height={20} />
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="sk-row sk-row--between">
            <Skeleton width="30%" height={13} />
            <Skeleton width="35%" height={13} />
          </div>
        ))}
      </div>
    </SkeletonRegion>
  )
}

/** صفحة مقهى: معرض + معلومات + ألعاب */
export function CafeDetailSkeleton() {
  const { t } = usePreferences()
  return (
    <SkeletonRegion label={t('جارٍ تحميل المقهى', 'Loading café')} className="sk-stack">
      <div className="sk-split">
        <div className="sk-panel">
          <Skeleton className="sk-media sk-media--wide" height="auto" radius="var(--r-lg)" />
        </div>
        <div className="sk-panel">
          <SkeletonText lines={4} lastWidth="50%" height={13} />
          <Skeleton width="70%" height={13} />
          <Skeleton width="60%" height={13} />
          <Skeleton width="45%" height={13} />
        </div>
      </div>
      <div className="sk-panel">
        <Skeleton width={220} height={22} />
        <ListSkeleton rows={3} media />
      </div>
    </SkeletonRegion>
  )
}

/** هيكل عام لصفحة: عنوان + بطاقة */
export function PageSkeleton() {
  return (
    <SkeletonRegion className="sk-page">
      <Skeleton width={90} height={14} />
      <Skeleton width={280} height={38} />
      <Skeleton width={340} height={14} />
      <div className="sk-panel" style={{ marginTop: 18 }}>
        <SkeletonText lines={5} lastWidth="40%" height={14} gap={14} />
      </div>
    </SkeletonRegion>
  )
}
