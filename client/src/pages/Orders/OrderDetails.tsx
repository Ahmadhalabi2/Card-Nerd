import { Link, useParams } from 'react-router-dom'
import { ArrowRight } from '@phosphor-icons/react'
import { ErrorState, PageShell } from '../../components/ui/ui'
import { OrderSkeleton } from '../../components/ui/Skeleton'
import { ordersApi } from '../../lib/endpoints'
import { useAsync } from '../../lib/useAsync'
import OrderView from './OrderView'
import { usePageMeta } from '../../lib/usePageMeta'
import { usePreferences } from '../../context/PreferencesContext'

export default function OrderDetails() {
  const { t } = usePreferences()
  usePageMeta(t('تفاصيل الطلب', 'Order details'), undefined, { noindex: true })
  const { id = '' } = useParams()
  const { data, error, loading, reload } = useAsync((signal) => ordersApi.get(id, signal), [id])

  return (
    <PageShell
      eyebrow={t('طلباتي', 'My orders')}
      title={t(`الطلب #${id}`, `Order #${id}`)}
      actions={<Link className="ui-btn ui-btn--ghost" to="/orders"><ArrowRight size={15} className="dir-flip" /> {t('كل الطلبات', 'All orders')}</Link>}
    >
      {loading && !data ? <OrderSkeleton /> : error ? <ErrorState error={error} onRetry={reload} /> : data ? <OrderView order={data} /> : null}
    </PageShell>
  )
}
