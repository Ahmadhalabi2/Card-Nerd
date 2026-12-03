import { Link } from 'react-router-dom'
import {
  ArrowLeft, Campfire, Cards, Coffee, DiceFive, DiceThree, House,
} from '@phosphor-icons/react'
import './NotFound.css'
import { usePageMeta } from '../../lib/usePageMeta'
import { usePreferences } from '../../context/PreferencesContext'

interface NotFoundProps {
  title?: string
  message?: string
  back?: { to: string; label: string }
}

export default function NotFound(props: NotFoundProps) {
  const { t } = usePreferences()
  const title =
    props.title ??
    t('يبدو إنو النرد وقع برا الطاولة… أو هالخدمة لسا عم تتجهّز!', 'Looks like the dice rolled off the table… or this page is still loading up!')
  const message =
    props.message ??
    t(
      'قسم الاشتراكات حالياً قيد التجهيز لتقدملكم تجربة وأحلى فريبة. بس ما مكتبة الألعاب وحجوزات المقاهي جاهزين لسهرتك هلأ!',
      'The subscriptions section is being prepped to give you an even better experience soon. But our game library and café bookings are ready for your night right now!',
    )
  usePageMeta(t('الصفحة مش موجودة', 'Page not found'), undefined, { noindex: true })

  return (
    <main className="nf-page">
      <div className="nf-board">

        {/* أيقونتا الزوايا */}
        <span className="nf-corner nf-corner--tl" aria-hidden="true">
          <Campfire size={18} weight="duotone" />
        </span>
        <span className="nf-corner nf-corner--tr" aria-hidden="true">
          <Cards size={18} weight="duotone" />
        </span>

        {/* بادج علوي */}
        <div className="nf-top-badge">
          <DiceThree size={14} weight="fill" aria-hidden="true" />
          {t('قسم الاشتراكات قيد التجهيز حالياً', 'Subscriptions section coming soon')}
        </div>

        {/* كود 404 */}
        <div className="nf-code" aria-label={t('خطأ 404', 'Error 404')} role="img" dir="ltr">
          <span className="nf-code-4 nf-code-4--gold">4</span>
          <span className="nf-code-dice" aria-hidden="true">
            <i /><i /><i />
          </span>
          <span className="nf-code-4 nf-code-4--orange">4</span>
        </div>

        {/* بادج "ارمي النرد" */}
        <div className="nf-roll-badge">
          <DiceFive size={13} weight="fill" aria-hidden="true" />
          {t('ارمي النرد 🎲', 'Roll the dice 🎲')}
        </div>

        {/* نص التلميح (toast style) */}
        <div className="nf-hint" aria-live="polite">
          {t('طلعتك رقم 4! العدد المثالي للاعبين! شريكك ناطرك عالطاولة', 'You rolled a 4! The perfect player count! Your partner is waiting at the table')}
        </div>

        {/* عنوان ووصف */}
        <h1 className="nf-title">{title}</h1>
        <p className="nf-desc">{message}</p>

        {/* الأزرار */}
        <div className="nf-actions">
          <Link to="/" className="ghost-btn nf-btn-ghost">
            <House size={15} aria-hidden="true" />
            {t('رجعني رئيسية', 'Take me home')}
          </Link>
          <Link to="/games" className="primary-btn nf-btn-primary">
            <DiceFive size={15} aria-hidden="true" />
            {t('استكشف الألعاب', 'Explore games')}
          </Link>
          <Link to="/cafes" className="ghost-btn nf-btn-ghost">
            <Coffee size={15} aria-hidden="true" />
            {t('احجز بمقهى', 'Book a café')}
            <ArrowLeft size={13} aria-hidden="true" className="dir-flip" />
          </Link>
        </div>

      </div>
    </main>
  )
}
