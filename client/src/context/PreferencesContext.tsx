import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getLanguage, setLanguage as setModuleLanguage, type Language } from '../lib/i18n'

export type { Language }

type Preferences = {
  theme: 'dark' | 'light'
  language: Language
  toggleTheme: () => void
  toggleLanguage: () => void
  /** ترجمة جوّا الكومبوننت: t('عربي', 'English') */
  t: (ar: string, en: string) => string
}

const PreferencesContext = createContext<Preferences | null>(null)

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('kart-theme')
    if (saved === 'light' || saved === 'dark') return saved
    return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  })
  const [language, setLanguageState] = useState<Language>(getLanguage)

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    root.style.colorScheme = theme
    localStorage.setItem('kart-theme', theme)
    // لون شريط المتصفح على الموبايل يتبع ثيم الموقع (مش ثيم الجهاز)
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
      m.setAttribute('content', theme === 'light' ? '#F6F4FB' : '#15132A')
      m.removeAttribute('media')
    })
  }, [theme])

  useEffect(() => {
    const root = document.documentElement
    root.lang = language
    root.dir = language === 'ar' ? 'rtl' : 'ltr'
  }, [language])

  // منحدّث لغة الموديول قبل الـ re-render، فكل tr() بيقرا اللغة الجديدة
  const toggleLanguage = useCallback(() => {
    setLanguageState((v) => {
      const next: Language = v === 'ar' ? 'en' : 'ar'
      setModuleLanguage(next)
      return next
    })
  }, [])

  const value = useMemo(
    () => ({
      theme,
      language,
      toggleTheme: () => setTheme((v) => (v === 'dark' ? 'light' : 'dark')),
      toggleLanguage,
      t: (ar: string, en: string) => (language === 'ar' ? ar : en),
    }),
    [theme, language, toggleLanguage],
  )

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

export function usePreferences() {
  const value = useContext(PreferencesContext)
  if (!value) throw new Error('usePreferences must be used inside PreferencesProvider')
  return value
}
