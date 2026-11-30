import { Link } from 'react-router-dom'
import { Facebook, Instagram, Mail, MapPin, Phone, Youtube } from 'lucide-react'
import logoImg from '../../assets/images/logo.svg'
import './Footer.css'
export default function Footer(){return <footer className="footer"><div className="container footer-grid">
  <div className="footer-about"><Link to="/" aria-label="كرت ونرد - الرئيسية"><img src={logoImg} alt="كرت ونرد" className="footer-logo" /></Link><p>منصة سورية ذكية لتأجير وشراء ألعاب الطاولة. هدفنا نرجّع روح اللمة والضحك والتحدي الحقيقي لكل بيت وكافيه ومناسبة.</p><div className="socials"><a href="#instagram" aria-label="Instagram"><Instagram size={15}/></a><a href="#facebook" aria-label="Facebook"><Facebook size={15}/></a><a href="#youtube" aria-label="Youtube"><Youtube size={15}/></a></div></div>
  <div><h4>روابط سريعة</h4><Link to="/">الرئيسية</Link><Link to="/games">كل الألعاب</Link><Link to="/about">محتار؟</Link><Link to="/stores">اشترائنا</Link><Link to="/about">كيف تشتغل؟</Link></div>
  <div><h4>تصنيفات الألعاب</h4><Link to="/games">ألعاب ألغاز</Link><Link to="/games">ألعاب استراتيجية</Link><Link to="/games">ألعاب أطفال</Link><Link to="/games">حفلات ولمّات</Link></div>
  <div className="footer-contact"><h4>السياسات والتواصل</h4><Link to="/about">سياسة الاستئجار والتأمين المسترد</Link><p><MapPin size={12}/> دمشق - الغوطة - مركز كرت ونرد</p><p><Phone size={12}/> 0933 456 789</p><p><Mail size={12}/> salam@kartwnard.sy</p></div>
</div><div className="container footer-bottom"><span>© 2026 كرت ونرد | Kart W Nard - جميع الحقوق محفوظة.</span><span>صُمّم بحب لكل محبي ألعاب الطاولة واللقاءات الحلوة 🎲</span></div></footer>}
