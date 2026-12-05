import { useCallback, useEffect, useMemo, useState } from 'react'
import { CheckCircle, CreditCard, SpinnerGap, XCircle } from '@phosphor-icons/react'
import { EmptyState, ErrorState, PageShell, StatusBadge } from '../../components/ui/ui'
import { TableSkeleton } from '../../components/ui/Skeleton'
import { useToast } from '../../context/ToastContext'
import { useConfirm } from '../../context/ConfirmContext'
import { usePreferences } from '../../context/PreferencesContext'
import { errorMessage } from '../../lib/api'
import { adminSubscriptionsApi } from '../../lib/endpoints'
import { loadAdminPending, subscriptionsPage } from '../../lib/adminData'
import { formatDate, formatPrice } from '../../lib/format'
import type { Subscription, SubscriptionStatus } from '../../lib/types'
import { usePageMeta } from '../../lib/usePageMeta'
import AdminNav from './AdminNav'
import './AdminCafes.css'

type Tone = 'neutral' | 'gold' | 'success' | 'danger' | 'info'
const STATUS: Record<SubscriptionStatus, [ar: string, en: string, tone: Tone]> = {
  PENDING:   ['بانتظار الموافقة', 'Pending', 'gold'],
  APPROVED:  ['معتمد', 'Approved', 'info'],
  ACTIVE:    ['فعّال', 'Active', 'success'],
  COMPLETED: ['مكتمل', 'Completed', 'success'],
  REJECTED:  ['مرفوض', 'Rejected', 'danger'],
  CANCELLED: ['ملغى', 'Cancelled', 'danger'],
  EXPIRED:   ['منتهي', 'Expired', 'neutral'],
}
type Filter = 'ALL' | SubscriptionStatus
const FILTERS: Filter[] = ['PENDING', 'APPROVED', 'ACTIVE', 'ALL']

