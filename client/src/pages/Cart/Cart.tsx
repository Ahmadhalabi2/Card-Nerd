import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CalendarCheck, Info, MapPin, ShoppingCartSimple, Tag, Tote, Trash } from '@phosphor-icons/react'
import CustomSelect from '../../components/CustomSelect/CustomSelect'
import { EmptyState, FormError, PageShell } from '../../components/ui/ui'
import { useAuth } from '../../context/AuthContext'
import { MAX_RENTAL_DAYS, type CartItem } from '../../context/CartContext'
import { useShopActions } from '../../lib/useShopActions'
import { useToast } from '../../context/ToastContext'
import { errorMessage } from '../../lib/api'
import { addressesApi, invalidate, ordersApi } from '../../lib/endpoints'
import { formatPrice, gameImage, toNumber } from '../../lib/format'
import type { Address, CreateOrderInput, OrderType } from '../../lib/types'
import { formatAddress } from '../Account/AddressForm'
import './Cart.css'
import { usePageMeta } from '../../lib/usePageMeta'
import { usePreferences } from '../../context/PreferencesContext'

const MAX_ITEMS_PER_ORDER = 7

const lineTotal = (i: CartItem) =>
  i.mode === 'RENTAL' ? toNumber(i.rentPrice) * i.quantity * i.days : toNumber(i.buyPrice) * i.quantity

