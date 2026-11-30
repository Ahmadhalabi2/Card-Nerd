import { useEffect, useState } from 'react'
import { usePreferences } from '../../context/PreferencesContext'
import './PageLoader.css'

const SHOW_DELAY = 200 // ms: إذا الصفحة وصلت أسرع من هيك ما منبيّن اللودر أبداً (بدون رمشة)

/**
 * شاشة تحميل الصفحات: بتظهر كـ fallback للـ Suspense لما تتحمّل صفحة لأول مرة.
 */
export default function PageLoader({ label }: { label?: string }) {
  const { t } = usePreferences()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const t = window.setTimeout(() => setVisible(true), SHOW_DELAY)
    return () => window.clearTimeout(t)
  }, [])

  return (
    <main className={`page-loader ${visible ? 'is-visible' : ''}`} role="status" aria-live="polite" aria-busy="true">
      <span className="page-loader-bar" aria-hidden="true" />

      <div className="page-loader-stage" aria-hidden="true">
        <span className="page-loader-die">
          <i />
          <i />
          <i />
        </span>
        <span className="page-loader-shadow" />
      </div>

      <p className="page-loader-label">{label ?? t('عم نجهّز اللمة…', 'Setting up the game night…')}</p>
    </main>
  )
}
