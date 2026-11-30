import { useEffect } from 'react'
import { usePreferences } from '../context/PreferencesContext'
import { tr } from './i18n'

/** اسم الموقع حسب اللغة (بينحسب وقت الاستدعاء) */
const site = () => tr('كرت ونرد', 'Kart W Nard')

/** بيلاقي وسم meta (أو بينشئه) وبيحط قيمته */
function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = content
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.rel = 'canonical'
    document.head.appendChild(el)
  }
  el.href = href
}

/**
 * عنوان الصفحة + وصفها لمحركات البحث ولمعاينة الرابط وقت المشاركة (Open Graph / Twitter).
 * title بدون اسم الموقع، الهوك بيضيفه: "الألعاب | كرت ونرد".
 * noindex للصفحات اللي ما لازم تظهر بالبحث (السلة، الحساب، لوحة التحكم…).
 */
export function usePageMeta(title: string | undefined, description?: string, opts: { noindex?: boolean } = {}) {
  const { noindex = false } = opts
  // اللغة بالـ deps لحتى يتحدّث اسم الموقع بالعنوان لما تتغيّر
  const { language } = usePreferences()

  useEffect(() => {
    const SITE = site()
    const full = title ? `${title} | ${SITE}` : SITE
    document.title = full
    setMeta('property', 'og:title', full)
    setMeta('name', 'twitter:title', full)
    if (description) {
      setMeta('name', 'description', description)
      setMeta('property', 'og:description', description)
      setMeta('name', 'twitter:description', description)
    }
    const url = window.location.origin + window.location.pathname
    setMeta('property', 'og:url', url)
    setCanonical(url)
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow')
  }, [title, description, noindex, language])
}
