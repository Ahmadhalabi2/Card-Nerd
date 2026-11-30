import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { SignIn } from '@phosphor-icons/react'
import { FormError, PageShell } from '../../components/ui/ui'
import PasswordInput from '../../components/ui/PasswordInput'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { ApiError, errorMessage } from '../../lib/api'
import { usePageMeta } from '../../lib/usePageMeta'
import { usePreferences } from '../../context/PreferencesContext'

export default function Login() {
  const { t } = usePreferences()
  usePageMeta(t('تسجيل الدخول', 'Log in'), undefined, { noindex: true })
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const { login } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  const [email, setEmail] = useState(params.get('email') ?? '')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [needsVerify, setNeedsVerify] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setNeedsVerify(false)
    if (!email.trim() || !password) {
      setError(t('اكتب الإيميل وكلمة السر.', 'Enter your email and password.'))
      return
    }
    setSubmitting(true)
    try {
      const user = await login(email.trim(), password)
      notify(t(`أهلاً ${user.name}! 🎲`, `Welcome, ${user.name}! 🎲`))
      // المدير بيروح للوحة التحكم مباشرة، إلا إذا كان جاي من صفحة معيّنة (?next=)
      const destination = user.role === 'ADMIN' && !params.get('next') ? '/admin' : next
      navigate(destination, { replace: true })
    } catch (err) {
      setError(errorMessage(err))
      if (err instanceof ApiError && err.status === 403 && /تأكّد إيميلك/.test(err.message)) setNeedsVerify(true)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PageShell
      narrow
      eyebrow={t('أهلاً فيك من جديد', 'Welcome back')}
      title={t('تسجيل الدخول', 'Log in')}
      subtitle={t('ادخل لحسابك لتتابع طلباتك وتأجّر ألعابك.', 'Log in to track your orders and rent games.')}
    >
      <form className="ui-card ui-form" onSubmit={handleSubmit} noValidate>
        <label className="ui-field">
          <span>{t('الإيميل', 'Email')}</span>
          <input type="email" dir="ltr" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label className="ui-field">
          <span>{t('كلمة السر', 'Password')}</span>
          <PasswordInput autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>

        <FormError message={error} />
        {needsVerify && (
          <p className="ui-note">
            {t('حسابك بحاجة تأكيد.', 'Your account needs verification.')}{' '}
            <Link className="ui-link" to={`/verify?email=${encodeURIComponent(email.trim())}&resend=1`}>
              {t('أكّد إيميلك هلأ', 'Verify your email now')}
            </Link>
          </p>
        )}

        <button type="submit" className="ui-btn ui-btn--block" disabled={submitting}>
          <SignIn size={16} /> {submitting ? t('جارٍ الدخول...', 'Logging in...') : t('دخول', 'Log in')}
        </button>
      </form>
      <p className="ui-auth-foot">
        {t('ما عندك حساب؟', "Don't have an account?")}{' '}
        <Link className="ui-link" to={`/register${next !== '/' ? `?next=${encodeURIComponent(next)}` : ''}`}>
          {t('أنشئ حساب جديد', 'Create a new account')}
        </Link>
      </p>
    </PageShell>
  )
}

/** يمنع التحويل لروابط خارجية عبر ?next= */
export function safeNext(value: string | null): string {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : '/'
}
