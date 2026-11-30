import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CalendarCheck, MapPin } from '@phosphor-icons/react'
import { StatusBadge } from '../../components/ui/ui'
import {
  formatDate, formatPrice, ITEM_STATUS_FLOW, ITEM_STATUS_LABEL, ORDER_STATUS_LABEL, ORDER_TYPE_LABEL,
} from '../../lib/format'
import type { Order, OrderItem, OrderStatus } from '../../lib/types'
import './Orders.css'
import { usePreferences } from '../../context/PreferencesContext'

export function orderStatusTone(status: OrderStatus): 'neutral' | 'gold' | 'success' | 'info' {
  if (status === 'COMPLETED') return 'success'
  if (status === 'DELIVERED') return 'success'
  if (status === 'PENDING') return 'gold'
  return 'info'
}

export function StatusTrack({ status }: { status: OrderItem['status'] }) {
  const { t } = usePreferences()
  const current = ITEM_STATUS_FLOW.indexOf(status)
  return (
    <ol className="ord-track" aria-label={t(`الحالة: ${ITEM_STATUS_LABEL[status]}`, `Status: ${ITEM_STATUS_LABEL[status]}`)}>
      {ITEM_STATUS_FLOW.map((s, i) => (
        <li key={s} className={i < current ? 'done' : i === current ? 'current' : ''}>
          <i aria-hidden="true" />
          <span>{ITEM_STATUS_LABEL[s]}</span>
        </li>
      ))}
    </ol>
  )
}

interface Props {
  order: Order
  /** عناصر تحكم إضافية لكل عنصر (لوحة الأدمن) */
  renderItemActions?: (item: OrderItem) => ReactNode
}

export default function OrderView({ order, renderItemActions }: Props) {
  const { t } = usePreferences()
  const isRental = order.order_type === 'RENTAL'
  const subtotal = order.items.reduce((s, i) => s + i.subtotal, 0)

  return (
    <div className="ui-grid-2">
      <section className="ui-card" aria-label={t('عناصر الطلب', 'Order items')}>
        <h2>{t('الألعاب', 'Games')}</h2>
        <ul className="ord-items">
          {order.items.map((item) => (
            <li key={item.id} className="ord-item">
              <div className="ord-item-head">
                <div>
                  <Link to={`/games/${item.game_id}`} className="ord-item-name">
                    {item.game_name ?? t(`لعبة #${item.game_id}`, `Game #${item.game_id}`)}
                  </Link>
                  <small>
                    {item.quantity} × {formatPrice(item.unit_price)}
                    {isRental && item.rental_duration ? ` × ${item.rental_duration} ${t('يوم', item.rental_duration === 1 ? 'day' : 'days')}` : ''}
                  </small>
                </div>
                <b>{formatPrice(item.subtotal)}</b>
              </div>

              <StatusTrack status={item.status} />

              {isRental && item.rental && (
                <p className="ord-rental">
                  <CalendarCheck size={14} /> {t('من', 'From')} {formatDate(item.rental.start_date)} {t('لـ', 'to')} {formatDate(item.rental.due_date)}
                  {item.rental.actual_return_date
                    ? ` — ${t('رجعت', 'returned')} ${formatDate(item.rental.actual_return_date)}`
                    : ''}
                </p>
              )}

              {renderItemActions?.(item)}
            </li>
          ))}
        </ul>
      </section>

      <aside className="ui-card">
        <h2>{t('ملخص الطلب', 'Order summary')}</h2>
        <dl className="ui-dl">
          <dt>{t('رقم الطلب', 'Order number')}</dt>
          <dd>#{order.id}</dd>
          <dt>{t('النوع', 'Type')}</dt>
          <dd><StatusBadge tone={isRental ? 'info' : 'gold'}>{ORDER_TYPE_LABEL[order.order_type]}</StatusBadge></dd>
          <dt>{t('الحالة', 'Status')}</dt>
          <dd><StatusBadge tone={orderStatusTone(order.status)}>{ORDER_STATUS_LABEL[order.status]}</StatusBadge></dd>
          <dt>{t('التاريخ', 'Date')}</dt>
          <dd>{formatDate(order.created_at, true)}</dd>
          <dt>{t('المجموع', 'Subtotal')}</dt>
          <dd>{formatPrice(subtotal)}</dd>
          {order.discount_amount > 0 && (
            <>
              <dt>{t('الخصم', 'Discount')}</dt>
              <dd className="ord-discount">− {formatPrice(order.discount_amount)}</dd>
            </>
          )}
          <dt>{t('الإجمالي', 'Total')}</dt>
          <dd className="ord-total">{formatPrice(order.total_amount)}</dd>
        </dl>
        <p className="ord-address">
          <MapPin size={15} /> {order.address_snapshot}
        </p>
      </aside>
    </div>
  )
}
