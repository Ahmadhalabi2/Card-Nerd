import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { loadAdminPending, type AdminPending } from './adminData'

/** عدد الطلبات والاشتراكات المعلّقة للأدمن (بيتجدّد كل دقيقة تقريباً) */
export function useAdminPending(enabled = true): AdminPending | null {
  const [data, setData] = useState<AdminPending | null>(null)
  const { pathname } = useLocation() // بنجدّد العدّاد مع كل تنقّل (الكاش 45 ثانية بيمنع الطلبات الزايدة)
  useEffect(() => {
    if (!enabled) return
    let alive = true
    const run = (force = false) => loadAdminPending(force).then((d) => alive && setData(d))
    run()
    const id = window.setInterval(() => run(true), 60_000)
    return () => {
      alive = false
      window.clearInterval(id)
    }
  }, [enabled, pathname])
  return data
}
