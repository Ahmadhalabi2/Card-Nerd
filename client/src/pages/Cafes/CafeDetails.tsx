import { type FormEvent, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CaretDown, MapPin } from '@phosphor-icons/react'
import { ErrorState } from '../../components/ui/ui'
import { CafeDetailSkeleton } from '../../components/ui/Skeleton'
import { cafesApi } from '../../lib/endpoints'
import { gameImage, playersLabel } from '../../lib/format'
import { useAsync } from '../../lib/useAsync'
import { ApiError } from '../../lib/api'
import NotFound from '../NotFound/NotFound'
import { usePageMeta } from '../../lib/usePageMeta'
import { usePreferences } from '../../context/PreferencesContext'
import DatePicker from '../../components/ui/DatePicker'
import './Cafes.css'

const TIME_SLOTS = ['04:00 عصراً', '06:00 مساءً', '08:00 مساءً', '10:00 ليلاً']

/** رقم حجز عشوائي للعرض */
function genBookingId() {
  return `BK-${Math.floor(1000 + Math.random() * 9000)}`
}

export default function CafeDetails() {
  const { id = '' } = useParams()
  const { data: cafe, error, loading, reload } = useAsync((signal) => cafesApi.get(id, signal), [id])
  const { t } = usePreferences()

  usePageMeta(
    cafe?.name ?? t('المقهى', 'Café'),
    cafe
      ? t(
          `${cafe.name}: ${cafe.description ?? ''} شوف ألعاب المقهى على كرت ونرد.`,
          `${cafe.name}: ${cafe.description ?? ''} See this café's games on Kart W Nard.`,
        ).slice(0, 160)
      : undefined,
  )

  if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
    return (
      <NotFound
        title={t('ما لقينا هالمقهى!', "We couldn't find this café!")}
        message={t(
          'يمكن ما عاد شريك معنا أو الرابط غلط. شوف باقي المقاهي اللي عندها ألعابنا.',
          'It may no longer be a partner, or the link is wrong. Check out the other cafés that have our games.',
        )}
        back={{ to: '/cafes', label: t('كل المقاهي', 'All cafés') }}
      />
    )
  }

  return (
    <div className="cd-page">
      <div className="cd-back-row">
        <Link to="/cafes" className="cd-back-link">
          <ArrowLeft size={14} className="dir-flip" />
          {t('الرجوع لكل المقاهي', 'Back to all cafés')}
        </Link>
      </div>

      {loading && !cafe ? (
        <CafeDetailSkeleton />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : cafe ? (
        <div className="cd-layout" dir="rtl">
          {/* يمين: معلومات + ألعاب */}
          <aside className="cd-info">
            <div className="cd-info-card">
              <span className="cd-location-badge">
                <MapPin size={12} weight="fill" /> {cafe.address}
              </span>
              <h1 className="cd-cafe-name">{cafe.name}</h1>
              <p className="cd-cafe-hours">
                {t(
                  `يومياً ${cafe.opens_at} صباحاً - ${cafe.closes_at} ليلاً`,
                  `Daily ${cafe.opens_at} AM - ${cafe.closes_at} PM`,
                )}
                {cafe.games.length > 0 && (
                  <>
                    <span className="cd-tables-sep"> • </span>
                    <span className="cd-tables-badge">
                      {t(`${cafe.games.length} طاولة`, `${cafe.games.length} tables`)}
                    </span>
                  </>
                )}
              </p>
            </div>

            {cafe.description && <p className="cd-cafe-desc">{cafe.description}</p>}

            {cafe.games.length > 0 && (
              <div className="cd-games-section">
                <h2 className="cd-games-title">
                  {t('مكتبة الألعاب المتاحة بهذا المقهى:', 'Games library available at this café:')}
                </h2>
                <div className="cd-games-grid">
                  {cafe.games.map((g: any) => (
                    <Link key={g.id} to={`/games/${g.id}`} className="cd-game-item">
                      <img src={gameImage(g.primary_image_url)} alt={g.name} loading="lazy" />
                      <div className="cd-game-info">
                        <span className="cd-game-name">{g.name}</span>
                        <span className="cd-game-players">{playersLabel(g.min_players, g.max_players)}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>

          {/* يسار: نموذج الحجز */}
          <BookingForm cafe={cafe} />
        </div>
      ) : null}
    </div>
  )
}

/* ══════════════════════════════════════════
   Custom Dropdown
══════════════════════════════════════════ */
interface DropdownOption { value: string; label: string }

function Dropdown({
  options,
  value,
  onChange,
  placeholder,
}: {
  options: DropdownOption[]
  value: string
  onChange: (v: string) => void
  placeholder: string
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const selected = options.find((o) => o.value === value)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <div className="cd-dropdown" ref={ref}>
      <button
        type="button"
        className={`cd-dropdown-btn${open ? ' open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className={selected ? '' : 'cd-dropdown-placeholder'}>
          {selected ? selected.label : placeholder}
        </span>
        <CaretDown size={14} weight="bold" className={`cd-dropdown-caret${open ? ' flipped' : ''}`} />
      </button>

      {open && (
        <ul className="cd-dropdown-list" role="listbox">
          {options.map((o) => (
            <li
              key={o.value}
              role="option"
              aria-selected={o.value === value}
              className={`cd-dropdown-item${o.value === value ? ' active' : ''}`}
              onMouseDown={() => { onChange(o.value); setOpen(false) }}
            >
              {o.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/* ══════════════════════════════════════════
   نموذج الحجز
══════════════════════════════════════════ */
interface BookingConfirm {
  bookingId: string
  cafeName: string
  gameName: string
  date: string
  slot: string
  players: number
  name: string
}

function BookingForm({ cafe }: { cafe: Awaited<ReturnType<typeof cafesApi.get>> }) {
  const { t } = usePreferences()
  const [selectedGame, setSelectedGame] = useState('')
  const [players, setPlayers] = useState(4)
  const [date, setDate] = useState('')
  const [slot, setSlot] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [confirm, setConfirm] = useState<BookingConfirm | null>(null)

  const activeGames = cafe.games.filter((g: any) => g.status === 'ACTIVE')
  const today = new Date().toISOString().split('T')[0]

  const gameOptions: DropdownOption[] = activeGames.map((g: any) => ({
    value: String(g.id),
    label: `${g.name} (${playersLabel(g.min_players, g.max_players)})`,
  }))

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!selectedGame || !date || !slot || !name || !phone) return
    const gameName = cafe.games.find((g: any) => String(g.id) === selectedGame)?.name ?? selectedGame

    // انتقال لصفحة التأكيد
    // حفظ الحجز بـ localStorage
    const booking = {
      id: genBookingId(),
      cafeName: cafe.name,
      gameName,
      players,
      date,
      slot,
      name,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    }
    const existing = JSON.parse(localStorage.getItem('kart-cafe-bookings') ?? '[]')
    localStorage.setItem('kart-cafe-bookings', JSON.stringify([booking, ...existing]))

    setConfirm({ bookingId: booking.id, cafeName: cafe.name, gameName, date, slot, players, name })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  if (confirm) {
    return <BookingConfirmation confirm={confirm} onReset={() => { setConfirm(null); setSelectedGame(''); setDate(''); setSlot(''); setName(''); setPhone('') }} />
  }

  return (
    <form className="cd-booking-form" onSubmit={handleSubmit} noValidate>
      <p className="cd-booking-eyebrow">{t('حجز فوري ومجاني', 'Free instant booking')}</p>
      <h2 className="cd-booking-title">
        {t(`احجز لعبتك بـ مقهى ${cafe.name}`, `Book a game at ${cafe.name}`)}
      </h2>

      {/* 1. اللعبة */}
      <div className="cd-field">
        <label className="cd-label">{t('1. اختار اللعبة المتوفرة', '1. Choose an available game')} *</label>
        <Dropdown options={gameOptions} value={selectedGame} onChange={setSelectedGame}
          placeholder={t('-- اختر لعبة --', '-- Choose a game --')} />
      </div>

      {/* 2 + 3 */}
      <div className="cd-field-row">
        <div className="cd-field">
          <label className="cd-label" htmlFor="cd-players">{t('2. عدد اللاعبين', '2. Players')} *</label>
          <input id="cd-players" className="cd-input" type="number" min={1} max={20}
            value={players} onChange={(e) => setPlayers(Number(e.target.value))} required />
        </div>
        <div className="cd-field">
          <label className="cd-label" htmlFor="cd-date">{t('3. تاريخ الحجز', '3. Booking date')} *</label>
          <DatePicker id="cd-date" value={date} onChange={setDate} min={today}
            placeholder={t('اختر تاريخ', 'Pick a date')} />
        </div>
      </div>

      {/* 4. الوقت */}
      <div className="cd-field">
        <span className="cd-label">{t('4. الوقت المتاح', '4. Available time')} *</span>
        <div className="cd-slots">
          {TIME_SLOTS.map((s) => (
            <button key={s} type="button"
              className={`cd-slot${slot === s ? ' selected' : ''}`}
              onClick={() => setSlot(s)} aria-pressed={slot === s}>
              <span className={`cd-slot-dot${slot === s ? ' on' : ''}`} />
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* 5 + 6 */}
      <div className="cd-field-row">
        <div className="cd-field">
          <label className="cd-label" htmlFor="cd-name">{t('5. اسمك الكامل', '5. Full name')} *</label>
          <input id="cd-name" className="cd-input" type="text"
            placeholder={t('ليث الشامي', 'Your name')}
            value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="cd-field">
          <label className="cd-label" htmlFor="cd-phone">{t('6. رقم الموبايل', '6. Mobile')} *</label>
          <input id="cd-phone" className="cd-input" type="tel" dir="ltr"
            placeholder="0933 123 456"
            value={phone} onChange={(e) => setPhone(e.target.value)} required />
        </div>
      </div>

      <button type="submit" className="cd-submit-btn"
        disabled={!selectedGame || !date || !slot || !name || !phone}>
        {t('تأكيد حجز اللعبة بالمقهى ✅', 'Confirm game booking ✅')}
      </button>
    </form>
  )
}

/* ══════════════════════════════════════════
   صفحة تأكيد الحجز
══════════════════════════════════════════ */
function BookingConfirmation({ confirm, onReset }: { confirm: BookingConfirm; onReset: () => void }) {
  const { t } = usePreferences()

  return (
    <div className="cd-booking-form cd-confirm">
      {/* أيقونة + عنوان */}
      <div className="cd-confirm-top">
        <div className="cd-confirm-check">✅</div>
        <h2 className="cd-confirm-title">{t('تم تأكيد حجزك بالمقهى!', 'Your café booking is confirmed!')}</h2>
        <p className="cd-confirm-sub">
          {t(
            'فرج هالبطاقة لموظف المقهى عند الوصول وروح تلاقي لعبتك جاهزة عالطاولة.',
            'Show this card to café staff on arrival — your game will be ready at the table.',
          )}
        </p>
      </div>

      {/* بطاقة التفاصيل */}
      <div className="cd-confirm-card">
        <div className="cd-confirm-row">
          <span className="cd-confirm-label">{t('رقم الحجز:', 'Booking #:')}</span>
          <span className="cd-confirm-val cd-confirm-id">{confirm.bookingId}</span>
        </div>
        <div className="cd-confirm-row">
          <span className="cd-confirm-label">{t('المقهى:', 'Café:')}</span>
          <span className="cd-confirm-val">{confirm.cafeName}</span>
        </div>
        <div className="cd-confirm-row">
          <span className="cd-confirm-label">{t('اللعبة المحجوزة:', 'Game:')}</span>
          <span className="cd-confirm-val">{confirm.gameName}</span>
        </div>
        <div className="cd-confirm-row">
          <span className="cd-confirm-label">{t('التاريخ والوقت:', 'Date & time:')}</span>
          <span className="cd-confirm-val">{confirm.date} | {confirm.slot}</span>
        </div>
        <div className="cd-confirm-row">
          <span className="cd-confirm-label">{t('عدد اللاعبين:', 'Players:')}</span>
          <span className="cd-confirm-val">{confirm.players} {t('أشخاص', 'people')}</span>
        </div>
        <div className="cd-confirm-row">
          <span className="cd-confirm-label">{t('الاسم:', 'Name:')}</span>
          <span className="cd-confirm-val">{confirm.name}</span>
        </div>
      </div>

      {/* أزرار */}
      <div className="cd-confirm-actions">
        <Link to="/account" className="cd-confirm-btn-primary">
          {t('عرض حجوزاتي بحسابي', 'View my bookings')}
        </Link>
        <button type="button" className="cd-confirm-btn-ghost" onClick={() => { onReset(); window.scrollTo({ top: 0, behavior: 'instant' }) }}>
          {t('احجز لعبة ثانية', 'Book another game')}
        </button>
      </div>
    </div>
  )
}
