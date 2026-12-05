import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CaretRight, Package } from '@phosphor-icons/react'
import { ErrorState, PageShell } from '../../components/ui/ui'
import { OrderSkeleton } from '../../components/ui/Skeleton'
import { useToast } from '../../context/ToastContext'
import { useConfirm } from '../../context/ConfirmContext'
import { errorMessage } from '../../lib/api'
import { adminOrdersApi, adminReturnInspectionsApi, invalidate } from '../../lib/endpoints'
import { ITEM_STATUS_FLOW, ITEM_STATUS_LABEL, STATUS_TONE } from '../../lib/format'
import CustomSelect from '../../components/CustomSelect/CustomSelect'
import type { OrderItem, OrderItemStatus } from '../../lib/types'
import { useAsync } from '../../lib/useAsync'
import OrderView from '../Orders/OrderView'
import { usePageMeta } from '../../lib/usePageMeta'
import { usePreferences } from '../../context/PreferencesContext'
import AdminNav from './AdminNav'

export default function AdminOrderDetails() {
  const { t } = usePreferences()
  usePageMeta(t('تفاصيل الطلب: إدارة', 'Order details: Admin'), undefined, { noindex: true })
  const { id = '' } = useParams()
  const { data, error, loading, reload } = useAsync((signal) => adminOrdersApi.get(id, signal), [id])

  return (
    <PageShell
      className="adm-page"
      eyebrow={t('الإدارة', 'Admin')}
      title={t(`الطلب #${id}`, `Order #${id}`)}
      subtitle={data ? t(`المستخدم #${data.user_id}`, `User #${data.user_id}`) : undefined}
      actions={<Link className="ui-btn ui-btn--ghost" to="/admin/orders"><CaretRight size={15} className="dir-flip" /> {t('كل الطلبات', 'All orders')}</Link>}
    >
      <AdminNav />
      {loading && !data ? (
        <OrderSkeleton />
      ) : error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : data ? (
        <OrderView order={data} renderItemActions={(item) => (
            <>
              <ItemStatusEditor key={item.status} orderId={data.id} item={item} onUpdated={reload} />
              {data.order_type === 'RENTAL' && item.status === 'RETURNED' && (
                <ReturnInspection orderId={data.id} item={item} onCompleted={reload} />
              )}
            </>
          )} />
      ) : null}
    </PageShell>
  )
}

