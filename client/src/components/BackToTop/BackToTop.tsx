import { useEffect, useState } from 'react'
import { ArrowUp } from '@phosphor-icons/react'
import { usePreferences } from '../../context/PreferencesContext'
import './BackToTop.css'

const SHOW_AFTER = 400 // بكسل
// الحلقة على حافة الزر بالضبط: نصف القطر = 26 - نص سماكة الخط (3/2)
const RING_RADIUS = 24.5
const RING_LENGTH = 2 * Math.PI * RING_RADIUS

/** زر رجوع لأعلى الصفحة: بيظهر بعد النزول، وحلقته بتبيّن قديش وصل المستخدم بالصفحة. */
export default function BackToTop() {
  const [visible, setVisible] = useState(false)
  const [progress, setProgress] = useState(0)
  const { t } = usePreferences()

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const y = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      setVisible(y > SHOW_AFTER)
      setProgress(max > 0 ? Math.min(1, y / max) : 0)
    }
    // تحديث مرة وحدة بكل frame مهما كتر حدث السكرول
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  const scrollUp = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <button
      type="button"
      className={`back-to-top ${visible ? 'is-visible' : ''}`}
      onClick={scrollUp}
      aria-label={t('الرجوع لأعلى الصفحة', 'Back to top')}
      title={t('لأعلى الصفحة', 'Back to top')}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
    >
      <svg className="back-to-top-ring" viewBox="0 0 52 52" aria-hidden="true">
        <circle className="back-to-top-track" cx="26" cy="26" r={RING_RADIUS} />
        <circle
          className="back-to-top-progress"
          cx="26"
          cy="26"
          r={RING_RADIUS}
          strokeDasharray={RING_LENGTH}
          strokeDashoffset={RING_LENGTH * (1 - progress)}
          style={{ opacity: progress > 0.005 ? 1 : 0 }}
        />
      </svg>
      <ArrowUp className="back-to-top-icon" size={20} weight="bold" aria-hidden="true" />
    </button>
  )
}
