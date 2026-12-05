import { useState, type FormEvent } from 'react'
import { FloppyDiskBack, PencilSimpleLine, Plus, TrashSimple, X } from '@phosphor-icons/react'
import { ErrorState, FormError, PageShell } from '../../components/ui/ui'
import { TableSkeleton } from '../../components/ui/Skeleton'
import { useToast } from '../../context/ToastContext'
import { useConfirm } from '../../context/ConfirmContext'
import { ApiError, errorMessage } from '../../lib/api'
import { categoriesApi, invalidate } from '../../lib/endpoints'
import type { Category } from '../../lib/types'
import { useAsync } from '../../lib/useAsync'
import { usePageMeta } from '../../lib/usePageMeta'
import { usePreferences } from '../../context/PreferencesContext'
import AdminNav from './AdminNav'
import { tr } from '../../lib/i18n'
import './AdminCategories.css'

function categoryError(err: unknown): string {
  if (err instanceof ApiError && err.status === 409) return tr('في تصنيف بنفس الاسم، أو التصنيف مرتبط بألعاب.', 'A category with this name already exists, or the category is linked to games.')
  return errorMessage(err)
}

export default function AdminCategories() {
  const { t } = usePreferences()
  usePageMeta(t('إدارة التصنيفات', 'Manage categories'), undefined, { noindex: true })
  const { notify } = useToast()
  const confirm = useConfirm()
  const { data, error, loading, reload } = useAsync(() => categoriesApi.list(), [])
  const [editing, setEditing] = useState<number | null>(null)

  const refresh = () => {
    invalidate('categories')
    reload()
  }

  async function remove(c: Category) {
    const ok = await confirm({
      title: t(`حذف التصنيف «${c.name}»؟`, `Delete the “${c.name}” category?`),
      message: t(
        'التصنيف رح ينحذف نهائياً. إذا في ألعاب مربوطة فيه ممكن السيرفر يرفض الحذف.',
        'The category will be permanently deleted. If games are linked to it, the deletion may be rejected.',
      ),
      confirmLabel: t('حذف', 'Delete'),
      tone: 'danger',
    })
    if (!ok) return
    try {
      await categoriesApi.remove(c.id)
      notify(t(`تم حذف التصنيف «${c.name}».`, `Category “${c.name}” deleted.`), 'removed')
      refresh()
    } catch (err) {
      notify(categoryError(err), 'error')
    }
  }

  return (
    <PageShell
      className="adm-page"
      eyebrow={t('الإدارة', 'Admin')}
      title={t('التصنيفات', 'Categories')}
      subtitle={t('تصنيفات الألعاب اللي بتظهر بالفلاتر وبالصفحة الرئيسية.', 'Game categories shown in the filters and on the home page.')}
    >
      <AdminNav />
      <div className="ui-grid-2 acat">
        <section className="ui-card">
          <h2>{t('كل التصنيفات', 'All categories')}</h2>
          {loading && !data ? (
            <TableSkeleton rows={6} cols={4} />
          ) : error ? (
            <ErrorState error={error} onRetry={refresh} />
          ) : (
            <div className="ui-table-wrap">
              <table className="ui-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>{t('الاسم', 'Name')}</th>
                    <th>{t('الوصف', 'Description')}</th>
                    <th><span className="sr-only">{t('إجراءات', 'Actions')}</span></th>
                  </tr>
                </thead>
                <tbody>
                  {data?.map((c: Category) =>
                    editing === c.id ? (
                      <tr key={c.id}>
                        <td colSpan={4}>
                          <CategoryForm
                            initial={c}
                            onCancel={() => setEditing(null)}
                            onSave={async (input) => {
                              await categoriesApi.update(c.id, input)
                              notify(t('تم حفظ التعديل.', 'Changes saved.'))
                              setEditing(null)
                              refresh()
                            }}
                          />
                        </td>
                      </tr>
                    ) : (
                      <tr key={c.id}>
                        <td data-label="#">{c.id}</td>
                        <td className="ui-td-main"><b>{c.name}</b></td>
                        <td className="acat-desc" data-label={t('الوصف', 'Description')}>{c.description ?? '—'}</td>
                        <td className="ui-td-actions">
                          <span className="acat-actions">
                            <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => setEditing(c.id)} aria-label={t(`تعديل ${c.name}`, `Edit ${c.name}`)}>
                              <PencilSimpleLine size={14} aria-hidden="true" />
                            </button>
                            <button type="button" className="ui-btn ui-btn--danger ui-btn--sm" onClick={() => remove(c)} aria-label={t(`حذف ${c.name}`, `Delete ${c.name}`)}>
                              <TrashSimple size={14} aria-hidden="true" />
                            </button>
                          </span>
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <aside className="ui-card">
          <h2>{t('تصنيف جديد', 'New category')}</h2>
          <CategoryForm
            key={data?.length ?? 0}
            onSave={async (input) => {
              await categoriesApi.create(input)
              notify(t('تمت إضافة التصنيف.', 'Category added.'))
              refresh()
            }}
          />
        </aside>
      </div>
    </PageShell>
  )
}

function CategoryForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Category
  onSave: (input: { name: string; description: string | null }) => Promise<void>
  onCancel?: () => void
}) {
  const { t } = usePreferences()
  const [name, setName] = useState(initial?.name ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (!name.trim()) return setError(t('الاسم مطلوب.', 'Name is required.'))
    setSaving(true)
    try {
      await onSave({ name: name.trim(), description: description.trim() || null })
    } catch (err) {
      setError(categoryError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="ui-form" onSubmit={handleSubmit} noValidate>
      <label className="ui-field">
        <span>{t('الاسم', 'Name')}</span>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={150} />
      </label>
      <label className="ui-field">
        <span>{t('الوصف (اختياري)', 'Description (optional)')}</span>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
      </label>
      <FormError message={error} />
      <div className="ui-page-actions">
        <button type="submit" className="ui-btn ui-btn--sm" disabled={saving}>
          {initial ? <FloppyDiskBack size={14} aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />} {saving ? t('جارٍ الحفظ...', 'Saving...') : initial ? t('حفظ', 'Save') : t('إضافة', 'Add')}
        </button>
        {onCancel && (
          <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={onCancel}>
            <X size={14} aria-hidden="true" /> {t('إلغاء', 'Cancel')}
          </button>
        )}
      </div>
    </form>
  )
}