/** السيرفر بيسمح بالتقدّم للأمام (مع تخطي خطوات)، والانتقال للتسليم بيحدّث المخزون. */
function ItemStatusEditor({ orderId, item, onUpdated }: { orderId: number; item: OrderItem; onUpdated: () => void }) {
  const { t } = usePreferences()
  const { notify } = useToast()
  const confirm = useConfirm()
  const options = ITEM_STATUS_FLOW.slice(ITEM_STATUS_FLOW.indexOf(item.status) + 1)
  const [next, setNext] = useState<OrderItemStatus | ''>(options[0] ?? '')
  const [saving, setSaving] = useState(false)

  if (options.length === 0) return null

  async function save() {
    if (!next) return
    if (next === 'DELIVERED' || next === 'COMPLETED') {
      const ok = await confirm({
        title: t(`نقل العنصر إلى «${ITEM_STATUS_LABEL[next]}»؟`, `Move item to “${ITEM_STATUS_LABEL[next]}”?`),
        message: t('هالخطوة بتعدّل المخزون وما فيك ترجع عنها.', "This step updates the inventory and can't be undone."),
        confirmLabel: t('تأكيد النقل', 'Confirm move'),
      })
      if (!ok) return
    }
    setSaving(true)
    try {
      await adminOrdersApi.updateItemStatus(orderId, item.id, next)
      invalidate('games')
      notify(t(`تم تحديث الحالة إلى «${ITEM_STATUS_LABEL[next]}».`, `Status updated to “${ITEM_STATUS_LABEL[next]}”.`))
      onUpdated()
    } catch (err) {
      notify(errorMessage(err), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="ord-admin-actions">
      <span className="ord-admin-label">{t('نقل إلى', 'Move to')}</span>
      <CustomSelect
        size="sm"
        inline
        className="ord-admin-select"
        ariaLabel={t('الحالة الجديدة', 'New status')}
        placeholder={t('اختار الحالة الجديدة', 'Choose new status')}
        value={next}
        onChange={(v) => setNext(v as OrderItemStatus)}
        options={options.map((s, i) => ({
          value: s,
          label: ITEM_STATUS_LABEL[s],
          tone: STATUS_TONE[s],
          hint:
            s === 'DELIVERED' || s === 'COMPLETED'
              ? t('بيعدّل المخزون، وما فيك ترجع عنها', "Updates inventory and can't be undone")
              : i === 0
                ? t('الخطوة التالية', 'Next step')
                : t(`تخطّي ${i} ${i === 1 ? 'خطوة' : 'خطوات'}`, `Skips ${i} ${i === 1 ? 'step' : 'steps'}`),
        }))}
      />
      <button type="button" className="ui-btn ui-btn--sm" onClick={save} disabled={saving || !next}>
        {saving ? t('جارٍ الحفظ...', 'Saving...') : t('تحديث الحالة', 'Update status')}
      </button>
    </div>
  )
}


/** فحص لعبة مرجعة */
function ReturnInspection({ orderId, item, onCompleted }: { orderId: number; item: OrderItem; onCompleted: () => void }) {
  const { t } = usePreferences()
  const { notify } = useToast()
  const [condition, setCondition] = useState<'GOOD' | 'DAMAGED' | 'LOST'>('GOOD')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [showForm, setShowForm] = useState(false)

  const conditionLabels = {
    GOOD: t('بحالة جيدة', 'Good condition'),
    DAMAGED: t('متضررة', 'Damaged'),
    LOST: t('مفقودة', 'Lost'),
  }

  async function handleInspect() {
    setSaving(true)
    try {
      await adminReturnInspectionsApi.inspect(orderId, item.id, { condition, notes: notes || undefined })
      invalidate('games')
      notify(t('تم فحص المرتجع بنجاح', 'Return inspected successfully'))
      onCompleted()
    } catch (err) {
      notify(errorMessage(err), 'error')
    } finally {
      setSaving(false)
    }
  }

  if (!showForm) {
    return (
      <button
        type="button"
        className="ui-btn ui-btn--sm ui-btn--gold"
        onClick={() => setShowForm(true)}
      >
        <Package size={16} weight="duotone" />
        {t('فحص المرتجع', 'Inspect Return')}
      </button>
    )
  }

  return (
    <div className="return-inspection-form">
      <h4>{t('فحص المرتجع', 'Inspect Return')}</h4>
      
      <div className="form-field">
        <label>{t('حالة اللعبة', 'Game Condition')}</label>
        <select value={condition} onChange={(e) => setCondition(e.target.value as any)}>
          {Object.entries(conditionLabels).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      <div className="form-field">
        <label>{t('ملاحظات (اختياري)', 'Notes (optional)')}</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={t('أي ملاحظات عن حالة اللعبة...', 'Any notes about the game condition...')}
          rows={3}
        />
      </div>

      <div className="form-actions">
        <button
          type="button"
          className="ui-btn ui-btn--sm ui-btn--ghost"
          onClick={() => setShowForm(false)}
          disabled={saving}
        >
          {t('إلغاء', 'Cancel')}
        </button>
        <button
          type="button"
          className="ui-btn ui-btn--sm"
          onClick={handleInspect}
          disabled={saving}
        >
          {saving ? t('جارٍ الحفظ...', 'Saving...') : t('إتمام الفحص', 'Complete Inspection')}
        </button>
      </div>
    </div>
  )
}
