import { Link } from 'react-router-dom'
import { StatusBadge } from '../../components/ui/ui'
import { CalendarCheck, SquaresFour, Tote } from '@phosphor-icons/react'
import CustomSelect from '../../components/CustomSelect/CustomSelect'
import { formatDate, formatPrice, ORDER_STATUS_LABEL, ORDER_TYPE_LABEL, STATUS_TONE } from '../../lib/format'
import type { OrderQuery, OrderStatus, OrderSummary, OrderType } from '../../lib/types'
import { orderStatusTone } from './OrderView'
import { usePreferences } from '../../context/PreferencesContext'

export function OrderFilters({ query, onChange }: { query: OrderQuery; onChange: (q: OrderQuery) => void }) {
  const { t } = usePreferences()
  return (
    <div className="ui-filters">
      <CustomSelect
        size="sm"
        inline
        ariaLabel={t('نوع الطلب', 'Order type')}
        placeholder={t('كل الأنواع', 'All types')}
        value={query.order_type ?? ''}
        onChange={(v) => onChange({ ...query, page: 1, order_type: (v || undefined) as OrderType | undefined })}
        options={[
          { value: '', label: t('كل الأنواع', 'All types'), icon: <SquaresFour size={15} /> },
          { value: 'RENTAL', label: ORDER_TYPE_LABEL.RENTAL, icon: <CalendarCheck size={15} /> },
          { value: 'PURCHASE', label: ORDER_TYPE_LABEL.PURCHASE, icon: <Tote size={15} /> },
        ]}
      />
      <CustomSelect
        size="sm"
        inline
        ariaLabel={t('حالة الطلب', 'Order status')}
        placeholder={t('كل الحالات', 'All statuses')}
        value={query.status ?? ''}
        onChange={(v) => onChange({ ...query, page: 1, status: (v || undefined) as OrderStatus | undefined })}
        options={[
          { value: '', label: t('كل الحالات', 'All statuses'), tone: 'neutral' },
          ...(Object.keys(ORDER_STATUS_LABEL) as OrderStatus[]).map((s) => ({ value: s, label: ORDER_STATUS_LABEL[s], tone: STATUS_TONE[s] })),
        ]}
      />
    </div>
  )
}

export default function OrdersTable({ orders, basePath, showUser = false }: { orders: OrderSummary[]; basePath: string; showUser?: boolean }) {
  const { t } = usePreferences()
  return (
    <div className="ui-table-wrap">
      <table className="ui-table">
        <thead>
          <tr>
            <th>{t('رقم الطلب', 'Order #')}</th>
            {showUser && <th>{t('المستخدم', 'User')}</th>}
            <th>{t('النوع', 'Type')}</th>
            <th>{t('الحالة', 'Status')}</th>
            <th>{t('الإجمالي', 'Total')}</th>
            <th>{t('التاريخ', 'Date')}</th>
            <th><span className="sr-only">{t('تفاصيل', 'Details')}</span></th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td className="ui-td-main"><b>#{o.id}</b></td>
              {showUser && <td data-label={t('المستخدم', 'User')}>#{o.user_id}</td>}
              <td data-label={t('النوع', 'Type')}>{ORDER_TYPE_LABEL[o.order_type]}</td>
              <td data-label={t('الحالة', 'Status')}><StatusBadge tone={orderStatusTone(o.status)}>{ORDER_STATUS_LABEL[o.status]}</StatusBadge></td>
              <td data-label={t('الإجمالي', 'Total')}>{formatPrice(o.total_amount)}</td>
              <td data-label={t('التاريخ', 'Date')}>{formatDate(o.created_at)}</td>
              <td className="ui-td-actions"><Link className="ui-link" to={`${basePath}/${o.id}`}>{t('التفاصيل', 'Details')}</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
