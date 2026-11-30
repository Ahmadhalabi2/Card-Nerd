import { Link } from 'react-router-dom'
import './SimplePage.css'

type Props = { title: string; description: string }

export default function SimplePage({ title, description }: Props) {
  return (
    <main className="simple-page container">
      <span className="eyebrow">لَمّة تجمعنا</span>
      <h1>{title}</h1>
      <p>{description}</p>
      <Link to="/" className="primary-btn">العودة للرئيسية</Link>
    </main>
  )
}