export default function AdminSubscriptions() {
  const { t } = usePreferences()
  usePageMeta(t('إدارة الاشتراكات', 'Manage subscriptions'), undefined, { noindex: true })
  const { notify } = useToast()
  const confirm = useConfirm()
  const [filter, setFilter] = useState<Filter>('PENDING')
  const [all, setAll] = useState<Subscription[]>([])
  const [next, setNext] = useState<string | null>(null)
  const [error, setError] = useState<unknown>(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [busyId, setBusyId] = useState<number | null>(null)

  /** أول صفحة (بتبدّل القائمة كلها) */
  const reload = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const page = subscriptionsPage(await adminSubscriptionsApi.list({}))
      setAll(page.items)
      setNext(page.next)
      setLoaded(true)
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void reload()
  }, [reload])

  /** الصفحة التالية (بتنضاف تحت اللي انعرض) */
  async function loadMore() {
    if (!next) return
    setLoadingMore(true)
    try {
      const page = subscriptionsPage(await adminSubscriptionsApi.list({ cursor: next }))
      setAll((prev) => [...prev, ...page.items.filter((n) => !prev.some((p) => p.id === n.id))])
      setNext(page.next)
    } catch (err) {
      notify(errorMessage(err), 'error')
    } finally {
      setLoadingMore(false)
    }
  }

  const rows = filter === 'ALL' ? all : all.filter((s) => s.status === filter)
  const count = (f: Filter) => (f === 'ALL' ? all.length : all.filter((s) => s.status === f).length)

  async function act(s: Subscription, kind: 'approve' | 'reject') {
    const approve = kind === 'approve'
    const ok = await confirm({
      title: approve
        ? t(`قبول طلب الاشتراك #${s.id}؟`, `Approve subscription #${s.id}?`)
        : t(`رفض طلب الاشتراك #${s.id}؟`, `Reject subscription #${s.id}?`),
      message: approve
        ? t('تأكد إنك استلمت الدفعة. بعد القبول بتنفتح للمشترك مهلة 72 ساعة لاختيار ألعابه.',
            'Make sure the payment was received. After approval the subscriber has 72 hours to pick games.')
        : t('الرفض ممكن بس قبل القبول ولا يمكن التراجع عنه.', 'Rejection is only possible before approval and cannot be undone.'),
      confirmLabel: approve ? t('قبول', 'Approve') : t('رفض', 'Reject'),
      tone: approve ? undefined : 'danger',
    })
    if (!ok) return
    setBusyId(s.id)
    try {
      await (approve ? adminSubscriptionsApi.approve(s.id) : adminSubscriptionsApi.reject(s.id))
      notify(approve ? t('تم قبول الطلب.', 'Request approved.') : t('تم رفض الطلب.', 'Request rejected.'))
      void reload()
      void loadAdminPending(true)
    } catch (err) {
      notify(errorMessage(err), 'error')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <PageShell
      className="adm-page"
      eyebrow={t('الإدارة', 'Admin')}
      title={t('الاشتراكات', 'Subscriptions')}
      subtitle={t('طلبات الاشتراك الجديدة — اقبل الطلب بعد استلام الدفعة أو ارفضه.', 'New subscription requests — approve once payment is received, or reject.')}
    >
      <AdminNav />
      <section className="ui-card">
        <div className="acf-toolbar">
          <div className="acf-chips" role="group" aria-label={t('فلتر الحالة', 'Status filter')}>
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                className={`acf-chip ${filter === f ? 'is-active' : ''}`}
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {f === 'ALL' ? t('الكل', 'All') : t(STATUS[f][0], STATUS[f][1])} <span>{count(f)}</span>
              </button>
            ))}
          </div>
        </div>

        {loading && !loaded ? (
          <TableSkeleton rows={6} cols={6} />
        ) : error ? (
          <ErrorState error={error} onRetry={() => void reload()} />
        ) : rows.length === 0 && !next ? (
          <EmptyState icon={<CreditCard size={28} />} title={t('ما في طلبات اشتراك بهالفلتر', 'No subscription requests match this filter')} />
        ) : (
          <div className="ui-table-wrap">
            <table className="ui-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>{t('المشترك', 'Subscriber')}</th>
                  <th>{t('الباقة', 'Package')}</th>
                  <th>{t('السعر', 'Price')}</th>
                  <th>{t('تاريخ الطلب', 'Requested')}</th>
                  <th>{t('الحالة', 'Status')}</th>
                  <th><span className="sr-only">{t('إجراءات', 'Actions')}</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => {
                  const [ar, en, tone] = STATUS[s.status] ?? [s.status, s.status, 'neutral' as Tone]
                  return (
                    <tr key={s.id}>
                      <td className="ui-td-main"><b>#{s.id}</b></td>
                      <td data-label={t('المشترك', 'Subscriber')}>
                        {s.cafe_name || t(`مستخدم #${s.user_id}`, `User #${s.user_id}`)}
                      </td>
                      <td data-label={t('الباقة', 'Package')}>{s.package_name ?? `#${s.package_id}`}</td>
                      <td data-label={t('السعر', 'Price')}>{formatPrice(s.package_price_snapshot)}</td>
                      <td data-label={t('تاريخ الطلب', 'Requested')}>{formatDate(s.created_at, true)}</td>
                      <td data-label={t('الحالة', 'Status')}><StatusBadge tone={tone}>{t(ar, en)}</StatusBadge></td>
                      <td className="ui-td-actions">
                        {s.status === 'PENDING' && (
                          <span className="acf-actions">
                            <button type="button" className="ui-btn ui-btn--sm" disabled={busyId === s.id} onClick={() => act(s, 'approve')}>
                              <CheckCircle size={14} aria-hidden="true" /> {t('قبول', 'Approve')}
                            </button>
                            <button type="button" className="ui-btn ui-btn--danger ui-btn--sm" disabled={busyId === s.id} onClick={() => act(s, 'reject')}>
                              <XCircle size={14} aria-hidden="true" /> {t('رفض', 'Reject')}
                            </button>
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {next && !loading && !error && (
          <div className="adm-more">
            {rows.length === 0 && (
              <p>{t('ما في طلبات بهالفلتر ضمن اللي انحمّل. في طلبات أقدم لسا.', 'No matches in what is loaded so far. There are older requests.')}</p>
            )}
            <button type="button" className="ui-btn ui-btn--ghost" onClick={loadMore} disabled={loadingMore}>
              {loadingMore && <SpinnerGap size={16} className="ui-spin" aria-hidden="true" />}
              {loadingMore ? t('جارٍ التحميل…', 'Loading…') : t('تحميل المزيد', 'Load more')}
            </button>
          </div>
        )}
      </section>
    </PageShell>
  )
}
