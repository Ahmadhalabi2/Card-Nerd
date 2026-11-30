import { useState, useEffect, useRef, useCallback } from 'react'
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import './TypesCarousel.css'

export interface TypeItem {
  icon: string
  name: string
  desc: string
  tone: 'orange' | 'blue' | 'yellow' | 'green' | 'purple' | 'muted'
  to?: string
}

interface Props {
  items: TypeItem[]
  autoplayDelay?: number
}

export default function TypesCarousel({ items, autoplayDelay = 3600 }: Props) {
  const [active, setActive] = useState(0)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const count = items.length

  const goTo = useCallback(
    (index: number) => setActive(((index % count) + count) % count),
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

  function getSlot(i: number): number {
    let diff = i - active
    if (diff > Math.floor(count / 2)) diff -= count
    if (diff < -Math.floor(count / 2)) diff += count
    return diff
  }

  return (
    <div className="tyc-root">

      {/* ── Floating background decor ── */}
      <span className="tyc-decor tyc-decor--dice-left"  aria-hidden="true">🎲</span>
      <span className="tyc-decor tyc-decor--dice-right" aria-hidden="true">🎲</span>
      <span className="tyc-decor tyc-decor--cards-left" aria-hidden="true">🃏</span>
      <span className="tyc-decor tyc-decor--cards-right"aria-hidden="true">🃏</span>

      {/* ── Stage ── */}
      <div className="tyc-stage">
        {items.map((item, i) => {
          const slot = getSlot(i)
          const abs  = Math.abs(slot)
          if (abs > 2) return null

          const isActive = slot === 0
          const side = slot < 0 ? 'left' : slot > 0 ? 'right' : 'center'

          return (
            <div
              key={item.name}
              className={`tyc-card tyc-card--${side} tyc-card--depth${abs}`}
              aria-hidden={!isActive}
              onClick={() => !isActive && goTo(i)}
            >
              {/* icon box */}
              <span className={`tyc-icon tyc-icon--${item.tone}`}>
                {item.icon}
              </span>

              <b className="tyc-name">{item.name}</b>
              <p className="tyc-desc">{item.desc}</p>

              <a
                className="tyc-cta"
                href={item.to ?? '#games'}
                onClick={e => !isActive && e.preventDefault()}
              >
                تصفح الألعاب <ArrowLeft size={12} />
              </a>
            </div>
          )
        })}
      </div>

      {/* ── Controls ── */}
      <div className="tyc-controls">
        <button className="tyc-arrow" onClick={() => goTo(active - 1)} aria-label="السابق">
          <ChevronRight size={17} />
        </button>

        <div className="tyc-dots" role="tablist">
          {items.map((item, i) => (
            <button
              key={item.name}
              className={`tyc-dot${i === active ? ' tyc-dot--active' : ''}`}
              onClick={() => goTo(i)}
              role="tab"
              aria-selected={i === active}
              aria-label={`تصنيف ${i + 1}`}
            />
          ))}
        </div>

        <button className="tyc-arrow" onClick={() => goTo(active + 1)} aria-label="التالي">
          <ChevronLeft size={17} />
        </button>
      </div>
    </div>
  )
}
