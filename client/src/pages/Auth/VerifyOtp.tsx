import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowClockwise, EnvelopeSimpleOpen } from '@phosphor-icons/react'
import { FormError, PageShell } from '../../components/ui/ui'
import { useToast } from '../../context/ToastContext'
import { errorMessage } from '../../lib/api'
import { authApi } from '../../lib/endpoints'
import { usePageMeta } from '../../lib/usePageMeta'
import { usePreferences } from '../../context/PreferencesContext'

// السيرفر بيسمح بإعادة الإرسال كل 60 ثانية، والكود صالح 5 دقائق و5 محاولات.
const RESEND_COOLDOWN = 60

export default function VerifyOtp() {
  const { t } = usePreferences()
  usePageMeta(t('تأكيد الإيميل', 'Verify email'), undefined, { noindex: true })
  const [params] = useSearchParams()
  const { notify } = useToast()
  const navigate = useNavigate()

  const [email, setEmail] = useState(params.get('email') ?? '')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [cooldown, setCooldown] = useState(params.get('resend') ? 0 : RESEND_COOLDOWN)
  const autoResent = useRef(false)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = window.setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [cooldown])

  async function resend() {
    if (!email.trim()) {
      setError(t('اكتب إيميلك أولاً.', 'Enter your email first.'))
      return
    }
    setError(null)
    try {
      await authApi.resendOtp(email.trim().toLowerCase())
      notify(t('إذا الحساب بحاجة تأكيد، رح يوصلك كود جديد.', "If your account needs verification, you'll get a new code."))
      setCooldown(RESEND_COOLDOWN)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  // جاي من صفحة الدخول (حساب غير مؤكد): ابعت كود تلقائياً مرة وحدة
  useEffect(() => {
    if (params.get('resend') && email && !autoResent.current) {
      autoResent.current = true
      void resend()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (!/^\d{6}$/.test(otp)) {
      setError(t('الكود مؤلف من 6 أرقام.', 'The code must be 6 digits.'))
      return
    }
    setSubmitting(true)
    try {
      const normalized = email.trim().toLowerCase()
      await authApi.verifyOtp(normalized, otp)
      notify(t('تم تأكيد إيميلك ✅ سجّل دخولك هلأ.', 'Email verified ✅ You can log in now.'))
      navigate(`/login?email=${encodeURIComponent(normalized)}`, { replace: true })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PageShell
      narrow
      eyebrow={t('خطوة أخيرة', 'One last step')}
      title={t('تأكيد الإيميل', 'Verify your email')}
      subtitle={t('بعتنالك كود من 6 أرقام على إيميلك، صالح لمدة 5 دقائق.', "We sent a 6-digit code to your email. It's valid for 5 minutes.")}
    >
      <form className="ui-card ui-form" onSubmit={handleSubmit} noValidate>
        <label className="ui-field">
          <span>{t('الإيميل', 'Email')}</span>
          <input type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </label>
        <label className="ui-field">
          <span>{t('كود التأكيد', 'Verification code')}</span>
          <input
            dir="ltr"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            placeholder="••••••"
            style={{ letterSpacing: '0.5em', textAlign: 'center', fontSize: 20, fontWeight: 800 }}
          />
        </label>

        <FormError message={error} />

        <button type="submit" className="ui-btn ui-btn--block" disabled={submitting}>
          <EnvelopeSimpleOpen size={16} /> {submitting ? t('جارٍ التأكيد...', 'Verifying...') : t('تأكيد', 'Verify')}
        </button>
        <button type="button" className="ui-btn ui-btn--ghost ui-btn--block" onClick={resend} disabled={cooldown > 0}>
          <ArrowClockwise size={15} /> {cooldown > 0
            ? t(`إعادة الإرسال بعد ${cooldown} ثانية`, `Resend in ${cooldown}s`)
            : t('إعادة إرسال الكود', 'Resend code')}
        </button>
      </form>
      <p className="ui-auth-foot">
        <Link className="ui-link" to="/login">{t('العودة لتسجيل الدخول', 'Back to log in')}</Link>
      </p>
    </PageShell>
  )
}
