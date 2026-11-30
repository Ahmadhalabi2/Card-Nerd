import { useCallback, type MouseEvent } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * سلوك روابط الرئيسية (اللوغو و"الرئيسية"):
 * - من أي صفحة تانية: الرابط العادي بينقل للرئيسية، و ScrollToTop بيطلع لفوق.
 * - إذا المستخدم أصلاً بالرئيسية (ومنزّل لتحت): ما في تغيير مسار، فمنطلع لفوق بنعومة بنفسنا.
 */
export function useHomeLink(onNavigate?: () => void) {
  const { pathname, hash } = useLocation()

  return useCallback(
    (e: MouseEvent<HTMLAnchorElement>) => {
      onNavigate?.()
      // Ctrl/Cmd/Shift/الزر الأوسط: نخلي المتصفح يفتح بتاب جديد عادي
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      if (pathname !== '/' || hash) return
      e.preventDefault()
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
    },
    [pathname, hash, onNavigate],
  )
}
