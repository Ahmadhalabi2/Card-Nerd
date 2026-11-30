import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Clock, Coffee, MapPin, Phone } from '@phosphor-icons/react'
import { EmptyState, ErrorState, PageShell, StatusBadge } from '../../components/ui/ui'
import { CafeDetailSkeleton } from '../../components/ui/Skeleton'
import { cafesApi } from '../../lib/endpoints'
import { availability, durationLabel, formatPrice, gameImage, playersLabel } from '../../lib/format'
import { useAsync } from '../../lib/useAsync'
import { cafeHours } from './Cafes'
import { ApiError } from '../../lib/api'
import NotFound from '../NotFound/NotFound'
import { usePageMeta } from '../../lib/usePageMeta'
import { usePreferences } from '../../context/PreferencesContext'
import './Cafes.css'

export default function CafeDetails() {
  const { id = '' } = useParams()
  const { data: cafe, error, loading, reload } = useAsync((signal) => cafesApi.get(id, signal), [id])
  const [active, setActive] = useState(0)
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
        message={t('يمكن ما عاد شريك معنا أو الرابط غلط. شوف باقي المقاهي اللي عندها ألعابنا.', "It may no longer be a partner, or the link is wrong. Check out the other cafés that have our games.")}
        back={{ to: '/cafes', label: t('كل المقاهي', 'All cafés') }}
      />
    )
  }

  const images = cafe?.media.filter((m) => m.media_type === 'IMAGE') ?? []
  const current = images[active] ?? images[0]

  return (
    <PageShell
      eyebrow={t('مقاهي شركائنا', 'Our partner cafés')}
      title={cafe?.name ?? t('المقهى', 'Café')}
      actions={<Link className="ui-btn ui-btn--ghost" to="/cafes"><ArrowRight size={15} className="dir-flip" /> {t('كل المقاهي', 'All cafés')}</Link>}
    >
      {loading && !cafe ? (
        <CafeDetailSkeleton />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : cafe ? (
        <>
          <div className="ui-grid-2">
            <section className="ui-card cafe-gallery">
              <div className="cafe-gallery-main">
                {current ? <img src={current.url} alt={cafe.name} /> : <Coffee size={56} />}
              </div>
              {images.length > 1 && (
                <div className="cafe-thumbs">
                  {images.map((img, i) => (
                    <button key={img.id} type="button" className={i === active ? 'active' : ''} onClick={() => setActive(i)} aria-label={t(`الصورة ${i + 1}`, `Photo ${i + 1}`)}>
                      <img src={img.url} alt="" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </section>

            <aside className="ui-card">
              <h2>{t('عن المقهى', 'About the café')}</h2>
              {cafe.status !== 'ACTIVE' && <StatusBadge tone="danger">{t('مغلق مؤقتاً', 'Temporarily closed')}</StatusBadge>}
              <p className="cafe-card-desc" style={{ WebkitLineClamp: 'unset' }}>{cafe.description}</p>
              <ul className="cafe-meta">
                <li><Clock size={14} /> {cafeHours(cafe)}</li>
                <li><MapPin size={14} /> {cafe.address}</li>
                <li><Phone size={14} /> <a href={`tel:${cafe.phone}`} dir="ltr">{cafe.phone}</a></li>
              </ul>
            </aside>
          </div>

          <section className="ui-card" aria-labelledby="cafe-games">
            <h2 id="cafe-games">{t('ألعاب متوفرة بالمقهى', 'Games available at this café')} ({cafe.games.length})</h2>
            {cafe.games.length === 0 ? (
              <EmptyState title={t('ما في ألعاب مسجّلة لهالمقهى بعد', 'No games listed for this café yet')} />
            ) : (
              <div className="cafe-games">
                {cafe.games.map((g) => {
                  const a = availability(g)
                  return (
                    <Link key={g.id} to={`/games/${g.id}`} className="cafe-game">
                      <img src={gameImage(g.primary_image_url)} alt="" loading="lazy" />
                      <div>
                        <b>{g.name}</b>
                        <small>{playersLabel(g.min_players, g.max_players)} · {durationLabel(g.play_duration_minutes)}</small>
                        <small>{t('إيجار', 'Rent')} {formatPrice(g.rental_price_per_day)} / {t('يوم', 'day')}</small>
                        <StatusBadge tone={a.available ? 'success' : 'danger'}>{a.label}</StatusBadge>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </section>
        </>
      ) : null}
    </PageShell>
  )
}
