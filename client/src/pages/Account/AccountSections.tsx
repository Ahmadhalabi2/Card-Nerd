import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Crown, Heart, Package, Sparkle } from '@phosphor-icons/react'

import { EmptyState, ErrorState, Pagination } from '../../components/ui/ui'
import { GameGridSkeleton, TableSkeleton } from '../../components/ui/Skeleton'
import { usePreferences } from '../../context/PreferencesContext'
import { useCart } from '../../context/CartContext'
import { ordersApi } from '../../lib/endpoints'
import type { OrderQuery } from '../../lib/types'
import { useAsync } from '../../lib/useAsync'
import { loadCatalog } from '../Games/Games'
import GameProductCard from '../Games/GameProductCard'
import OrdersTable, { OrderFilters } from '../Orders/OrdersTable'

/* ═══════════════ طلباتي ═══════════════ */
export function AccountOrders() {
  const { t } = usePreferences()
  const [query, setQuery] = useState<OrderQuery>({ page: 1, limit: 8 })
  const { data, error, loading, reload } = useAsync((signal) => ordersApi.list(query, signal), [query])

  return (
    <section className="ui-card" aria-labelledby="acc-orders">
      <div className="acc-head">
        <h2 id="acc-orders">
          <Package size={17} aria-hidden="true" /> {t('طلباتي', 'My orders')}
        </h2>
      </div>
      <OrderFilters query={query} onChange={setQuery} />
      {loading && !data ? (
        <TableSkeleton rows={4} cols={6} />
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
          action={
            <Link className="ui-btn" to="/games">
              {t('تصفّح الألعاب', 'Browse games')}
            </Link>
          }
        />
      ) : (
        <>
          <OrdersTable orders={data.items} basePath="/orders" />
          <Pagination page={data.page} total={data.total} limit={data.limit} onChange={(page) => setQuery((q) => ({ ...q, page }))} />
        </>
      )}
    </section>
  )
}

/* ═══════════════ مفضلاتي ═══════════════ */
export function AccountFavorites() {
  const { t } = usePreferences()
  const { favorites } = useCart()
  const catalog = useAsync(() => loadCatalog(), [])

  const catName = useMemo(() => new Map(catalog.data?.categories.map((c) => [c.id, c.name]) ?? []), [catalog.data])
  // بترتيب الإضافة (الأحدث أولاً)، وبنتجاهل أي لعبة انحذفت من المكتبة
  const games = useMemo(() => {
    const byId = new Map(catalog.data?.games.map((g) => [g.id, g]) ?? [])
    return [...favorites].reverse().map((id) => byId.get(id)).filter((g): g is NonNullable<typeof g> => !!g)
  }, [favorites, catalog.data])

  return (
    <section aria-labelledby="acc-favs">
      <div className="acc-head acc-head--bare">
        <h2 id="acc-favs">
          <Heart size={17} weight="fill" aria-hidden="true" /> {t('مفضلاتي', 'My favorites')}
          {favorites.length > 0 && <span className="acc-count">{favorites.length}</span>}
        </h2>
        {games.length > 0 && (
          <Link className="ui-btn ui-btn--ghost ui-btn--sm" to="/games">
            {t('تصفّح المزيد', 'Browse more')}
          </Link>
        )}
      </div>

      {favorites.length === 0 ? (
        <div className="ui-card">
          <EmptyState
            icon={<Heart size={28} />}
            title={t('ما في ألعاب بالمفضلة', 'No favorites yet')}
            text={t('اكبس ♡ على أي لعبة لتلاقيها هون بسرعة.', 'Tap ♡ on any game to keep it here.')}
            action={
              <Link className="ui-btn" to="/games">
                {t('تصفّح الألعاب', 'Browse games')}
              </Link>
            }
          />
        </div>
      ) : catalog.loading && !catalog.data ? (
        <GameGridSkeleton count={Math.min(favorites.length, 4)} />
      ) : catalog.error ? (
        <ErrorState error={catalog.error} onRetry={catalog.reload} />
      ) : (
        <div className="acc-fav-grid">
          {games.map((g) => (
            <GameProductCard key={g.id} game={g} categoryName={catName.get(g.category_id)} rating={catalog.data?.ratings.get(g.id)} />
          ))}
        </div>
      )}
      <p className="acc-footnote">
        {t('المفضلة محفوظة على هالجهاز.', 'Favorites are saved on this device.')}
      </p>
    </section>
  )
}

/* ═══════════════ اشتراكاتي ═══════════════
 * ما في نظام اشتراكات بالسيرفر لسا (فئات A/B/C موجودة على الألعاب بس).
 * منعرض الحالة الحقيقية (ما في اشتراك) وفكرة الباقات بدون أسعار أو زر اشتراك وهمي.
 */
export function AccountSubscriptions() {
  const { t } = usePreferences()
  const plans = [
    { tier: 'A', name: t('باقة A', 'Plan A'), text: t('ألعاب الفئة A', 'Tier A games') },
    { tier: 'B', name: t('باقة B', 'Plan B'), text: t('ألعاب الفئتين A وB', 'Tier A + B games') },
    { tier: 'C', name: t('باقة C', 'Plan C'), text: t('كل الألعاب (A وB وC)', 'Every game (A, B and C)') },
  ]

  return (
    <section className="ui-card" aria-labelledby="acc-subs">
      <div className="acc-head">
        <h2 id="acc-subs">
          <Crown size={17} aria-hidden="true" /> {t('اشتراكاتي', 'My subscriptions')}
        </h2>
      </div>

      <div className="acc-sub-status">
        <span className="acc-sub-icon" aria-hidden="true">
          <Crown size={26} weight="duotone" />
        </span>
        <div>
          <b>{t('ما عندك اشتراك فعّال', "You don't have an active subscription")}</b>
          <p>{t('حالياً كل الإيجارات بتندفع حسب الأيام.', 'Right now every rental is paid per day.')}</p>
        </div>
      </div>

      <div className="acc-plans">
        <p className="acc-plans-intro">
          <Sparkle size={14} weight="fill" aria-hidden="true" />
          {t(
            'قريباً: اشتراك شهري بيفتحلك فئات من الألعاب تستأجرها بدون ما تدفع عن كل يوم.',
            'Coming soon: a monthly plan that unlocks game tiers you can rent without paying per day.',
          )}
        </p>
        <ul>
          {plans.map((p) => (
            <li key={p.tier}>
              <span className="acc-plan-tier">{p.tier}</span>
              <span>
                <b>{p.name}</b>
                <small>{p.text}</small>
              </span>
              <span className="acc-plan-soon">{t('قريباً', 'Soon')}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
