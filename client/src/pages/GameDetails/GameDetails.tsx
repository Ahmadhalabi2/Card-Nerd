import { useId, useState, type FormEvent } from 'react'
import {
  ArrowLeft, ArrowRight, Cake, CalendarCheck, Clock3, FileText, Gauge, Heart,
  MessageCircle, Pencil, PlayCircle, Send, ShoppingBag, Sparkles, Star, Truck, Users,
} from 'lucide-react'
import './GameDetails.css'

/* ───────────────────────── Types ───────────────────────── */

export interface GameImage {
  src: string
  alt: string
}

export interface GameDetailsData {
  id: string
  title: string
  category: string
  rating: number                 // 0..5
  description: string
  players: string                // مثال: "5-10 لاعبين"
  duration: string               // مثال: "30 دقيقة"
  difficulty: string             // مثال: "سهل"
  age: string                    // مثال: "+12 سنة"
  contents: string[]             // محتويات العلبة
  manualUrl?: string
  videoUrl?: string
  videoLength?: string           // مثال: "02:50"
  buyPrice: number
  rentPricePerDay: number
  rentMaxDays: number
  deliveryNote?: string
  available: boolean
  images: GameImage[]            // أول صورة = الصورة الرئيسية
}

export interface GameReview {
  id: string
  author: string
  date: string                   // نص جاهز للعرض، مثال: "2026-11-21"
  rating: number
  text: string
}

export interface RelatedGame {
  id: string
  title: string
  category: string
  description: string
  image: string
  rating: number
  players: string
  duration: string
  buyPrice: number
  rentPricePerDay: number
  available: boolean
}

export interface ReviewDraft {
  author: string
  rating: number
  text: string
}

export interface GameDetailsProps {
  game: GameDetailsData
  reviews: GameReview[]
  related?: RelatedGame[]
  favoriteIds?: readonly string[]
  cartCount?: number
  onBack?: () => void
  onOpenCart?: () => void
  onToggleFavorite?: (gameId: string) => void
  onBuy?: (gameId: string) => void
  onRent?: (gameId: string) => void
  onOpenGame?: (gameId: string) => void
  onBrowseAll?: () => void
  /** ارمِ خطأ (throw) إذا فشل الإرسال ليظهر للمستخدم */
  onSubmitReview?: (draft: ReviewDraft) => void | Promise<void>
}

/* ───────────────────────── Helpers ───────────────────────── */

const formatPrice = (n: number) => n.toLocaleString('en-US')

function Stars({ value, size = 14 }: { value: number; size?: number }) {
  const full = Math.round(value)
  return (
    <span className="gd-stars" role="img" aria-label={`التقييم ${value} من 5`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} size={size} className={i < full ? 'on' : 'off'} fill="currentColor" aria-hidden="true" />
      ))}
    </span>
  )
}

/* ───────────────────────── Related card ───────────────────────── */

interface RelatedCardProps {
  game: RelatedGame
  isFavorite: boolean
  onToggleFavorite?: (id: string) => void
  onBuy?: (id: string) => void
  onRent?: (id: string) => void
  onOpen?: (id: string) => void
}

