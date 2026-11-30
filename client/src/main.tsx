import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { IconContext } from '@phosphor-icons/react'
import App from './App'
import { PreferencesProvider } from './context/PreferencesContext'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { ToastProvider } from './context/ToastContext'
import { ConfirmProvider } from './context/ConfirmContext'
import './styles/variables.css'
import './styles/global.css'
import './components/ui/ui.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      {/* الوزن الافتراضي لأيقونات Phosphor؛ أيقونات المميزات بتحدد duotone بنفسها */}
      <IconContext.Provider value={{ weight: 'bold' }}>
      <PreferencesProvider>
        <ToastProvider>
          <ConfirmProvider>
            <AuthProvider>
              <CartProvider>
                <App />
              </CartProvider>
            </AuthProvider>
          </ConfirmProvider>
        </ToastProvider>
      </PreferencesProvider>
      </IconContext.Provider>
    </BrowserRouter>
  </React.StrictMode>,
)

// إخفاء شاشة الإقلاع بعد أول رسم للتطبيق، مع حد أدنى للعرض لتبان الهوية بشكل مريح
const MIN_SPLASH_MS = 1500
const hideSplash = () => {
  const splash = document.getElementById('boot-splash')
  if (!splash) return
  splash.classList.add('is-done')
  splash.addEventListener('transitionend', () => splash.remove(), { once: true })
  window.setTimeout(() => splash.remove(), 800) // احتياط لو ما انطلق transitionend
}
requestAnimationFrame(() => window.setTimeout(hideSplash, Math.max(0, MIN_SPLASH_MS - performance.now())))
