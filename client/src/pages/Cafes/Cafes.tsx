import { Link } from 'react-router-dom'
import { ArrowLeft, Clock, Coffee, MapPin, Phone } from '@phosphor-icons/react'
import { EmptyState, ErrorState, PageShell } from '../../components/ui/ui'
import { CafeGridSkeleton } from '../../components/ui/Skeleton'
import { cafesApi } from '../../lib/endpoints'
import type { Cafe } from '../../lib/types'
import { useAsync } from '../../lib/useAsync'
import './Cafes.css'
import { usePageMeta } from '../../lib/usePageMeta'
import { tr } from '../../lib/i18n'
import { usePreferences } from '../../context/PreferencesContext'

export const cafeHours = (c: Pick<Cafe, 'opens_at' | 'closes_at'>) =>
  tr(`يومياً من ${c.opens_at} حتى ${c.closes_at}`, `Daily, ${c.opens_at} to ${c.closes_at}`)

export default function Cafes() {
  const { t } = usePreferences()
  usePageMeta(
    t('المقاهي الشريكة', 'Partner cafés'),
    t(
      'مقاهي شركائنا عندها مكتبة من ألعاب كرت ونرد جاهزة. شوف ألعاب كل مقهى قبل ما تروح.',
      'Our partner cafés have a ready library of Kart W Nard games. Check out each café\'s games before you go.',
    ),
  )
  const { data, error, loading, reload } = useAsync((signal) => cafesApi.list(signal), [])
  const cafes = data?.filter((c) => c.status === 'ACTIVE') ?? []

  return (
    <PageShell
      eyebrow={t('وين بتلاقي ألعابنا؟', 'Where to find our games')}
      title={t('مقاهي شركائنا', 'Our partner cafés')}
      subtitle={t('جرّب ألعاب كرت ونرد مع فنجان قهوة ولمّة حلوة.', 'Try Kart W Nard games over a cup of coffee with great company.')}
    >
      {loading && !data ? (
        <CafeGridSkeleton count={6} />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : cafes.length === 0 ? (
        <EmptyState icon={<Coffee size={28} />} title={t('ما في مقاهي حالياً', 'No cafés yet')} text={t('رح نضيف مقاهي شريكة قريباً.', "We'll be adding partner cafés soon.")} />
      ) : (
        <div className="cafe-grid">
          {cafes.map((cafe) => (
            <article key={cafe.id} className="cafe-card">
              <Link to={`/cafes/${cafe.id}`} className="cafe-card-photo" tabIndex={-1} aria-hidden="true">
                {cafe.primary_image_url ? <img src={cafe.primary_image_url} alt="" loading="lazy" /> : <Coffee size={42} />}
              </Link>
              <div className="cafe-card-body">
                <h2>
                  <Link to={`/cafes/${cafe.id}`}>{cafe.name}</Link>
                </h2>
                <p className="cafe-card-desc">{cafe.description}</p>
                <ul className="cafe-meta">
                  <li><Clock size={14} /> {cafeHours(cafe)}</li>
                  <li><MapPin size={14} /> {cafe.address}</li>
                  <li><Phone size={14} /> <span dir="ltr">{cafe.phone}</span></li>
                </ul>
                <Link to={`/cafes/${cafe.id}`} className="ui-btn ui-btn--sm">
                  {t('اكتشف ألعاب المكان', "Explore this café's games")} <ArrowLeft size={14} className="dir-flip" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </PageShell>
  )
}
