import { Navigate, useSearchParams } from 'react-router-dom'

/** يُعيد التوجيه لصفحة /auth (default: إنشاء حساب) محافظاً على ?next= */
export default function Register() {
  const [params] = useSearchParams()
  const next = params.get('next')
  const qs = next ? new URLSearchParams({ next }) : undefined
  return <Navigate to={`/auth${qs ? `?${qs}` : ''}`} replace />
}