function RelatedCard({ game, isFavorite, onToggleFavorite, onBuy, onRent, onOpen }: RelatedCardProps) {
  return (
    <article className="gd-rcard">
      <div className="gd-rcard-pic">
        <img src={game.image} alt="" loading="lazy" decoding="async" width={272} height={137} />
        <span className={`gd-avail ${game.available ? '' : 'off'}`}>
          <i aria-hidden="true" />
          {game.available ? 'متاحة' : 'مؤجّرة'}
        </span>
        <button
          type="button"
          className="gd-rcard-fav"
          aria-label={`إضافة ${game.title} للمفضلة`}
          aria-pressed={isFavorite}
          onClick={() => onToggleFavorite?.(game.id)}
        >
          <Heart size={13} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
        <span className="gd-rcard-rate">
          {game.rating} <Star size={11} fill="currentColor" aria-hidden="true" />
        </span>
      </div>

      <p className="gd-rcard-tag">{game.category}</p>
      <h3>
        <button type="button" className="gd-rcard-title" onClick={() => onOpen?.(game.id)}>
          {game.title}
        </button>
      </h3>
      <p className="gd-rcard-desc">{game.description}</p>

      <div className="gd-rcard-chips">
        <span><Clock3 size={12} aria-hidden="true" /> {game.duration}</span>
        <span><Users size={12} aria-hidden="true" /> {game.players}</span>
      </div>

      <div className="gd-rcard-price">
        <div className="rent">
          <small>استئجار من</small>
          <b>{formatPrice(game.rentPricePerDay)} ل.س /يوم</b>
        </div>
        <div>
          <small>شراء بـ</small>
          <b>{formatPrice(game.buyPrice)} ل.س</b>
        </div>
      </div>

      <div className="gd-rcard-actions">
        <button type="button" className="gd-btn gd-btn--gold" disabled={!game.available} onClick={() => onRent?.(game.id)}>
          <CalendarCheck size={13} aria-hidden="true" /> استأجر
        </button>
        <button type="button" className="gd-btn gd-btn--dark" onClick={() => onBuy?.(game.id)}>
          <ShoppingBag size={13} aria-hidden="true" /> اشتري
        </button>
      </div>
    </article>
  )
}

/* ───────────────────────── Page body ───────────────────────── */

