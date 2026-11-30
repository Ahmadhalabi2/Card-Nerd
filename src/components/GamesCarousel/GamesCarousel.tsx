import { useState, useEffect, useRef, useCallback } from 'react'
import { CalendarClock, ChevronLeft, ChevronRight, Clock3, Heart, ShoppingBag, Star, Users } from 'lucide-react'
import './GamesCarousel.css'

export interface GameItem {
  icon: string
  image?: string
  title: string
  tag: string
  players: string
  time: string
  age: string
  buy: string
  rent: string
  desc: string
}

interface Props {
  items: GameItem[]
  autoplayDelay?: number
  onRent?: (item: GameItem) => void
  onBuy?: (item: GameItem) => void
}

export default function GamesCarousel({ items, autoplayDelay = 4000, onRent, onBuy }: Props) {
  const [active, setActive] = useState(0)
  const [favs, setFavs] = useState<Set<number>>(new Set())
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

  function toggleFav(i: number, e: React.MouseEvent) {
    e.stopPropagation()
    setFavs(prev => {
      const next = new Set(prev)
      next.has(i) ? next.delete(i) : next.add(i)
      return next
    })
  }

  return (
    <div className="gc-root">
      <div className="gc-stage">
        {items.map((item, i) => {
          const slot = getSlot(i)
          const abs = Math.abs(slot)
          if (abs > 2) return null

          const isActive = slot === 0
          const side = slot < 0 ? 'left' : slot > 0 ? 'right' : 'center'

          return (
            <article
              key={item.title}
              className={`gc-card gc-card--${side} gc-card--depth${abs}`}
              aria-hidden={!isActive}
              onClick={() => !isActive && goTo(i)}
            >
              {/* ── Art area ── */}
              <div className="gc-art">
                <span className="gc-available"><i />متاحة</span>
                <button
                  className={`gc-fav${favs.has(i) ? ' gc-fav--active' : ''}`}
                  aria-label="أضف للمفضلة"
                  onClick={(e) => toggleFav(i, e)}
                >
                  <Heart size={15} fill={favs.has(i) ? 'currentColor' : 'none'} />
                </button>
                {item.image
                  ? <img src={item.image} className="gc-art-img" alt={item.title} />
                  : <span className="gc-emoji">{item.icon}</span>
                }
                <span className="gc-rating"><Star size={11} fill="currentColor" />4.9</span>
              </div>

              {/* ── Content ── */}
              <div className="gc-content">
                <small className="gc-tag">{item.tag}</small>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>

                <div className="gc-meta">
                  <span><Users size={12} />{item.players}</span>
                  <span><Clock3 size={12} />{item.time}</span>
                </div>

                <div className="gc-price">
                  <div>
                    <small>استئجار من</small>
                    <b>{item.rent}</b>
                  </div>
                  <div>
                    <small>شراء</small>
                    <b>{item.buy}</b>
                  </div>
                </div>

                <div className="gc-actions">
                  <button
                    className="gc-btn-secondary"
                    onClick={(e) => { e.stopPropagation(); onBuy?.(item) }}
                  >
                    <ShoppingBag size={12} />اشتري
                  </button>
                  <button
                    className="gc-btn-primary"
                    onClick={(e) => { e.stopPropagation(); onRent?.(item) }}
                  >
                    <CalendarClock size={12} />استأجر
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>

      {/* ── Controls: arrow · dots · arrow ── */}
      <div className="gc-controls">
        <button className="gc-arrow" onClick={() => goTo(active - 1)} aria-label="اللعبة السابقة">
          <ChevronRight size={17} />
        </button>

        <div className="gc-dots" role="tablist">
          {items.map((item, i) => (
            <button
              key={item.title}
              className={`gc-dot${i === active ? ' gc-dot--active' : ''}`}
              onClick={() => goTo(i)}
              role="tab"
              aria-selected={i === active}
              aria-label={`لعبة ${i + 1}`}
            />
          ))}
        </div>

        <button className="gc-arrow" onClick={() => goTo(active + 1)} aria-label="اللعبة التالية">
          <ChevronLeft size={17} />
        </button>
      </div>
    </div>
  )
}
