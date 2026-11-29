import { Link, NavLink } from 'react-router-dom'
import { Bell, Globe2, Menu, Moon, UserRound, X } from 'lucide-react'
import { useState } from 'react'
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
  return <header className="site-header"><div className="container nav-wrap">
    <Link to="/" className="brand" aria-label="كرت ونرد - الرئيسية"><span className="brand-mark">كرت<span>ونرد</span></span></Link>
    <nav className={open ? 'nav-links is-open' : 'nav-links'} aria-label="القائمة الرئيسية">{links.map(link=><NavLink key={link.to} to={link.to} onClick={()=>setOpen(false)}>{link.label}</NavLink>)}</nav>
    <div className="nav-actions"><button className="icon-btn" aria-label="حساب المستخدم"><UserRound size={15}/></button><button className="icon-btn" aria-label="التنبيهات"><Bell size={15}/></button><button className="icon-btn" aria-label="الوضع الليلي"><Moon size={15}/></button><button className="icon-btn" aria-label="اللغة"><Globe2 size={15}/></button></div>
    <button className="menu-btn" onClick={()=>setOpen(!open)} aria-label="فتح القائمة">{open?<X size={20}/>:<Menu size={20}/>}</button>
  </div></header>
}
