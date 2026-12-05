import type { ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { ArrowsClockwise, CircleNotch, Warning } from '@phosphor-icons/react'
import { useAuth } from '../../context/AuthContext'
import { errorMessage } from '../../lib/api'
import { usePreferences } from '../../context/PreferencesContext'
import { PageSkeleton } from './Skeleton'
import './ui.css'

export function PageShell({
  eyebrow,
  title,
  subtitle,
  actions,
  children,
  narrow = false,
  className = '',
}: {
  eyebrow?: string
  title: string
  subtitle?: ReactNode
  actions?: ReactNode
  children: ReactNode
  narrow?: boolean
  className?: string
}) {
  return (
    <main className={`ui-page ${narrow ? 'ui-page--narrow' : ''} ${className}`.trim()}>
      <header className="ui-page-head">
        <div>
          {eyebrow && <span className="ui-eyebrow">{eyebrow}</span>}
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {actions && <div className="ui-page-actions">{actions}</div>}
      </header>
      {children}
    </main>
  )
}

export function Loader({ label }: { label?: string }) {
  const { t } = usePreferences()
  return (
    <div className="ui-state" role="status">
      <CircleNotch className="ui-spin" size={26} />
      <p>{label ?? t('جارٍ التحميل...', 'Loading...')}</p>
    </div>
  )
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const { t } = usePreferences()
  return (
    <div className="ui-state ui-state--error" role="alert">
      <Warning size={26} />
      <p>{errorMessage(error)}</p>
      {onRetry && (
        <button type="button" className="ui-btn ui-btn--ghost" onClick={onRetry}>
          <ArrowsClockwise size={14} /> {t('إعادة المحاولة', 'Try again')}
        </button>
      )}
    </div>
  )
}

export function EmptyState({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="ui-state">
      {icon}
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {action}
    </div>
  )
}

export function FormError({ message }: { message?: string | null }) {
  if (!message) return null
  return (
    <p className="ui-form-error" role="alert">
      <Warning size={14} /> {message}
    </p>
  )
}

/** يحمي المسار: لازم جلسة، واختيارياً لازم دور أدمن. */
export function RequireAuth({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { user, loading, isAdmin } = useAuth()
  const { t } = usePreferences()
  const location = useLocation()

  if (loading) return <main className="ui-page"><PageSkeleton /></main>
  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/login?next=${next}`} replace />
  }
  if (admin && !isAdmin) {
    return (
      <main className="ui-page">
        <EmptyState
          icon={<Warning size={28} />}
          title={t('هالصفحة للمسؤولين فقط', 'This page is for admins only')}
          action={<Link className="ui-btn" to="/">{t('العودة للرئيسية', 'Back to home')}</Link>}
        />
      </main>
    )
  }
  return <>{children}</>
}

export function Pagination({ page, total, limit, onChange }: { page: number; total: number; limit: number; onChange: (p: number) => void }) {
  const { t } = usePreferences()
  const pages = Math.max(1, Math.ceil(total / limit))
  if (pages <= 1) return null

  function go(p: number) {
    onChange(p)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  return (
    <nav className="ui-pagination" aria-label={t('الصفحات', 'Pagination')}>
      <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" disabled={page <= 1} onClick={() => go(page - 1)}>
        {t('السابق', 'Previous')}
      </button>
      <span>
        {t('صفحة', 'Page')} <b>{page}</b> {t('من', 'of')} <b>{pages}</b>
      </span>
      <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" disabled={page >= pages} onClick={() => go(page + 1)}>
        {t('التالي', 'Next')}
      </button>
    </nav>
  )
}

export function StatusBadge({ tone = 'neutral', children }: { tone?: 'neutral' | 'gold' | 'success' | 'danger' | 'info'; children: ReactNode }) {
  return <span className={`ui-badge ui-badge--${tone}`}>{children}</span>
}