export default function Cart() {
  const { t } = usePreferences()
  usePageMeta(t('السلة', 'Cart'), undefined, { noindex: true })
  const { items, update, clearMode, removeFromCart, clearCartMode } = useShopActions()
  const { user, isAdmin } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  const [address, setAddress] = useState('')
  const [saved, setSaved] = useState<Address[]>([])
  const [coupon, setCoupon] = useState('')
  const [submitting, setSubmitting] = useState<OrderType | null>(null)
  const [errors, setErrors] = useState<Partial<Record<OrderType, string>>>({})

  // العناوين المحفوظة لتعبئة حقل العنوان بسرعة
  useEffect(() => {
    if (!user) return
    const controller = new AbortController()
    addressesApi
      .list(controller.signal)
      .then((list) => {
        setSaved(list)
        if (list[0]) setAddress((cur) => cur || formatAddress(list[0]))
      })
      .catch(() => undefined)
    return () => controller.abort()
  }, [user])

  const groups = useMemo(
    () =>
      (['RENTAL', 'PURCHASE'] as OrderType[])
        .map((mode) => ({ mode, items: items.filter((i) => i.mode === mode) }))
        .filter((g) => g.items.length > 0),
    [items],
  )

  async function placeOrder(mode: OrderType, group: CartItem[]) {
    setErrors((e) => ({ ...e, [mode]: undefined }))
    const addr = address.trim().slice(0, 500)
    if (addr.length < 3) return setErrors((e) => ({ ...e, [mode]: t('اكتب عنوان التوصيل (3 أحرف على الأقل).', 'Enter a delivery address (at least 3 characters).') }))
    if (group.length > MAX_ITEMS_PER_ORDER)
      return setErrors((e) => ({ ...e, [mode]: t(`الطلب الواحد فيه حد أقصى ${MAX_ITEMS_PER_ORDER} ألعاب مختلفة.`, `An order can include up to ${MAX_ITEMS_PER_ORDER} different games.`) }))

    const input: CreateOrderInput = {
      order_type: mode,
      address: addr,
      items: group.map((i) => ({
        game_id: i.gameId,
        quantity: i.quantity,
        ...(mode === 'RENTAL' ? { rental_duration: i.days } : {}),
      })),
      ...(mode === 'RENTAL' && coupon.trim() ? { coupon_code: coupon.trim() } : {}),
    }

    setSubmitting(mode)
    try {
      const order = await ordersApi.create(input)
      clearMode(mode)
      invalidate('games') // الكميات المتاحة تغيّرت
      notify(
        t(
          `تم إرسال طلب ال${mode === 'RENTAL' ? 'إيجار' : 'شراء'} رقم #${order.id} 🎉`,
          `${mode === 'RENTAL' ? 'Rental' : 'Purchase'} order #${order.id} placed 🎉`,
        ),
      )
      navigate(`/orders/${order.id}`)
    } catch (err) {
      setErrors((e) => ({ ...e, [mode]: errorMessage(err) }))
    } finally {
      setSubmitting(null)
    }
  }

  if (items.length === 0) {
    return (
      <PageShell eyebrow={t('السلة', 'Cart')} title={t('سلّتك', 'Your cart')}>
        <EmptyState
          icon={<Tote size={30} />}
          title={t('سلّتك فاضية', 'Your cart is empty')}
          text={t('تصفّح الألعاب واختار اللي بدك تستأجره أو تشتريه.', 'Browse the games and pick what you want to rent or buy.')}
          action={<Link className="ui-btn" to="/games">{t('تصفّح الألعاب', 'Browse games')}</Link>}
        />
      </PageShell>
    )
  }

  const blocked = !user || isAdmin

  return (
    <PageShell
      eyebrow={t('السلة', 'Cart')}
      title={t('سلّتك', 'Your cart')}
      subtitle={t('الإيجار والشراء بينبعتوا كطلبين منفصلين.', 'Rentals and purchases are sent as two separate orders.')}
    >
      <div className="ui-grid-2">
        <div>
          {groups.map(({ mode, items: group }) => {
            const total = group.reduce((s, i) => s + lineTotal(i), 0)
            return (
              <section key={mode} className="ui-card cart-group" aria-labelledby={`cart-${mode}`}>
                <div className="cart-group-head">
                  <h2 id={`cart-${mode}`}>
                    {mode === 'RENTAL' ? <CalendarCheck size={18} /> : <ShoppingCartSimple size={18} />}
                    {mode === 'RENTAL' ? t('ألعاب للإيجار', 'Games to rent') : t('ألعاب للشراء', 'Games to buy')}
                  </h2>
                  <button type="button" className="cart-clear" onClick={() => clearCartMode(mode)}>
                    <Trash size={13} aria-hidden="true" />
                    {t('تفريغ', 'Clear')}
                  </button>
                </div>

                {mode === 'PURCHASE' && (
                  <p className="ui-note cart-note">
                    <Info size={14} />{' '}
                    {t(
                      'الشراء متاح للألعاب اللي استأجرتها ورجّعتها قبل — جرّب قبل ما تشتري!',
                      "You can buy games you've rented and returned before — try before you buy!",
                    )}
                  </p>
                )}

                <ul className="cart-list">
                  {group.map((item) => (
                    <li key={item.key} className="cart-item">
                      <img src={gameImage(item.image)} alt="" width={72} height={72} />
                      <div className="cart-item-info">
                        <Link to={`/games/${item.gameId}`} className="cart-item-name">{item.name}</Link>
                        <small>
                          {mode === 'RENTAL' ? `${formatPrice(item.rentPrice)} / ${t('يوم', 'day')}` : formatPrice(item.buyPrice)}
                        </small>
                        <div className="cart-item-controls">
                          <label>
                            <span>{t('الكمية', 'Quantity')}</span>
                            <Stepper value={item.quantity} min={1} max={99} onChange={(q) => update(item.key, { quantity: q })} />
                          </label>
                          {mode === 'RENTAL' && (
                            <label>
                              <span>{t('الأيام', 'Days')}</span>
                              <Stepper value={item.days} min={1} max={MAX_RENTAL_DAYS} onChange={(d) => update(item.key, { days: d })} />
                            </label>
                          )}
                        </div>
                      </div>
                      <div className="cart-item-end">
                        <b>{formatPrice(lineTotal(item))}</b>
                        <button type="button" className="ui-btn ui-btn--danger ui-btn--sm" onClick={() => removeFromCart(item)} aria-label={t(`حذف ${item.name}`, `Remove ${item.name}`)}>
                          <Trash size={14} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="cart-total">
                  <span>{t('المجموع التقديري', 'Estimated total')}</span>
                  <b>{formatPrice(total)}</b>
                </div>
                {mode === 'RENTAL' && coupon.trim() && <small className="cart-hint">{t('الخصم بيتحسب بالسيرفر بعد التحقق من الكوبون.', 'The discount is applied once the coupon is verified.')}</small>}

                <FormError message={errors[mode]} />

                <button
                  type="button"
                  className="ui-btn ui-btn--block"
                  disabled={blocked || submitting !== null}
                  onClick={() => placeOrder(mode, group)}
                >
                  {submitting === mode
                    ? t('جارٍ الإرسال...', 'Sending...')
                    : mode === 'RENTAL'
                      ? t('تأكيد طلب الإيجار', 'Confirm rental order')
                      : t('تأكيد طلب الشراء', 'Confirm purchase order')}
                </button>
              </section>
            )
          })}
        </div>

        <aside className="ui-card cart-checkout">
          <h2>{t('معلومات التوصيل', 'Delivery details')}</h2>

          {!user && (
            <p className="ui-note">
              {t('لازم', 'You need to')} <Link className="ui-link" to="/login?next=%2Fcart">{t('تسجّل دخول', 'log in')}</Link> {t('أو', 'or')}{' '}
              <Link className="ui-link" to="/register?next=%2Fcart">{t('تنشئ حساب', 'create an account')}</Link>{' '}
              {t('لتأكيد الطلب. سلّتك محفوظة.', 'to place your order. Your cart is saved.')}
            </p>
          )}
          {isAdmin && <p className="ui-note">{t('حسابات المسؤولين ما بتقدر تعمل طلبات — استخدم حساب زبون.', "Admin accounts can't place orders — use a customer account.")}</p>}

          <div className="ui-form">
            {saved.length > 0 && (
              <div className="ui-field">
                <span>{t('عنوان محفوظ', 'Saved address')}</span>
                <CustomSelect
                  ariaLabel={t('عنوان محفوظ', 'Saved address')}
                  placeholder={t('اختر من عناوينك...', 'Choose from your addresses...')}
                  value={String(saved.find((a) => formatAddress(a) === address)?.id ?? '')}
                  onChange={(id) => {
                    const picked = saved.find((a) => String(a.id) === id)
                    if (picked) setAddress(formatAddress(picked))
                  }}
                  options={saved.map((a) => ({ value: String(a.id), label: formatAddress(a), icon: <MapPin size={15} /> }))}
                />
              </div>
            )}
            <label className="ui-field">
              <span>{t('عنوان التوصيل', 'Delivery address')}</span>
              <textarea value={address} onChange={(e) => setAddress(e.target.value)} maxLength={500} placeholder={t('دمشق - المزة، بناء 12، طابق 3', 'Damascus - Mazzeh, Building 12, Floor 3')} />
              {user && (
                <small>
                  {t('بتقدر تحفظ عناوينك من', 'You can save your addresses in')}{' '}
                  <Link className="ui-link" to="/account">{t('حسابي', 'My account')}</Link>.
                </small>
              )}
            </label>
            {groups.some((g) => g.mode === 'RENTAL') && (
              <label className="ui-field">
                <span><Tag size={13} /> {t('كوبون خصم (للإيجار فقط)', 'Discount coupon (rentals only)')}</span>
                <input dir="ltr" value={coupon} onChange={(e) => setCoupon(e.target.value)} maxLength={100} placeholder="RENT10" />
              </label>
            )}
          </div>
        </aside>
      </div>
    </PageShell>
  )
}

function Stepper({ value, min, max, onChange }: { value: number; min: number; max: number; onChange: (v: number) => void }) {
  const { t } = usePreferences()
  return (
    <span className="ui-stepper">
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={t('زيادة', 'Increase')}>+</button>
      <input
        inputMode="numeric"
        value={value}
        onChange={(e) => {
          const n = Number(e.target.value.replace(/\D/g, ''))
          if (n) onChange(Math.min(max, Math.max(min, n)))
        }}
      />
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={t('إنقاص', 'Decrease')}>−</button>
    </span>
  )
}
