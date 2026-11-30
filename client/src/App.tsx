import { Navigate, Route, Routes } from 'react-router-dom'

import Navbar from './components/Navbar/Navbar'
import Footer from './components/Footer/Footer'

import Home from './pages/Home/Home'
import Games from './pages/Games/Games'
import GameDetailsPage from './pages/GameDetails/GameDetailsPage'
import SimplePage from './pages/SimplePage/SimplePage'

export default function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/games" element={<Games />} />
        <Route path="/games/:id" element={<GameDetailsPage />} />

        <Route
          path="/cafes"
          element={
            <SimplePage
              title="المقاهي"
              description="أماكن مناسبة لتجربة لعب مختلفة مع الأصدقاء."
            />
          }
        />

        <Route
          path="/stores"
          element={
            <SimplePage
              title="المتاجر"
              description="تعرّف على متاجر الألعاب والمنتجات المميزة."
            />
          }
        />

        <Route
          path="/about"
          element={
            <SimplePage
              title="عن لَمّة"
              description="منصة تجمع محبي الألعاب واللحظات الحلوة."
            />
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Footer />
    </>
  )
}