export default function GameDetails({
  game,
  reviews,
  related = [],
  favoriteIds = [],
  cartCount = 0,
  onBack,
  onOpenCart,
  onToggleFavorite,
  onBuy,
  onRent,
  onOpenGame,
  onBrowseAll,
  onSubmitReview,
}: GameDetailsProps) {
  const uid = useId()
  const [activeImage, setActiveImage] = useState(0)
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({})

  const [author, setAuthor] = useState('')
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [errors, setErrors] = useState<{ author?: string; text?: string; submit?: string }>({})
  const [submitting, setSubmitting] = useState(false)

  const isFavorite = favoriteIds.includes(game.id)
  const current = game.images[activeImage] ?? game.images[0]
  const mainBroken = current ? brokenImages[current.src] : true

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const next: typeof errors = {}
    if (author.trim().length < 2) next.author = 'اكتب اسمك (حرفين على الأقل).'
    if (text.trim().length < 5) next.text = 'اكتب تعليقاً من 5 أحرف على الأقل.'
    setErrors(next)
    if (next.author || next.text) return

    setSubmitting(true)
    try {
      await onSubmitReview?.({ author: author.trim(), rating, text: text.trim() })
      setAuthor('')
      setText('')
      setRating(5)
    } catch {
      setErrors({ submit: 'تعذّر نشر التعليق، جرّب مرة ثانية.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="gd-page">
      <div className="gd-wrap">

        {/* ── رأس الصفحة ── */}
        <div className="gd-back-row">
          <button type="button" className="gd-back" onClick={onBack}>
            العودة إلى الألعاب <ArrowRight size={13} aria-hidden="true" />
          </button>
        </div>

        <div className="gd-title-row">
          <h1>تفاصيل اللعبة</h1>
          <div className="gd-title-tools">
            <button type="button" className="gd-icon-btn" aria-label="المفضلة" onClick={() => onToggleFavorite?.(game.id)} aria-pressed={isFavorite}>
              <Heart size={16} fill={isFavorite ? 'currentColor' : 'none'} />
            </button>
            <button type="button" className="gd-icon-btn" aria-label={`السلة، ${cartCount} عناصر`} onClick={onOpenCart}>
              <ShoppingBag size={16} />
              {cartCount > 0 && <span className="gd-badge">{cartCount}</span>}
            </button>
          </div>
        </div>

        {/* ══════════ بطاقة اللعبة ══════════ */}
        <section className="gd-card gd-main" aria-labelledby={`${uid}-title`}>

          {/* المعرض */}
          <div className="gd-gallery">
            <div className="gd-gallery-main">
              {current && !mainBroken ? (
                <img
                  src={current.src}
                  alt={current.alt}
                  onError={() => setBrokenImages((p) => ({ ...p, [current.src]: true }))}
                />
              ) : (
                <div className="gd-gallery-fallback" aria-hidden="true">🎲</div>
              )}
              <button
                type="button"
                className="gd-gallery-fav"
                aria-label="إضافة للمفضلة"
                aria-pressed={isFavorite}
                onClick={() => onToggleFavorite?.(game.id)}
              >
                <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
              </button>
            </div>

            {game.images.length > 1 && (
              <div className="gd-thumbs" role="group" aria-label="صور اللعبة">
                {game.images.map((img, i) => (
                  <button
                    type="button"
                    key={img.src}
                    className={`gd-thumb ${i === activeImage ? 'active' : ''}`}
                    aria-label={`عرض الصورة ${i + 1}`}
                    aria-pressed={i === activeImage}
                    onClick={() => setActiveImage(i)}
                  >
                    <img src={img.src} alt="" loading="lazy" decoding="async" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* المعلومات */}
          <div className="gd-info">
            <div className="gd-info-top">
              <span className="gd-chip-cat">{game.category}</span>
              <span className="gd-rating-num">
                {game.rating} / 5 <Star size={14} fill="currentColor" aria-hidden="true" />
              </span>
            </div>

            <h2 id={`${uid}-title`}>{game.title}</h2>
            <p className="gd-desc">{game.description}</p>

            <dl className="gd-meta">
              <div><dt><Users size={14} aria-hidden="true" /> عدد اللاعبين:</dt><dd>{game.players}</dd></div>
              <div><dt><Clock3 size={14} aria-hidden="true" /> مدة اللعب:</dt><dd>{game.duration}</dd></div>
              <div><dt><Gauge size={14} aria-hidden="true" /> الصعوبة:</dt><dd>{game.difficulty}</dd></div>
              <div><dt><Cake size={14} aria-hidden="true" /> العمر:</dt><dd>{game.age}</dd></div>
            </dl>

            {game.contents.length > 0 && (
              <div className="gd-contents">
                <h3>محتويات العلبة:</h3>
                <ul>
                  {game.contents.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            )}

            {(game.manualUrl || game.videoUrl) && (
              <div className="gd-links">
                {game.manualUrl && (
                  <a className="gd-pill-link" href={game.manualUrl} target="_blank" rel="noopener noreferrer">
                    <FileText size={14} aria-hidden="true" /> تحميل كتيب اللعبة
                  </a>
                )}
                {game.videoUrl && (
                  <a className="gd-pill-link" href={game.videoUrl} target="_blank" rel="noopener noreferrer">
                    <PlayCircle size={14} aria-hidden="true" /> مشاهدة فيديو طريقة اللعبة
                    {game.videoLength ? ` (${game.videoLength})` : ''}
                  </a>
                )}
              </div>
            )}

            <div className="gd-price-box">
              <div className="gd-price-row">
                <span>سعر الشراء الدائم:</span>
                <b className="gold">{formatPrice(game.buyPrice)} ل.س</b>
              </div>
              <div className="gd-price-row">
                <span>سعر الإيجار اليومي (حتى {game.rentMaxDays} أيام):</span>
                <b>{formatPrice(game.rentPricePerDay)} ل.س / يوم</b>
              </div>
              {game.deliveryNote && (
                <p className="gd-delivery"><Truck size={13} aria-hidden="true" /> {game.deliveryNote}</p>
              )}
            </div>

            <div className="gd-actions">
              <button type="button" className="gd-btn gd-btn--gold gd-btn--lg" disabled={!game.available} onClick={() => onRent?.(game.id)}>
                <CalendarCheck size={16} aria-hidden="true" /> إيجار ({formatPrice(game.rentPricePerDay)} ل.س/يوم)
              </button>
              <button type="button" className="gd-btn gd-btn--dark gd-btn--lg" onClick={() => onBuy?.(game.id)}>
                <ShoppingBag size={16} aria-hidden="true" /> شراء ({formatPrice(game.buyPrice)} ل.س)
              </button>
            </div>
            {!game.available && <p className="gd-unavail">هذه اللعبة مؤجّرة حالياً، بتقدر تشتريها أو تختار لعبة ثانية.</p>}
          </div>
        </section>

        {/* ══════════ التعليقات ══════════ */}
        <section className="gd-card gd-reviews" aria-labelledby={`${uid}-reviews`}>
          <header className="gd-sec-head">
            <div>
              <p className="gd-sec-tag gd-sec-tag--pink"><MessageCircle size={13} aria-hidden="true" /> تجارب اللاعبين</p>
              <h2 id={`${uid}-reviews`} className="gd-sec-title gd-sec-title--purple">
                آراء وتعليقات اللاعبين حول «{game.title}»
              </h2>
            </div>
            <span className="gd-count"><MessageCircle size={13} aria-hidden="true" /> {reviews.length} تعليق</span>
          </header>

          <div className="gd-reviews-grid">
            <form className="gd-form" onSubmit={handleSubmit} noValidate>
              <h3><Pencil size={15} aria-hidden="true" /> شاركنا رأيك وتجربتك</h3>

              <label htmlFor={`${uid}-name`}>اسمك</label>
              <input
                id={`${uid}-name`}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                autoComplete="name"
                maxLength={40}
                aria-invalid={!!errors.author}
                aria-describedby={errors.author ? `${uid}-name-err` : undefined}
              />
              {errors.author && <p className="gd-error" id={`${uid}-name-err`} role="alert">{errors.author}</p>}

              <span className="gd-label" id={`${uid}-rating`}>تقييمك للعبة</span>
              <div className="gd-rate-input" role="radiogroup" aria-labelledby={`${uid}-rating`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    type="button"
                    key={n}
                    role="radio"
                    aria-checked={rating === n}
                    aria-label={`${n} من 5`}
                    className={n <= rating ? 'on' : ''}
                    onClick={() => setRating(n)}
                  >
                    <Star size={26} fill="currentColor" aria-hidden="true" />
                  </button>
                ))}
              </div>

              <label htmlFor={`${uid}-text`}>تعليقك عن اللعبة</label>
              <textarea
                id={`${uid}-text`}
                rows={4}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="احكيلنا كيف كانت السهرة مع هاللعبة..."
                maxLength={500}
                aria-invalid={!!errors.text}
                aria-describedby={errors.text ? `${uid}-text-err` : undefined}
              />
              {errors.text && <p className="gd-error" id={`${uid}-text-err`} role="alert">{errors.text}</p>}
              {errors.submit && <p className="gd-error" role="alert">{errors.submit}</p>}

              <button type="submit" className="gd-btn gd-btn--gold gd-btn--lg" disabled={submitting}>
                <Send size={14} aria-hidden="true" /> {submitting ? 'جارٍ النشر...' : 'نشر التعليق'}
              </button>
            </form>

            <div className="gd-review-list" aria-live="polite">
              {reviews.length === 0 && <p className="gd-empty">كن أول من يشاركنا رأيه بهاللعبة!</p>}
              {reviews.map((r) => (
                <article className="gd-review" key={r.id}>
                  <span className="gd-avatar" aria-hidden="true">{r.author.trim().charAt(0)}</span>
                  <div className="gd-review-head">
                    <b>{r.author}</b>
                    <time>{r.date}</time>
                  </div>
                  <Stars value={r.rating} size={12} />
                  <p>{r.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ اقتراحات ══════════ */}
        {related.length > 0 && (
          <section className="gd-card gd-related" aria-labelledby={`${uid}-related`}>
            <header className="gd-sec-head">
              <div>
                <p className="gd-sec-tag"><Sparkles size={13} aria-hidden="true" /> اقتراحات على نفس الجو</p>
                <h2 id={`${uid}-related`} className="gd-sec-title">إذا ما عجبتك، في هدول ألعاب تانية بتشبهها!</h2>
                <p className="gd-sec-sub">اخترنالك ألعاب قريبة من أجواء «{game.title}» وتصنيف {game.category}.</p>
              </div>
              <button type="button" className="gd-btn gd-btn--dark gd-browse" onClick={onBrowseAll}>
                تصفح كل الألعاب <ArrowLeft size={13} aria-hidden="true" />
              </button>
            </header>

            <div className="gd-related-grid">
              {related.map((g) => (
                <RelatedCard
                  key={g.id}
                  game={g}
                  isFavorite={favoriteIds.includes(g.id)}
                  onToggleFavorite={onToggleFavorite}
                  onBuy={onBuy}
                  onRent={onRent}
                  onOpen={onOpenGame}
                />
              ))}
            </div>
          </section>
        )}

      </div>
    </main>
  )
}