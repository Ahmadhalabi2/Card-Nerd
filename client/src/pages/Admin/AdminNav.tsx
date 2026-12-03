import { NavLink } from 'react-router-dom'
import { ChartBar, Coffee, Package, PuzzlePiece, Tag } from '@phosphor-icons/react'
import { usePreferences } from '../../context/PreferencesContext'
import './AdminDashboard.css'

/** تبويبات لوحة التحكم المشتركة بين كل صفحات الإدارة */
export default function AdminNav() {
  const { t } = usePreferences()
  const tabs = [
    { to: '/admin',            end: true,  icon: <ChartBar   size={17} weight="duotone" />, label: t('نظرة عامة', 'Overview')    },
    { to: '/admin/games',      end: false, icon: <PuzzlePiece size={17} weight="duotone" />, label: t('الألعاب',   'Games')       },
    { to: '/admin/cafes',      end: false, icon: <Coffee      size={17} weight="duotone" />, label: t('المقاهي',   'Cafés')       },
    { to: '/admin/orders',     end: false, icon: <Package     size={17} weight="duotone" />, label: t('الطلبات',   'Orders')      },
    { to: '/admin/categories', end: false, icon: <Tag         size={17} weight="duotone" />, label: t('التصنيفات', 'Categories')  },
  ]
  return (
    <nav className="adm-tabs" aria-label={t('أقسام لوحة التحكم', 'Dashboard sections')}>
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.end}
          className={({ isActive }) => `adm-tab ${isActive ? 'is-active' : ''}`}
        >
          {tab.icon}
          {tab.label}
        </NavLink>
      ))}
    </nav>
  )
}
