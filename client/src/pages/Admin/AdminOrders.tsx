import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Receipt } from '@phosphor-icons/react'
import { EmptyState, ErrorState, PageShell, Pagination } from '../../components/ui/ui'
import { TableSkeleton } from '../../components/ui/Skeleton'
import { adminOrdersApi } from '../../lib/endpoints'
import type { OrderQuery, OrderStatus } from '../../lib/types'
import { useAsync } from '../../lib/useAsync'
import OrdersTable, { OrderFilters } from '../Orders/OrdersTable'
import { usePageMeta } from '../../lib/usePageMeta'
import { usePreferences } from '../../context/PreferencesContext'
import AdminNav from './AdminNav'
import { ORDER_STATUS_LABEL } from '../../lib/format'

const STATUSES = Object.keys(ORDER_STATUS_LABEL) as OrderStatus[]

export default function AdminOrders() {
  const { t } = usePreferences()
  usePageMeta(t('إدارة الطلبات', 'Manage orders'), undefined, { noindex: true })
  // الفلتر ممكن يجي من الرابط (لوحة التحكم بتفتح ?status=PENDING مثلاً)
  const [params] = useSearchParams()
  const [query, setQuery] = useState<OrderQuery>(() => {
    const status = params.get('status')
    const type = params.get('type')
    return {
      page: 1,
      limit: 20,
      ...(status && STATUSES.includes(status as OrderStatus) ? { status: status as OrderStatus } : {}),
      ...(type === 'RENTAL' || type === 'PURCHASE' ? { order_type: type } : {}),
    }
  })
  const { data, error, loading, reload } = useAsync((signal) => adminOrdersApi.list(query, signal), [query])

  return (
    <PageShell
      className="adm-page"
      eyebrow={t('الإدارة', 'Admin')}
      title={t('إدارة الطلبات', 'Manage orders')}
      subtitle={t('كل طلبات الإيجار والشراء — افتح الطلب لتحديث حالة عناصره.', 'All rental and purchase orders — open an order to update its items.')}
    >
      <AdminNav />
      <section className="ui-card">
        <OrderFilters query={query} onChange={setQuery} />
        {loading && !data ? (
          <TableSkeleton rows={8} cols={7} />
        ) : error ? (
          <ErrorState error={error} onRetry={reload} />
        ) : !data || data.items.length === 0 ? (
          <EmptyState icon={<Receipt size={28} />} title={t('ما في طلبات', 'No orders')} />
        ) : (
          <>
            <OrdersTable orders={data.items} basePath="/admin/orders" showUser />
            <Pagination page={data.page} total={data.total} limit={data.limit} onChange={(page) => setQuery((q) => ({ ...q, page }))} />
          </>
        )}
      </section>
    </PageShell>
  )
}