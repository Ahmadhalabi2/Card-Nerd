import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { Check } from '@phosphor-icons/react'
import { usePreferences } from '../../context/PreferencesContext'
import './StepsJourney.css'

export interface JourneyStep {
  title: string
  desc: string
  icon: ReactNode
}

interface Props {
  steps: JourneyStep[]
  /** مدة كل خطوة بالتشغيل التلقائي (ms) */
  stepDuration?: number
}

// مواقع نقاط النرد على شبكة 3×3 لكل وجه (1..6)
const PIPS: Record<number, number[]> = {
  1: [5],
  2: [3, 7],
  3: [3, 5, 7],
  4: [1, 3, 7, 9],
  5: [1, 3, 5, 7, 9],
  6: [1, 3, 4, 6, 7, 9],
}

// ── المسار الموجي (بالبكسل الحقيقي حسب عرض المسار، بلا تمطيط) ──
const WAVELENGTH = 120 // طول الموجة المطلوب تقريباً (px)
const AMP = 8 // ارتفاع الموجة (px)
const TRACK_H = 34 // ارتفاع منطقة المسار (px)
const MOVE_MS = 800 // مدة انتقال النرد بين خطوتين

/**
 * موجة جيبية بتقطع خط النص عند كل خطوة بالضبط (عدد صحيح من الموجات بين كل خطوتين)،
 * فالنقاط قاعدة على الخط. منرسمها من اليمين لليسار لأن التقدّم بالعربي من اليمين.
 */
function buildWave(width: number, segments: number) {
  const mid = TRACK_H / 2
  const segW = width / segments
  const waves = Math.max(1, Math.round(segW / WAVELENGTH))
  const half = segW / waves / 2
  const c = half * 0.3642 // نقاط تحكم Bézier لتقريب نص موجة جيبية
  const peak = AMP * 1.27
  let d = `M ${width} ${mid}`
  for (let k = 0; k < segments * waves * 2; k++) {
    const x = width - k * half
    const y = k % 2 === 0 ? mid - peak : mid + peak
    d += ` C ${x - c} ${y} ${x - half + c} ${y} ${x - half} ${mid}`
  }
  return d
}

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * رحلة الخطوات: النرد بيتدحرج لحاله بين الخطوات لما القسم يبيّن على الشاشة.
 * - شغّال دايماً (ما في إيقاف/تشغيل من المستخدم).
 * - الضغط على أي خطوة بينقل النرد لعندها وبيكمّل التشغيل من هناك.
 * - الأسهم بالكيبورد بتتنقّل بين الخطوات. مع تقليل الحركة النرد بينقل فوراً بلا أنيميشن.
 */
