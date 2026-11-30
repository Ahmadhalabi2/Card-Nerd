import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, DiceFive, House } from '@phosphor-icons/react'

import imgCard from '../../assets/images/Container.svg'
import imgCardPurple from '../../assets/images/Container (11).svg'
import imgDiceSm from '../../assets/images/Group (4).svg'
import './NotFound.css'
import { usePageMeta } from '../../lib/usePageMeta'
import { usePreferences } from '../../context/PreferencesContext'

interface NotFoundProps {
  /** العنوان الكبير */
  title?: string
  /** السطر التوضيحي تحت العنوان */
  message?: string
  /** الزر الثاني (افتراضياً: تصفّح الألعاب) */
  back?: { to: string; label: string }
}

/** صفحة 404: أي مسار مش معروف بيوصل لهون، وكمان صفحات التفاصيل لما العنصر ما يكون موجود. */
export default function NotFound(props: NotFoundProps) {
  const { t } = usePreferences()
  const title = props.title ?? t('يبدو إن النرد وقف على رقم غلط!', 'Looks like the dice landed on the wrong number!')
  const message =
    props.message ??
    t(
      'الصفحة اللي عم تدوّر عليها مش موجودة، أو انتقلت لمكان تاني. ولا يهمّك، اللمة لسا ما خلصت.',
      "The page you're looking for doesn't exist or has moved. No worries, the fun isn't over yet.",
    )
  const back = props.back ?? { to: '/games', label: t('تصفّح الألعاب', 'Browse games') }
  usePageMeta(t('الصفحة مش موجودة', 'Page not found'), undefined, { noindex: true })

  return (
    <main className="nf-page">
      <img src={imgCard} className="nf-decor nf-card-1" alt="" aria-hidden="true" />
      <img src={imgCardPurple} className="nf-decor nf-card-2" alt="" aria-hidden="true" />
      <img src={imgDiceSm} className="nf-decor nf-dice-sm" alt="" aria-hidden="true" />

      <div className="nf-content container">
        {/* الصفر نرد: الرقم بيقرا 404 بالاتجاهين */}
        <div className="nf-code" aria-label={t('خطأ 404', 'Error 404')} role="img" dir="ltr">
          <span aria-hidden="true">4</span>
          <span className="nf-code-dice" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span aria-hidden="true">4</span>
        </div>

        <span className="eyebrow nf-eyebrow">{t('الصفحة مش موجودة', 'Page not found')}</span>
        <h1>{title}</h1>
        <p>{message}</p>

        <div className="nf-actions">
          <Link to="/" className="primary-btn">
            <House size={16} aria-hidden="true" />
            {t('الرجوع للرئيسية', 'Back to home')}
          </Link>
          <Link to={back.to} className="ghost-btn">
            <DiceFive size={16} aria-hidden="true" />
            {back.label}
            <ArrowLeft size={14} aria-hidden="true" className="dir-flip" />
          </Link>
        </div>
      </div>
    </main>
  )
}
