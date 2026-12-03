import { Navigate, useSearchParams } from 'react-router-dom'

/** يُعيد التوجيه لصفحة /auth مع tab=login محافظاً على ?next= */
export default function Login() {
  const [params] = useSearchParams()
  const next = params.get('next')
  const email = params.get('email')
  const qs = new URLSearchParams({ tab: 'login' })
  if (next) qs.set('next', next)
  if (email) qs.set('email', email)
  return <Navigate to={`/auth?${qs}`} replace />
}

/** يمنع التحويل لروابط خارجية عبر ?next= */
export function safeNext(value: string | null): string {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : '/'
}
