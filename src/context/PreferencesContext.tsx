import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type Language = 'ar' | 'en'
type Preferences = { theme: 'dark' | 'light'; language: Language; toggleTheme: () => void; toggleLanguage: () => void; t: (ar: string, en: string) => string }
const PreferencesContext = createContext<Preferences | null>(null)

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('kart-theme')
    return saved === 'light' ? 'light' : 'dark'
  })
  const [language, setLanguage] = useState<Language>(() => localStorage.getItem('kart-language') === 'en' ? 'en' : 'ar')
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
    localStorage.setItem('kart-theme', theme)
    localStorage.setItem('kart-language', language)
    document.documentElement.style.colorScheme = theme
  }, [theme, language])
  const value = useMemo(() => ({
    theme, language,
    toggleTheme: () => setTheme(v => v === 'dark' ? 'light' : 'dark'),
    toggleLanguage: () => setLanguage(v => v === 'ar' ? 'en' : 'ar'),
    t: (ar: string, en: string) => language === 'ar' ? ar : en,
  }), [theme, language])
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}
export function usePreferences() {
  const value = useContext(PreferencesContext)
  if (!value) throw new Error('usePreferences must be used inside PreferencesProvider')
  return value
}
