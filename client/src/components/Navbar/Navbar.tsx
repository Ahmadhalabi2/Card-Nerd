
import { Link, NavLink } from 'react-router-dom'
import {
  Bell,
  Globe2,
  Menu,
  Moon,
  Sun,
  UserRound,
  X,
} from 'lucide-react'
import { useState } from 'react'

import logoImg from '../../assets/images/logo.svg'
import { usePreferences } from '../../context/PreferencesContext'
import './Navbar.css'

const links = [
  { to: '/', label: 'الرئيسية' },
  { to: '/games', label: 'الألعاب' },
  { to: '/cafes', label: 'المقاهي' },
  { to: '/stores', label: 'المتاجر' },
  { to: '/about', label: 'كيف تشتغل؟' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { theme, language, toggleTheme, toggleLanguage } = usePreferences()

  return (
    <header className="site-header">
      <div className="container nav-wrap">

        <Link
          to="/"
          className="brand"
          aria-label="كرت ونرد - الرئيسية"
        >
          <img
            src={logoImg}
            alt="كرت ونرد"
            className="brand-logo"
          />
        </Link>

        <nav
          className={open ? 'nav-links is-open' : 'nav-links'}
          aria-label="القائمة الرئيسية"
        >
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            className="icon-btn"
            aria-label={language === 'ar' ? 'Switch to English' : 'التبديل للعربية'}
            onClick={toggleLanguage}
          >
            <Globe2 size={18} />
          </button>

          <button
            className="icon-btn"
            aria-label={theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button className="icon-btn" aria-label="التنبيهات">
            <Bell size={18} />
          </button>

          <button className="icon-btn" aria-label="حساب المستخدم">
            <UserRound size={18} />
          </button>
        </div>

        <button
          className="menu-btn"
          onClick={() => setOpen(!open)}
          aria-label="فتح القائمة"
        >
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>

      </div>
    </header>
  )
}