export default function StepsJourney({ steps, stepDuration = 3400 }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [active, setActive] = useState(0)
  const [inView, setInView] = useState(false)
  const startedRef = useRef(false)
  const { t, language } = usePreferences()

  // شغّال دايماً طول ما القسم ظاهر على الشاشة (بلا إيقاف من المستخدم)
  const playing = inView
  const last = steps.length - 1

  // ── المسار: قياس العرض، رسم الموجة، وتحريك النرد عليها ──
  const trackRef = useRef<HTMLDivElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const fillRef = useRef<SVGPathElement>(null)
  const dieRef = useRef<HTMLSpanElement>(null)
  const progressRef = useRef(0) // 0..1 على طول الموجة
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const wave = useMemo(() => (width > 0 ? buildWave(width, Math.max(1, last)) : ''), [width, last])

  /** بيحط النرد على نقطة من الموجة وبيعبّي المسار لحدها (بنفس الفريم، فما في أي فرق بينهم) */
  const place = useCallback((p: number) => {
    const path = pathRef.current
    const die = dieRef.current
    if (!path || !die) return
    const at = path.getPointAtLength(p * path.getTotalLength())
    die.style.transform = `translate(${at.x}px, ${at.y}px) translate(-50%, -50%)`
    if (fillRef.current) fillRef.current.style.strokeDashoffset = String(1 - p)
    progressRef.current = p
  }, [])

  // بعد أي رسم جديد للموجة (تغيير حجم الشاشة) منرجّع النرد لمكانه بلا حركة
  useLayoutEffect(() => {
    if (wave) place(progressRef.current)
  }, [wave, place])

  // تغيّرت الخطوة: النرد بيمشي على الموجة نفسها لحد الخطوة الجديدة
  useEffect(() => {
    if (!wave) return
    const from = progressRef.current
    const to = active / Math.max(1, last)
    if (from === to) return place(to)
    if (prefersReducedMotion()) return place(to)
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / MOVE_MS)
      place(from + (to - from) * easeInOutCubic(t))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active, last, wave, place])

  // مراقبة ظهور القسم: أول مرة بيبيّن، منبلّش من الخطوة الأولى
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting)
        if (entry.isIntersecting && !startedRef.current) {
          startedRef.current = true
          setActive(0)
        }
      },
      { threshold: 0.45 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // التقدّم التلقائي: مؤقت لكل خطوة، بينعاد تشغيله مع كل تغيير
  useEffect(() => {
    if (!playing) return
    const t = window.setTimeout(() => setActive((s) => (s >= last ? 0 : s + 1)), stepDuration)
    return () => window.clearTimeout(t)
  }, [playing, active, last, stepDuration])

  const go = useCallback((i: number, focus = false) => {
    setActive(i)
    if (focus) cardRefs.current[i]?.focus()
  }, [])

  // الأسهم: بالعربي (RTL) السهم اليسار = الخطوة الجاية، وبالإنجليزي (LTR) السهم اليمين
  const onKeyDown = (e: KeyboardEvent) => {
    const fwd = language === 'ar' ? 1 : -1
    const next = { ArrowLeft: fwd, ArrowRight: -fwd, ArrowDown: 1, ArrowUp: -1 }[e.key]
    if (e.key === 'Home') go(0, true)
    else if (e.key === 'End') go(last, true)
    else if (next) go(Math.min(last, Math.max(0, active + next)), true)
    else return
    e.preventDefault()
  }

  const style = {
    '--step': active,
    '--steps': last,
    '--n': steps.length,
    '--sj-dur': `${stepDuration}ms`,
  } as CSSProperties

  return (
    <div
      ref={rootRef}
      className={`sj ${playing ? 'is-playing' : 'is-paused'}`}
      style={style}
    >
      {/* المسار + النرد (مرسوم من اليمين لليسار؛ dir-flip بيقلبه بالإنجليزي) */}
      <div ref={trackRef} className={`sj-track dir-flip ${wave ? 'is-ready' : ''}`} aria-hidden="true">
        {wave && (
          <svg className="sj-wave" viewBox={`0 0 ${width} ${TRACK_H}`} width={width} height={TRACK_H}>
            <defs>
              <linearGradient id="sj-wave-grad" gradientUnits="userSpaceOnUse" x1={width} y1="0" x2="0" y2="0">
                <stop offset="0" stopColor="var(--orange)" />
                <stop offset="0.5" stopColor="#C27D93" />
                <stop offset="1" stopColor="#6C66C4" />
              </linearGradient>
            </defs>
            <path ref={pathRef} className="sj-wave-base" d={wave} />
            {/* الجزء المقطوع: نفس الموجة، بتنكشف لحد النرد (JS بيحدّث dashoffset مع كل فريم) */}
            <path ref={fillRef} className="sj-wave-fill" d={wave} pathLength={1} />
          </svg>
        )}
        {steps.map((_, i) => (
          <span key={i} className={`sj-node ${i <= active ? 'is-reached' : ''}`} style={{ '--i': i } as CSSProperties} />
        ))}
        <span ref={dieRef} className="sj-die">
          {/* key بيعيد تشغيل حركة الدحرجة مع كل خطوة */}
          <span className="sj-die-face" key={active}>
            {Array.from({ length: 9 }, (_, k) => (
              <i key={k} className={PIPS[Math.min(active + 1, 6)].includes(k + 1) ? 'on' : ''} />
            ))}
          </span>
        </span>
      </div>

      {/* الكروت */}
      <ol className="sj-grid" onKeyDown={onKeyDown}>
        {steps.map((step, i) => {
          const state = i === active ? 'is-active' : i < active ? 'is-done' : ''
          return (
            <li key={step.title}>
              <button
                ref={(el) => {
                  cardRefs.current[i] = el
                }}
                type="button"
                className={`sj-card ${state}`}
                onClick={() => go(i)}
                aria-current={i === active ? 'step' : undefined}
                tabIndex={i === active ? 0 : -1}
              >
                <span className="sj-card-head">
                  <span className="sj-icon" aria-hidden="true">
                    {step.icon}
                  </span>
                  <span className="sj-num" aria-hidden="true">
                    {i < active ? <Check size={14} weight="bold" /> : String(i + 1).padStart(2, '0')}
                  </span>
                </span>
                <h3>
                  <span className="sr-only">{t(`الخطوة ${i + 1}: `, `Step ${i + 1}: `)}</span>
                  {step.title}
                </h3>
                <p>{step.desc}</p>
                {/* عدّاد الوقت للخطوة الجاية */}
                <span className="sj-timer dir-flip" aria-hidden="true">
                  {i === active && <i key={active} />}
                </span>
              </button>
            </li>
          )
        })}
      </ol>

      <div className="sj-controls">
        <span className="sj-counter" aria-live="polite">
          {t('الخطوة', 'Step')} <b>{active + 1}</b> {t('من', 'of')} {steps.length}
        </span>
      </div>
    </div>
  )
}
