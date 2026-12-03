import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CalendarCheck, Info, Minus, Plus, ShoppingCartSimple, Tote, Trash } from '@phosphor-icons/react'
import { EmptyState, PageShell } from '../../components/ui/ui'
import { type CartItem } from '../../context/CartContext'
import { useShopActions } from '../../lib/useShopActions'
import { formatPrice, gameImage, toNumber } from '../../lib/format'
import type { OrderType } from '../../lib/types'
import './Cart.css'
import { usePageMeta } from '../../lib/usePageMeta'
import { usePreferences } from '../../context/PreferencesContext'

const lineTotal = (i: CartItem) =>
  i.mode === 'RENTAL' ? toNumber(i.rentPrice) * i.quantity * i.days : toNumber(i.buyPrice) * i.quantity

export default function Cart() {
  const { t } = usePreferences()
  usePageMeta(t('السلة', 'Cart'), undefined, { noindex: true })
  const { items, update, removeFromCart, clearCartMode } = useShopActions()
  const navigate = useNavigate()

  const groups = useMemo(
    () =>
      (['RENTAL', 'PURCHASE'] as OrderType[])
        .map((mode) => ({ mode, items: items.filter((i) => i.mode === mode) }))
        .filter((g) => g.items.length > 0),
    [items],
  )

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

  return (
    <PageShell
      eyebrow={t('السلة', 'Cart')}
      title={t('سلّتك', 'Your cart')}
      subtitle={t('الإيجار والشراء بينبعتوا كطلبين منفصلين.', 'Rentals and purchases are sent as two separate orders.')}
    >
      <div className="cart-groups">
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
                        {mode === 'RENTAL'
                          ? `${formatPrice(item.rentPrice)} / ${t('يوم', 'day')}`
                          : formatPrice(item.buyPrice)}
                      </small>
                      <div className="cart-stepper" aria-label={t('الكمية', 'Quantity')}>
                        <button type="button" onClick={() => update(item.key, { quantity: item.quantity - 1 })} disabled={item.quantity <= 1} aria-label={t('تقليل', 'Decrease')}>
                          <Minus size={12} />
                        </button>
                        <span>{item.quantity}</span>
                        <button type="button" onClick={() => update(item.key, { quantity: item.quantity + 1 })} disabled={item.quantity >= 99} aria-label={t('زيادة', 'Increase')}>
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                    <div className="cart-item-end">
                      <b>{formatPrice(lineTotal(item))}</b>
                      <button
                        type="button"
                        className="ui-btn ui-btn--danger ui-btn--sm"
                        onClick={() => void removeFromCart(item)}
                        aria-label={t(`حذف ${item.name}`, `Remove ${item.name}`)}
                      >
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

              <button
                type="button"
                className="ui-btn ui-btn--block"
                onClick={() => navigate(`/checkout?type=${mode}`)}
              >
                {mode === 'RENTAL'
                  ? t('متابعة لإتمام الإيجار', 'Continue to rental checkout')
                  : t('متابعة لإتمام الشراء', 'Continue to purchase checkout')}
              </button>
            </section>
          )
        })}
      </div>
    </PageShell>
  )
}
