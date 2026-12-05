import { NavLink } from 'react-router-dom'
import { CreditCard, GameController, Receipt, Shapes, SquaresFour, Storefront, TrendUp } from '@phosphor-icons/react'
import { usePreferences } from '../../context/PreferencesContext'
import { useAdminPending } from '../../lib/useAdminPending'
import './AdminDashboard.css'
import './admin-theme.css'

/** تبويبات لوحة التحكم المشتركة بين كل صفحات الإدارة */
export default function AdminNav() {
  const { t } = usePreferences()
  const pending = useAdminPending()
  const tabs = [
    { to: '/admin',            end: true,  Icon: SquaresFour,    label: t('نظرة عامة', 'Overview')   },
    { to: '/admin/games',      end: false, Icon: GameController, label: t('الألعاب',   'Games')      },
    { to: '/admin/cafes',      end: false, Icon: Storefront,     label: t('المقاهي',   'Cafés')      },
    { to: '/admin/orders',     end: false, Icon: Receipt,        label: t('الطلبات',   'Orders'),        badge: pending?.orders        },
    { to: '/admin/subscriptions', end: false, Icon: CreditCard,  label: t('الاشتراكات', 'Subscriptions'), badge: pending?.subscriptions },
    { to: '/admin/cafe-applications', end: false, Icon: TrendUp,  label: t('طلبات المقاهي', 'Cafe Applications'), badge: pending?.cafe_applications },
    { to: '/admin/categories', end: false, Icon: Shapes,         label: t('التصنيفات', 'Categories') },
  ]
  return (
    <nav className="adm-tabs" aria-label={t('أقسام لوحة التحكم', 'Dashboard sections')}>
      {tabs.map(({ to, end, Icon, label, badge }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => `adm-tab ${isActive ? 'is-active' : ''}`}
        >
          {({ isActive }) => (
            <>
              <Icon size={18} weight={isActive ? 'fill' : 'regular'} aria-hidden="true" />
              {label}
              {!!badge && (
                <span className="adm-tab-badge" aria-label={t(`${badge} معلّق`, `${badge} pending`)}>
                  {badge > 99 ? '99+' : badge}
                </span>
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}