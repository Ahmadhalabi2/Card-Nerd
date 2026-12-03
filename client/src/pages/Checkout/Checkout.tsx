import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowRight, CalendarCheck, CreditCard, CurrencyCircleDollar,
  Info, MapPin, Minus, Money, Package, Plus, ShieldCheck, ShoppingCartSimple, Trash,
} from '@phosphor-icons/react'
import { FormError, PageShell } from '../../components/ui/ui'
import DatePicker from '../../components/ui/DatePicker'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { useShopActions } from '../../lib/useShopActions'
import { addressesApi, invalidate, ordersApi } from '../../lib/endpoints'
import { errorMessage } from '../../lib/api'
import { formatPrice, gameImage, toNumber } from '../../lib/format'
import { formatAddress } from '../Account/AddressForm'
import type { Address, CreateOrderInput, OrderType } from '../../lib/types'
import type { CartItem } from '../../context/CartContext'
import { MAX_RENTAL_DAYS as _MAX_RENTAL_DAYS } from '../../context/CartContext'
import { usePreferences } from '../../context/PreferencesContext'
import { usePageMeta } from '../../lib/usePageMeta'
import './Checkout.css'

/* ── تأمين ثابت للإيجار (ل.س) ── */
const DEPOSIT_AMOUNT = 5000

/* ── قواعد الإيجار عند الباك: البدء خلال 7 أيام، المدة 1..30 يوم ── */
export const MAX_ADVANCE_DAYS = 7
export const MAX_RENTAL_DAYS = 30

/** صيغة YYYY-MM-DD بتوقيت محلي (مو UTC) */
function isoDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function addDays(dateStr: string, n: number): string {
  const d = new Date(`${dateStr}T00:00:00`)
  d.setDate(d.getDate() + n)
  return isoDate(d)
}

/* ── طرق الدفع ── */
type PayMethod = 'cash' | 'online'

const lineSubtotal = (item: CartItem) =>
  item.mode === 'RENTAL'
    ? toNumber(item.rentPrice) * item.quantity * item.days
    : toNumber(item.buyPrice) * item.quantity

