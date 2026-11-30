import { useEffect, useRef, type CSSProperties } from 'react'
import './FloatingPieces.css'

export interface Piece {
  src: string
  /** المسافة من بداية السطر (يمين بالعربي، يسار بالإنجليزي) كنسبة من عرض القسم */
  x: number
  /** المسافة من أعلى القسم كنسبة من ارتفاعه */
  y: number
  /** العرض بالبكسل على الشاشات الكبيرة (بيصغر تلقائياً على الأصغر) */
  size: number
  /** العمق 0 (قريبة: واضحة وكبيرة الحركة) → 1 (بعيدة: مغبّشة وباهتة وبطيئة) */
  depth?: number
  rotate?: number
  /** تأخير حركة الطفو (ثواني) حتى ما يتحركوا كلهم سوا */
  delay?: number
  /** إخفاء على الموبايل (الشاشة ضيقة والقطعة بتزاحم المحتوى) */
  desktopOnly?: boolean
  /** مكان بديل على الموبايل (≤640px) لما المكان الأصلي بيغطي النص */
  mx?: number
  my?: number
}

interface Props {
  pieces: Piece[]
  /** حركة خفيفة مع الماوس (عمق 3D). بتنطفي على اللمس وتقليل الحركة */
  parallax?: boolean
}

/**
 * قطع لعب عائمة بعمق: بتنحط ورا محتوى القسم (القسم لازم يكون position: relative).
 * كل قطعة إلها عمق بيحدد الغباش والشفافية وسرعة الطفو وقوة البارالاكس.
 */
export default function FloatingPieces({ pieces, parallax = false }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  // الحركة بتشتغل بس لما القسم ظاهر عالشاشة: القطع اللي برّا الشاشة بتوقف وما بتاكل من أداء السكرول
  useEffect(() => {
    const layer = ref.current
    if (!layer || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      ([entry]) => layer.classList.toggle('is-offscreen', !entry.isIntersecting),
      { rootMargin: '100px 0px' },
    )
    io.observe(layer)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const layer = ref.current
    const host = layer?.parentElement
    if (!parallax || !layer || !host) return
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduce) return

    let frame = 0
    let px = 0
    let py = 0
    const apply = () => {
      frame = 0
      layer.style.setProperty('--px', px.toFixed(3))
      layer.style.setProperty('--py', py.toFixed(3))
    }
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect()
      px = ((e.clientX - r.left) / r.width - 0.5) * 2 // -1..1
      py = ((e.clientY - r.top) / r.height - 0.5) * 2
      if (!frame) frame = requestAnimationFrame(apply)
    }
    const onLeave = () => {
      px = 0
      py = 0
      if (!frame) frame = requestAnimationFrame(apply)
    }
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)
    return () => {
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [parallax])

  return (
    <div ref={ref} className="fp-layer" aria-hidden="true">
      {pieces.map((p, i) => {
        const depth = p.depth ?? 0.3
        const style = {
          '--x': `${p.x}%`,
          '--y': `${p.y}%`,
          '--size': `${p.size}px`,
          '--depth': depth,
          '--rot': `${p.rotate ?? 0}deg`,
          '--delay': `${p.delay ?? i * 0.7}s`,
          ...(p.mx != null && { '--mx': `${p.mx}%` }),
          ...(p.my != null && { '--my': `${p.my}%` }),
        } as CSSProperties
        return (
          <span key={i} className={`fp-piece ${p.desktopOnly ? 'is-desktop-only' : ''}`} style={style}>
            <img src={p.src} alt="" draggable={false} loading="lazy" decoding="async" />
          </span>
        )
      })}
    </div>
  )
}
