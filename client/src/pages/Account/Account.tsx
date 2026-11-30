import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Crown, Heart, MapPin, Package, PencilSimple, Plus, ShieldCheck, SignOut, Trash, UserCircle } from '@phosphor-icons/react'
import { ErrorState, PageShell, StatusBadge } from '../../components/ui/ui'
import { ListSkeleton } from '../../components/ui/Skeleton'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { useConfirm } from '../../context/ConfirmContext'
import { errorMessage } from '../../lib/api'
import { addressesApi } from '../../lib/endpoints'
import type { AddressInput } from '../../lib/types'
import { useAsync } from '../../lib/useAsync'
import AddressForm, { formatAddress } from './AddressForm'
import { AccountFavorites, AccountOrders, AccountSubscriptions } from './AccountSections'
import { useCart } from '../../context/CartContext'
import './Account.css'
import { usePageMeta } from '../../lib/usePageMeta'
import { usePreferences } from '../../context/PreferencesContext'

export default function Account() {
  const { t } = usePreferences()
  usePageMeta(t('حسابي', 'My account'), undefined, { noindex: true })
  const { user, isAdmin, logout } = useAuth()
  const { notify } = useToast()
  const confirm = useConfirm()
  const navigate = useNavigate()
  // حسابات الإدارة ما بتطلب، فما إلها عناوين توصيل: ما منجيبهم أصلاً
  const addresses = useAsync((signal) => (isAdmin ? Promise.resolve([]) : addressesApi.list(signal)), [isAdmin])
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const { favorites } = useCart()

  // التبويب الحالي محفوظ بالرابط (?tab=orders) فبينفتح مباشرة وبيضل بعد التحديث
  const [params, setParams] = useSearchParams()
  const TABS = ['profile', 'orders', 'favorites', 'subscriptions'] as const
  type Tab = (typeof TABS)[number]
  const tabParam = params.get('tab') as Tab | null
  const tab: Tab = !isAdmin && tabParam && TABS.includes(tabParam) ? tabParam : 'profile'
  const goTab = (next: Tab) => setParams(next === 'profile' ? {} : { tab: next }, { replace: true })

  if (!user) return null

  async function handleLogout() {
    await logout()
    notify(t('تم تسجيل الخروج. نشوفك عن قريب!', 'Logged out. See you soon!'))
    navigate('/', { replace: true })
  }

  async function create(input: AddressInput) {
    try {
      await addressesApi.create(input)
    } catch (err) {
      throw new Error(errorMessage(err))
    }
    notify(t('تمت إضافة العنوان.', 'Address added.'))
    setAdding(false)
    addresses.reload()
  }

  async function update(id: number, input: AddressInput) {
    try {
      await addressesApi.update(id, input)
    } catch (err) {
      throw new Error(errorMessage(err))
    }
    notify(t('تم تحديث العنوان.', 'Address updated.'))
    setEditingId(null)
    addresses.reload()
  }

  async function remove(id: number) {
    const ok = await confirm({
      title: t('حذف العنوان؟', 'Delete address?'),
      message: t('رح ينحذف هالعنوان من عناوينك المحفوظة، وما فيك ترجعه.', "This address will be removed from your saved addresses. This can't be undone."),
      confirmLabel: t('حذف', 'Delete'),
      tone: 'danger',
    })
    if (!ok) return
    try {
      await addressesApi.remove(id)
      notify(t('تم حذف العنوان.', 'Address deleted.'), 'removed')
      addresses.reload()
    } catch (err) {
      notify(errorMessage(err), 'error')
    }
  }

  return (
    <PageShell
      eyebrow={t('حسابي', 'My account')}
      title={t(`أهلاً ${user.name}`, `Hi, ${user.name}`)}
      actions={
        <button type="button" className="ui-btn ui-btn--ghost" onClick={handleLogout}>
          <SignOut size={15} /> {t('تسجيل الخروج', 'Log out')}
        </button>
      }
    >
      {!isAdmin && (
        <nav className="acc-tabs" aria-label={t('أقسام حسابي', 'Account sections')}>
          {(
            [
              ['profile', <UserCircle size={17} weight="duotone" />, t('الملف الشخصي', 'Profile'), 0],
              ['orders', <Package size={17} weight="duotone" />, t('طلباتي', 'My orders'), 0],
              ['favorites', <Heart size={17} weight="duotone" />, t('مفضلاتي', 'Favorites'), favorites.length],
              ['subscriptions', <Crown size={17} weight="duotone" />, t('اشتراكاتي', 'Subscriptions'), 0],
            ] as [Tab, ReactNode, string, number][]
          ).map(([key, icon, label, count]) => (
            <button
              key={key}
              type="button"
              className={`acc-tab ${tab === key ? 'is-active' : ''}`}
              aria-current={tab === key ? 'page' : undefined}
              onClick={() => goTab(key)}
            >
              {icon}
              {label}
              {count > 0 && <span className="acc-count">{count}</span>}
            </button>
          ))}
        </nav>
      )}

      {tab === 'orders' && <AccountOrders />}
      {tab === 'favorites' && <AccountFavorites />}
      {tab === 'subscriptions' && <AccountSubscriptions />}

      {tab === 'profile' && (
      <div className={isAdmin ? 'acc-admin' : 'ui-grid-2'}>
        {!isAdmin && (
        <section className="ui-card" aria-labelledby="acc-addresses">
          <div className="acc-head">
            <h2 id="acc-addresses"><MapPin size={17} /> {t('عناويني', 'My addresses')}</h2>
            {!adding && (
              <button type="button" className="ui-btn ui-btn--sm" onClick={() => setAdding(true)}>
                <Plus size={14} /> {t('عنوان جديد', 'New address')}
              </button>
            )}
          </div>

          {adding && (
            <div className="acc-box">
              <AddressForm submitLabel={t('حفظ العنوان', 'Save address')} onSubmit={create} onCancel={() => setAdding(false)} />
            </div>
          )}

          {addresses.loading && !addresses.data ? (
            <ListSkeleton rows={2} />
          ) : addresses.error ? (
            <ErrorState error={addresses.error} onRetry={addresses.reload} />
          ) : addresses.data?.length === 0 && !adding ? (
            <p className="ui-note">
              {t('ما في عناوين محفوظة. ضيف عنوان لتختاره بسرعة وقت الطلب.', 'No saved addresses yet. Add one to pick it quickly when you order.')}
            </p>
          ) : (
            <ul className="acc-list">
              {addresses.data?.map((a) => (
                <li key={a.id} className="acc-box">
                  {editingId === a.id ? (
                    <AddressForm initial={a} submitLabel={t('حفظ التعديل', 'Save changes')} onSubmit={(input) => update(a.id, input)} onCancel={() => setEditingId(null)} />
                  ) : (
                    <div className="acc-address">
                      <div>
                        <b>{a.city}</b>
                        <p>{formatAddress({ ...a, city: '' })}</p>
                      </div>
                      <div className="acc-address-actions">
                        <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => setEditingId(a.id)} aria-label={t('تعديل العنوان', 'Edit address')}>
                          <PencilSimple size={14} />
                        </button>
                        <button type="button" className="ui-btn ui-btn--danger ui-btn--sm" onClick={() => remove(a.id)} aria-label={t('حذف العنوان', 'Delete address')}>
                          <Trash size={14} />
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
        )}

        <aside className="ui-card">
          <h2>{t('معلومات الحساب', 'Account details')}</h2>
          <dl className="ui-dl">
            <dt>{t('الاسم', 'Name')}</dt>
            <dd>{user.name}</dd>
            <dt>{t('الإيميل', 'Email')}</dt>
            <dd dir="ltr" style={{ textAlign: 'end' }}>{user.email}</dd>
            <dt>{t('الموبايل', 'Mobile')}</dt>
            <dd dir="ltr" style={{ textAlign: 'end' }}>{user.phone}</dd>
            <dt>{t('نوع الحساب', 'Account type')}</dt>
            <dd>{isAdmin ? <StatusBadge tone="gold">{t('مسؤول', 'Admin')}</StatusBadge> : <StatusBadge tone="info">{t('زبون', 'Customer')}</StatusBadge>}</dd>
          </dl>
          <div className="acc-links">
            {isAdmin ? (
              <>
                <Link className="ui-btn ui-btn--block" to="/admin"><ShieldCheck size={15} /> {t('لوحة التحكم', 'Dashboard')}</Link>
                <Link className="ui-btn ui-btn--ghost ui-btn--block" to="/admin/games">{t('إدارة الألعاب', 'Manage games')}</Link>
                <Link className="ui-btn ui-btn--ghost ui-btn--block" to="/admin/orders">{t('إدارة الطلبات', 'Manage orders')}</Link>
                <Link className="ui-btn ui-btn--ghost ui-btn--block" to="/admin/categories">{t('إدارة التصنيفات', 'Manage categories')}</Link>
              </>
            ) : (
              <Link className="ui-btn ui-btn--block" to="/orders"><Package size={15} /> {t('طلباتي', 'My orders')}</Link>
            )}
          </div>
        </aside>
      </div>
      )}
    </PageShell>
  )
}