export default function Checkout() {
  const { t } = usePreferences()
  usePageMeta(t('إتمام الطلب', 'Checkout'), undefined, { noindex: true })

  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()
  const { notify } = useToast()
  const { items, update, removeFromCart, clearMode } = useShopActions()

  /* ── نوع الطلب من الـ URL ── */
  const rawType = searchParams.get('type')?.toUpperCase()
  const mode: OrderType = rawType === 'PURCHASE' ? 'PURCHASE' : 'RENTAL'

  /* ── ألعاب هذا الـ mode فقط ── */
  const group = useMemo(() => items.filter((i) => i.mode === mode), [items, mode])

  /* ── إعادة توجيه لو ما في ألعاب ── */
  useEffect(() => {
    if (group.length === 0) navigate('/cart', { replace: true })
  }, [group.length, navigate])

  /* ── الحالة ── */
  const [address, setAddress]       = useState('')
  const [saved,   setSaved]         = useState<Address[]>([])
  const [start,   setStart]         = useState('')   // تاريخ بدء الإيجار (YYYY-MM-DD)
  const [payMethod, setPayMethod]   = useState<PayMethod>('cash')
  const [agreed,  setAgreed]        = useState(false)
  const [coupon,  setCoupon]        = useState('')
  const [error,   setError]         = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const today = isoDate(new Date())
  const maxStart = addDays(today, MAX_ADVANCE_DAYS)

  /* ── جلب العناوين المحفوظة ── */
  useEffect(() => {
    if (!user || isAdmin) return
    const ctrl = new AbortController()
    addressesApi.list(ctrl.signal)
      .then((list) => {
        setSaved(list)
        if (list[0]) setAddress((cur) => cur || formatAddress(list[0]))
      })
      .catch(() => undefined)
    return () => ctrl.abort()
  }, [user, isAdmin])

  /* ── حسابات السعر ── */
  const itemsTotal = useMemo(() => group.reduce((s, i) => s + lineSubtotal(i), 0), [group])
  const deposit    = mode === 'RENTAL' ? DEPOSIT_AMOUNT : 0
  const grandTotal = itemsTotal + deposit

  /* ── تأكيد الطلب ── */
  async function placeOrder() {
    setError(null)

    const addr = address.trim()
    if (addr.length < 3)
      return setError(t('اكتب عنوان التوصيل (3 أحرف على الأقل).', 'Enter a delivery address (at least 3 characters).'))

    if (mode === 'RENTAL') {
      if (!start) return setError(t('حدد تاريخ بدء الإيجار.', 'Select a rental start date.'))
      if (start < today || start > maxStart)
        return setError(t(
          `تاريخ البدء لازم يكون بين ${today} و ${maxStart}.`,
          `Start date must be between ${today} and ${maxStart}.`,
        ))
      const bad = group.find((i) => i.days < 1 || i.days > MAX_RENTAL_DAYS)
      if (bad)
        return setError(t(
          `مدة إيجار ${bad.name} لازم تكون بين يوم و ${MAX_RENTAL_DAYS} يوم.`,
          `Rental duration for ${bad.name} must be between 1 and ${MAX_RENTAL_DAYS} days.`,
        ))
      if (!agreed)
        return setError(t('لازم توافق على سياسة الاستئجار قبل المتابعة.', 'You must agree to the rental policy to continue.'))
    }

    const input: CreateOrderInput = {
      order_type: mode,
      address: addr,
      items: group.map((i) => ({
        game_id: i.gameId,
        quantity: i.quantity,
        ...(mode === 'RENTAL'
          ? {
              rental_duration: i.days,
              requested_start_date: start,
              requested_end_date: addDays(start, i.days),
            }
          : {}),
      })),
      ...(mode === 'RENTAL' && coupon.trim() ? { coupon_code: coupon.trim() } : {}),
    }

    setSubmitting(true)
    try {
      const order = await ordersApi.create(input)
      clearMode(mode)
      invalidate('games')
      notify(
        t(
          `تم إرسال طلب ال${mode === 'RENTAL' ? 'إيجار' : 'شراء'} رقم #${order.id} 🎉`,
          `${mode === 'RENTAL' ? 'Rental' : 'Purchase'} order #${order.id} placed 🎉`,
        ),
      )
      navigate(`/orders/${order.id}`, { replace: true })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  if (group.length === 0) return null

  const isRental = mode === 'RENTAL'

  return (
    <PageShell
      eyebrow={isRental ? t('إتمام الإيجار', 'Complete rental') : t('إتمام الشراء', 'Complete purchase')}
      title={isRental ? t('تأكيد طلب الإيجار', 'Confirm rental order') : t('تأكيد طلب الشراء', 'Confirm purchase order')}
      actions={
        <Link className="ui-btn ui-btn--ghost" to="/cart">
          <ArrowRight size={15} className="dir-flip" />
          {t('العودة للسلة', 'Back to cart')}
        </Link>
      }
    >
      <div className="co-layout">

        {/* ══ العمود الأيمن ══ */}
        <div className="co-main">

          {/* ── قائمة الألعاب ── */}
          <section className="ui-card" aria-labelledby="co-items-title">
            <h2 id="co-items-title">
              {isRental
                ? <><CalendarCheck size={17} weight="duotone" /> {t('ألعاب الإيجار', 'Rental games')}</>
                : <><ShoppingCartSimple size={17} weight="duotone" /> {t('ألعاب الشراء', 'Purchase games')}</>}
            </h2>

            <ul className="co-items">
              {group.map((item) => (
                <li key={item.key} className="co-item">
                  <img src={gameImage(item.image)} alt={item.name} width={76} height={76} />

                  <div className="co-item-info">
                    <Link to={`/games/${item.gameId}`} className="co-item-name">{item.name}</Link>
                    <small>
                      {isRental
                        ? `${formatPrice(item.rentPrice)} / ${t('يوم', 'day')}`
                        : formatPrice(item.buyPrice)}
                    </small>
                  </div>

                  <div className="co-item-controls">
                    <div className="co-stepper" aria-label={t('الكمية', 'Quantity')}>
                      <button type="button" onClick={() => update(item.key, { quantity: item.quantity - 1 })} disabled={item.quantity <= 1} aria-label={t('تقليل', 'Decrease')}>
                        <Minus size={12} />
                      </button>
                      <span>{item.quantity}</span>
                      <button type="button" onClick={() => update(item.key, { quantity: item.quantity + 1 })} disabled={item.quantity >= 99} aria-label={t('زيادة', 'Increase')}>
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>

                  <div className="co-item-end">
                    <b>{formatPrice(lineSubtotal(item))}</b>
                    <button
                      type="button"
                      className="ui-btn ui-btn--ghost ui-btn--sm co-remove"
                      onClick={() => void removeFromCart(item)}
                      aria-label={t('حذف من الطلب', 'Remove from order')}
                    >
                      <Trash size={14} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* ── عنوان التوصيل ── */}
          <section className="ui-card" aria-labelledby="co-addr-title">
            <h2 id="co-addr-title">
              <MapPin size={17} weight="duotone" /> {t('عنوان التوصيل', 'Delivery address')}
            </h2>

            {saved.length > 0 && (
              <div className="co-saved-addrs">
                <span className="co-label">{t('من المحفوظة:', 'Saved:')}</span>
                {saved.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    className={`co-addr-chip ${address === formatAddress(a) ? 'is-active' : ''}`}
                    onClick={() => setAddress(formatAddress(a))}
                  >
                    {a.city}
                  </button>
                ))}
              </div>
            )}

            <textarea
              className="co-addr-textarea"
              rows={2}
              maxLength={500}
              placeholder={t('المزة، بناء 12، طابق 3 — اتصل قبل الوصول', 'Mazzeh, Bldg 12, Floor 3 — call before arriving')}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              aria-label={t('عنوان التوصيل', 'Delivery address')}
            />
          </section>

          {/* ── تاريخ بدء الإيجار (إيجار فقط) ── */}
          {isRental && (
            <section className="ui-card" aria-labelledby="co-dates-title">
              <h2 id="co-dates-title">
                <CalendarCheck size={17} weight="duotone" /> {t('تاريخ بدء الإيجار', 'Rental start date')}
              </h2>

              <div className="co-dates-grid">
                <label className="ui-field">
                  <span>{t('يوم الاستلام', 'Pickup day')}</span>
                  <DatePicker
                    value={start}
                    onChange={setStart}
                    min={today}
                    placeholder={t('اختر تاريخ الاستلام', 'Pick pickup date')}
                  />
                </label>
              </div>

              <p className="ui-note">
                <Info size={14} />
                {t(
                  `تاريخ البدء لازم يكون خلال ${MAX_ADVANCE_DAYS} أيام من اليوم، وتاريخ الإرجاع بيتحسب تلقائياً حسب مدة إيجار كل لعبة (حد أقصى ${MAX_RENTAL_DAYS} يوم).`,
                  `Start date must be within the next ${MAX_ADVANCE_DAYS} days; each game's return date is calculated from its rental duration (max ${MAX_RENTAL_DAYS} days).`,
                )}
              </p>

              {start && group.some((i) => i.mode === 'RENTAL') && (
                <ul className="co-return-dates">
                  {group.map((i) => (
                    <li key={i.key}>
                      <b>{i.name}</b>
                      <span dir="ltr">
                        {start} → {addDays(start, i.days)} ({i.days} {t('يوم', i.days === 1 ? 'day' : 'days')})
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* ── كوبون الخصم (إيجار فقط) ── */}
          {isRental && (
            <section className="ui-card co-coupon-section" aria-labelledby="co-coupon-title">
              <h2 id="co-coupon-title">
                <CurrencyCircleDollar size={17} weight="duotone" /> {t('كوبون الخصم (اختياري)', 'Discount coupon (optional)')}
              </h2>
              <div className="co-coupon-row">
                <input
                  type="text"
                  className="co-coupon-input"
                  placeholder={t('أدخل كود الكوبون', 'Enter coupon code')}
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                  maxLength={60}
                  dir="ltr"
                />
              </div>
            </section>
          )}

          {/* ── طريقة الدفع ── */}
          <section className="ui-card" aria-labelledby="co-pay-title">
            <h2 id="co-pay-title">
              <CreditCard size={17} weight="duotone" /> {t('طريقة الدفع', 'Payment method')}
            </h2>

            <div className="co-pay-options">
              <label className={`co-pay-option ${payMethod === 'cash' ? 'is-active' : ''}`}>
                <input
                  type="radio"
                  name="pay-method"
                  value="cash"
                  checked={payMethod === 'cash'}
                  onChange={() => setPayMethod('cash')}
                />
                <Money size={22} weight="duotone" />
                <div>
                  <b>{t('كاش', 'Cash')}</b>
                  <small>{t('الدفع عند الاستلام', 'Pay on delivery')}</small>
                </div>
              </label>

              <label className={`co-pay-option ${payMethod === 'online' ? 'is-active' : ''}`}>
                <input
                  type="radio"
                  name="pay-method"
                  value="online"
                  checked={payMethod === 'online'}
                  onChange={() => setPayMethod('online')}
                />
                <CreditCard size={22} weight="duotone" />
                <div>
                  <b>{t('دفع إلكتروني', 'Online payment')}</b>
                  <small>{t('بطاقة أو محفظة رقمية', 'Card or digital wallet')}</small>
                </div>
              </label>
            </div>
          </section>

          {/* ── سياسة الاستئجار (إيجار فقط) ── */}
          {isRental && (
            <section className="ui-card co-policy" aria-labelledby="co-policy-title">
              <div className="co-policy-head">
                <ShieldCheck size={18} weight="duotone" />
                <h2 id="co-policy-title">{t('سياسة الاستئجار باختصار:', 'Rental policy summary:')}</h2>
              </div>

              <ul className="co-policy-list">
                <li>
                  {t(
                    `مدة الإيجار القصوى هي ${MAX_RENTAL_DAYS} يوماً، ويجب تحديد تاريخ الاستلام خلال ${MAX_ADVANCE_DAYS} أيام كحد أقصى.`,
                    `The maximum rental period is ${MAX_RENTAL_DAYS} days, and you must set a pickup date within ${MAX_ADVANCE_DAYS} days.`,
                  )}
                </li>
                <li>
                  {t(
                    `يُسترد مبلغ التأمين (${formatPrice(DEPOSIT_AMOUNT)}) كاملاً عند إعادة اللعبة بجميع بطاقاتها وقطعها سليمة وفي الموعد المحدد.`,
                    `The deposit (${formatPrice(DEPOSIT_AMOUNT)}) is fully refunded when the game is returned complete and on time.`,
                  )}
                </li>
                <li>
                  {t(
                    'في حال التأخير أو فقدان القطع يُقتطع جزء من التأمين وفق لائحة الصيانة.',
                    'Late returns or missing pieces will result in a partial deduction from the deposit.',
                  )}
                </li>
              </ul>

              <label className="co-policy-agree">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                />
                <span>
                  {t('أوافق على ', 'I agree to the ')}
                  <Link to="/rental-policy" target="_blank" rel="noopener noreferrer">
                    {t('سياسة الاستئجار الموضحة أعلاه', 'rental policy described above')}
                  </Link>
                </span>
              </label>
            </section>
          )}

        </div>

        {/* ══ العمود الأيسر: ملخص الفاتورة ══ */}
        <aside className="co-summary">
          <div className="ui-card co-summary-card">
            <h2>
              <Package size={17} weight="duotone" /> {t('ملخص الطلب', 'Order summary')}
            </h2>

            <dl className="co-summary-dl">
              <dt>{t('قيمة الألعاب', 'Games total')}</dt>
              <dd>{formatPrice(itemsTotal)}</dd>

              {isRental && (
                <>
                  <dt className="co-deposit-dt">
                    {t('تأمين مسترجع', 'Refundable deposit')}
                    <span className="co-deposit-note">
                      <Info size={12} />
                      {t('يُسترد عند الإرجاع', 'Refunded on return')}
                    </span>
                  </dt>
                  <dd>{formatPrice(deposit)}</dd>
                </>
              )}
            </dl>

            <div className="co-summary-total">
              <span>{t('الإجمالي', 'Total')}</span>
              <strong>{formatPrice(grandTotal)}</strong>
            </div>

            {error && <FormError message={error} />}

            {!user ? (
              <div className="co-auth-prompt">
                <p className="ui-note">
                  <Info size={14} /> {t('لازم تسجّل دخول لتأكيد الطلب.', 'You must be logged in to place an order.')}
                </p>
                <Link className="ui-btn ui-btn--block" to={`/login?next=/checkout?type=${mode}`}>
                  {t('تسجيل الدخول', 'Log in')}
                </Link>
              </div>
            ) : isAdmin ? (
              <p className="ui-note">
                <Info size={14} /> {t('حسابات الإدارة ما بتقدر تبعت طلبات.', "Admin accounts can't place orders.")}
              </p>
            ) : (
              <button
                type="button"
                className="ui-btn ui-btn--block co-submit"
                disabled={submitting || (isRental && !agreed)}
                onClick={placeOrder}
              >
                {submitting
                  ? t('جارٍ الإرسال...', 'Placing order...')
                  : isRental
                    ? t('تأكيد طلب الإيجار', 'Confirm rental order')
                    : t('تأكيد طلب الشراء', 'Confirm purchase order')}
              </button>
            )}

            {isRental && !agreed && user && !isAdmin && (
              <p className="co-agree-hint">
                {t('وافق على سياسة الاستئجار لتفعيل الزر.', 'Agree to the rental policy to enable the button.')}
              </p>
            )}
          </div>
        </aside>

      </div>
    </PageShell>
  )
}
