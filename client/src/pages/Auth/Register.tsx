import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { UserPlus } from '@phosphor-icons/react'
import { FormError, PageShell } from '../../components/ui/ui'
import PasswordInput from '../../components/ui/PasswordInput'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { ApiError, errorMessage } from '../../lib/api'
import { safeNext } from './Login'
import { usePageMeta } from '../../lib/usePageMeta'
import { usePreferences } from '../../context/PreferencesContext'
import { tr } from '../../lib/i18n'

type Fields = 'name' | 'email' | 'phone' | 'password' | 'confirm'

// نفس قواعد RegisterDto بالباك إند
function validate(v: Record<Fields, string>): Partial<Record<Fields, string>> {
  const e: Partial<Record<Fields, string>> = {}
  if (!v.name.trim() || v.name.trim().length > 50) e.name = tr('الاسم مطلوب (حتى 50 حرف).', 'Name is required (up to 50 characters).')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = tr('اكتب إيميل صحيح.', 'Enter a valid email.')
  if (v.phone.trim().length !== 10 || !/^\+?[0-9]{7,15}$/.test(v.phone.trim()))
    e.phone = tr('رقم الموبايل لازم يكون 10 خانات، مثال: 0991234567', 'Mobile number must be 10 digits, e.g. 0991234567')
  if (v.password.length < 8 || v.password.length > 128) e.password = tr('كلمة السر من 8 لـ 128 حرف.', 'Password must be 8 to 128 characters.')
  if (v.confirm !== v.password) e.confirm = tr('كلمتا السر غير متطابقتين.', "Passwords don't match.")
  return e
}

export default function Register() {
  const { t } = usePreferences()
  usePageMeta(t('إنشاء حساب', 'Sign up'), undefined, { noindex: true })
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const { register } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  const [values, setValues] = useState<Record<Fields, string>>({ name: '', email: '', phone: '', password: '', confirm: '' })
  const [errors, setErrors] = useState<Partial<Record<Fields, string>>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const set = (field: Fields) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [field]: e.target.value }))

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setFormError(null)
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) return

    setSubmitting(true)
    try {
      const email = values.email.trim().toLowerCase()
      const user = await register({ name: values.name.trim(), email, phone: values.phone.trim(), password: values.password })
      if (user) {
        notify(t('تم إنشاء حسابك، أهلاً فيك! 🎉', 'Your account is ready — welcome! 🎉'))
        navigate(next, { replace: true })
      } else {
        notify(t('بعتنالك كود تأكيد على إيميلك.', 'We sent a verification code to your email.'))
        navigate(`/verify?email=${encodeURIComponent(email)}`, { replace: true })
      }
    } catch (err) {
      // أخطاء التحقق من السيرفر بتجي كمصفوفة رسائل
      setFormError(errorMessage(err))
      if (err instanceof ApiError && err.status === 409) setErrors({ email: t('هالإيميل مسجّل من قبل.', 'This email is already registered.') })
    } finally {
      setSubmitting(false)
    }
  }

  const field = (name: Fields, label: string, props: Record<string, unknown> = {}) => {
    const common = {
      value: values[name],
      onChange: set(name),
      'aria-invalid': !!errors[name],
      'aria-describedby': errors[name] ? `reg-${name}-err` : undefined,
    }
    // حقول كلمة السر بزر عين لإظهارها/إخفائها
    const { type, ...rest } = props
    return (
    <label className="ui-field">
      <span>{label}</span>
      {type === 'password' ? <PasswordInput {...common} {...rest} /> : <input {...common} type={type as string | undefined} {...rest} />}
      {errors[name] && <p className="ui-field-error" id={`reg-${name}-err`}>{errors[name]}</p>}
    </label>
    )
  }

  return (
    <PageShell
      narrow
      eyebrow={t('انضم للّمة', 'Join the fun')}
      title={t('إنشاء حساب', 'Create an account')}
      subtitle={t('حساب واحد لتأجير الألعاب وشرائها ومتابعة طلباتك.', 'One account to rent and buy games and track your orders.')}
    >
      <form className="ui-card ui-form" onSubmit={handleSubmit} noValidate>
        {field('name', t('الاسم', 'Name'), { autoComplete: 'name', maxLength: 50 })}
        {field('email', t('الإيميل', 'Email'), { type: 'email', dir: 'ltr', autoComplete: 'email' })}
        {field('phone', t('رقم الموبايل', 'Mobile number'), { type: 'tel', dir: 'ltr', autoComplete: 'tel', placeholder: '0991234567', maxLength: 10 })}
        <div className="ui-form-row">
          {field('password', t('كلمة السر', 'Password'), { type: 'password', dir: 'ltr', autoComplete: 'new-password' })}
          {field('confirm', t('تأكيد كلمة السر', 'Confirm password'), { type: 'password', dir: 'ltr', autoComplete: 'new-password' })}
        </div>

        <FormError message={formError} />

        <button type="submit" className="ui-btn ui-btn--block" disabled={submitting}>
          <UserPlus size={16} /> {submitting ? t('جارٍ الإنشاء...', 'Creating...') : t('إنشاء الحساب', 'Create account')}
        </button>
      </form>
      <p className="ui-auth-foot">
        {t('عندك حساب؟', 'Already have an account?')} <Link className="ui-link" to="/login">{t('سجّل دخول', 'Log in')}</Link>
      </p>
    </PageShell>
  )
}
