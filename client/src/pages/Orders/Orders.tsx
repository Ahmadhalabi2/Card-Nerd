import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Package } from '@phosphor-icons/react'
import { EmptyState, ErrorState, PageShell, Pagination } from '../../components/ui/ui'
import { TableSkeleton } from '../../components/ui/Skeleton'
import { ordersApi } from '../../lib/endpoints'
import type { OrderQuery } from '../../lib/types'
import { useAsync } from '../../lib/useAsync'
import OrdersTable, { OrderFilters } from './OrdersTable'
import './Orders.css'
import { usePageMeta } from '../../lib/usePageMeta'
import { usePreferences } from '../../context/PreferencesContext'

export default function Orders() {
  const { t } = usePreferences()
  usePageMeta(t('طلباتي', 'My orders'), undefined, { noindex: true })
  const [query, setQuery] = useState<OrderQuery>({ page: 1, limit: 10 })
  const { data, error, loading, reload } = useAsync((signal) => ordersApi.list(query, signal), [query])

  return (
    <PageShell
      eyebrow={t('حسابي', 'My account')}
      title={t('طلباتي', 'My orders')}
      subtitle={t('تابع حالة طلبات الإيجار والشراء تبعك.', 'Track the status of your rental and purchase orders.')}
    >
      <section className="ui-card">
        <OrderFilters query={query} onChange={setQuery} />
        {loading && !data ? (
          <TableSkeleton rows={6} cols={6} />
        ) : error ? (
          <ErrorState error={error} onRetry={reload} />
        ) : !data || data.items.length === 0 ? (
          <EmptyState
            icon={<Package size={28} />}
            title={t('ما في طلبات', 'No orders')}
            text={
              query.status || query.order_type
                ? t('ما في طلبات بهالفلاتر.', 'No orders match these filters.')
                : t('لسا ما عملت أي طلب.', "You haven't placed any orders yet.")
            }
            action={<Link className="ui-btn" to="/games">{t('تصفّح الألعاب', 'Browse games')}</Link>}
          />
        ) : (
          <>
            <OrdersTable orders={data.items} basePath="/orders" />
            <Pagination page={data.page} total={data.total} limit={data.limit} onChange={(page) => setQuery((q) => ({ ...q, page }))} />
          </>
        )}
      </section>
    </PageShell>
  )
}
