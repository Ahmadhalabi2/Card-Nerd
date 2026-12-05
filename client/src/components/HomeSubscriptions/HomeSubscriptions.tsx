import { Link } from 'react-router-dom'
import { ArrowLeft, CalendarCheck, CheckCircle, Coffee, Crown } from '@phosphor-icons/react'
import { Skeleton } from '../ui/Skeleton'
import { usePreferences } from '../../context/PreferencesContext'
import { packagesApi } from '../../lib/endpoints'
import { formatPrice } from '../../lib/format'
import type { Package } from '../../lib/types'
import { useAsync } from '../../lib/useAsync'
import './HomeSubscriptions.css'

/** قسم «اشتراكاتنا» بالرئيسية: باقات الأفراد من السيرفر + رابط لصفحة الاشتراكات (أفراد ومقاهي) */
export default function HomeSubscriptions() {
  const { t } = usePreferences()
  const packages = useAsync((signal) => packagesApi.list('B2C', signal), [])
  const plans: Package[] = Array.isArray(packages.data) ? packages.data : []

  // لو تعذّر التحميل أو ما في باقات: منخفي القسم بدل ما نعرض خطأ بالصفحة الرئيسية
  if (!packages.loading && plans.length === 0) return null

  // الباقة الوسط (أو الأعلى بالألعاب إذا اثنتين) هي «الأكتر طلباً»
  const popular = plans.length >= 3 ? plans[Math.floor(plans.length / 2)].id : null

  return (
    <section className="section hs-section" id="subscriptions" aria-labelledby="hs-title">
      <div className="container">
        <div className="section-heading">
          <span className="eyebrow">
            <CalendarCheck size={12} aria-hidden="true" />
            {t('اشتراكاتنا', 'Our subscriptions')}
          </span>
          <h2 id="hs-title">{t('اشترك مرة… وكل أسبوع لعبة جديدة!', 'Subscribe once… a new game every week!')}</h2>
          <p>
            {t(
              'اختار باقتك واستلم ألعاب جديدة كل أسبوع لحد بابك، مع تبديل مجاني وتوصيل واستلام مجاني.',
              'Pick your plan and get new games at your door every week, with free swaps and free delivery & pickup.',
            )}
          </p>
        </div>

        {packages.loading && plans.length === 0 ? (
          <div className="hs-grid" aria-busy="true">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} height={330} radius={20} />
            ))}
          </div>
        ) : (
          <ul className="hs-grid">
            {plans.map((p) => (
              <li key={p.id} className={`hs-card ${p.id === popular ? 'is-popular' : ''}`}>
                {p.id === popular && (
                  <span className="hs-badge">
                    <Crown size={12} weight="fill" aria-hidden="true" /> {t('الأكتر طلباً', 'Most popular')}
                  </span>
                )}
                <h3 className="hs-name">{p.name}</h3>
                <p className="hs-games">
                  {t(
                    `${p.games_per_week} ${p.games_per_week === 1 ? 'لعبة' : 'ألعاب'} أسبوعياً`,
                    `${p.games_per_week} ${p.games_per_week === 1 ? 'game' : 'games'} per week`,
                  )}
                </p>
                <p className="hs-price">
                  <b>{formatPrice(p.monthly_price)}</b>
                  <span>{t('لمدة شهر (4 توصيلات)', 'for a month (4 deliveries)')}</span>
                </p>
                <ul className="hs-features">
                  <li>
                    <CheckCircle size={16} weight="fill" aria-hidden="true" />
                    {t('تبديل مجاني كل أسبوع', 'Free weekly swap')}
                  </li>
                  <li>
                    <CheckCircle size={16} weight="fill" aria-hidden="true" />
                    {t('توصيل واستلام مجاني', 'Free delivery & pickup')}
                  </li>
                  <li>
                    <CheckCircle size={16} weight="fill" aria-hidden="true" />
                    {t('دفع عند التوصيل', 'Pay on delivery')}
                  </li>
                </ul>
                <Link className={p.id === popular ? 'primary-btn hs-cta' : 'ghost-btn hs-cta'} to="/subscriptions">
                  {t('اختار هالباقة', 'Choose this plan')}
                  <ArrowLeft size={15} aria-hidden="true" className="dir-flip" />
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="section-more hs-more">
          <Link to="/subscriptions">
            {t('شوف كل الاشتراكات', 'See all subscriptions')}
            <ArrowLeft size={15} aria-hidden="true" className="dir-flip" />
          </Link>
          <span className="hs-cafe-note">
            <Coffee size={14} aria-hidden="true" />
            {t('عندك مقهى؟ في باقات خاصة للمقاهي كمان.', 'Own a café? We have café plans too.')}
          </span>
        </div>
      </div>
    </section>
  )
}
