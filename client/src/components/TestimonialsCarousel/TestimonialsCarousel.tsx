import { useState, useEffect, useRef, useCallback } from 'react'
import { usePreferences } from '../../context/PreferencesContext'
import './TestimonialsCarousel.css'

interface Testimonial {
  name: string
  initials: string
  game: string
  text: string
  stars?: number
}

interface Props {
  items: Testimonial[]
  autoplayDelay?: number
}

export default function TestimonialsCarousel({ items, autoplayDelay = 3800 }: Props) {
  const { t } = usePreferences()
  const [active, setActive] = useState(0)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const count = items.length

  const goTo = useCallback(
    (index: number) => {
      setActive(((index % count) + count) % count)
    },
    [count],
  )

  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => goTo(active + 1), autoplayDelay)
  }, [active, autoplayDelay, goTo])

  useEffect(() => {
    resetTimer()
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [resetTimer])

  /* position each card relative to active */
  function getSlot(i: number): number {
    let diff = i - active
    if (diff > Math.floor(count / 2)) diff -= count
    if (diff < -Math.floor(count / 2)) diff += count
    return diff
  }

  return (
    <div className="tc-root">
      <div className="tc-stage" aria-label={t('شهادات العملاء', 'Customer testimonials')}>
        {items.map((item, i) => {
          const slot = getSlot(i)
          const abs = Math.abs(slot)
          if (abs > 2) return null

          const isActive = slot === 0
          const side = slot < 0 ? 'left' : slot > 0 ? 'right' : 'center'

          return (
            <article
              key={item.name}
              className={`tc-card tc-card--${side} tc-card--depth${abs}`}
              aria-hidden={!isActive}
              onClick={() => !isActive && goTo(i)}
            >
              {/* diamond accent */}
              <span className="tc-diamond" aria-hidden="true">◆</span>

              {/* top row */}
              <div className="tc-top">
                <div className="tc-stars">{'★'.repeat(item.stars ?? 5)}</div>
                <div className="tc-person">
                  <span className="tc-name">{item.name}</span>
                  <span className="tc-avatar">{item.initials}</span>
                </div>
              </div>

              {/* quote */}
              <p className="tc-quote">"{item.text}"</p>

              {/* bottom */}
              <div className="tc-bottom">
                <small className="tc-role-label">{t('تجربة لاعب', 'Player review')}</small>
                {isActive && (
                  <span className="tc-game-badge">
                    <span className="tc-badge-dot">◆</span>
                    {item.game}
                  </span>
                )}
              </div>
            </article>
          )
        })}
      </div>

      {/* prev / next invisible hit areas on the sides */}
      <button className="tc-nav tc-nav--prev" onClick={() => goTo(active - 1)} aria-label={t('الرأي السابق', 'Previous review')} />
      <button className="tc-nav tc-nav--next" onClick={() => goTo(active + 1)} aria-label={t('الرأي التالي', 'Next review')} />

      {/* dots */}
      <div className="tc-dots" role="tablist">
        {items.map((item, i) => (
          <button
            key={item.name}
            className={`tc-dot${i === active ? ' tc-dot--active' : ''}`}
            onClick={() => goTo(i)}
            role="tab"
            aria-selected={i === active}
            aria-label={t(`رأي ${i + 1}`, `Review ${i + 1}`)}
          />
        ))}
      </div>
    </div>
  )
}
