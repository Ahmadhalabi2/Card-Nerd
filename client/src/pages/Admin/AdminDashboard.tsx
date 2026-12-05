import { useMemo, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft, ArrowsClockwise, CalendarCheck, ClockCountdown, Coins, DownloadSimple, Hourglass, Package, Storefront, Tag, Warning, WarningCircle,
} from '@phosphor-icons/react'

import { ErrorState, PageShell } from '../../components/ui/ui'
import { Skeleton } from '../../components/ui/Skeleton'
import { usePreferences } from '../../context/PreferencesContext'
import { downloadCsv, ordersToCsv } from '../../lib/adminData'
import { formatPrice, ORDER_STATUS_LABEL } from '../../lib/format'
import { locale } from '../../lib/i18n'
import { useAsync } from '../../lib/useAsync'
import { usePageMeta } from '../../lib/usePageMeta'
import OrdersTable from '../Orders/OrdersTable'
import AdminNav from './AdminNav'
import { DETAIL_LIMIT, loadDashboard, STATUS_FLOW, type DashboardData, type DayPoint } from './dashboardData'
import './AdminDashboard.css'

const num = (n: number) => n.toLocaleString(`${locale()}-u-nu-latn`)

export default function AdminDashboard() {
  const { t, language } = usePreferences()
  usePageMeta(t('لوحة التحكم', 'Dashboard'), undefined, { noindex: true })
  const { data, error, loading, reload } = useAsync((signal) => loadDashboard(signal), [])

  return (
    <PageShell
      className="adm-page"
      eyebrow={t('الإدارة', 'Admin')}
      title={t('لوحة التحكم', 'Dashboard')}
      subtitle={t('نظرة سريعة على الطلبات والإيجارات والمخزون.', 'A quick look at orders, rentals and stock.')}
      actions={
        <>
          <button
            type="button"
            className="ui-btn ui-btn--ghost"
            disabled={!data}
            onClick={() => data && downloadCsv(`orders-${new Date().toISOString().slice(0, 10)}.csv`, ordersToCsv(data.orders))}
          >
            <DownloadSimple size={15} aria-hidden="true" />
            {t('تصدير الطلبات CSV', 'Export orders CSV')}
          </button>
          <button type="button" className="ui-btn ui-btn--ghost" onClick={reload} disabled={loading}>
            <ArrowsClockwise size={15} className={loading ? 'ui-spin' : ''} aria-hidden="true" />
            {t('تحديث', 'Refresh')}
          </button>
        </>
      }
    >
      <AdminNav />
      {error && !data ? (
        <ErrorState error={error} onRetry={reload} />
      ) : !data ? (
        <DashboardSkeleton />
      ) : (
        <Dashboard data={data} key={language} />
      )}
    </PageShell>
  )
}

function Dashboard({ data }: { data: DashboardData }) {
  const { t } = usePreferences()
  const { totals } = data
  const pending = data.byStatus.PENDING ?? 0
  const recent = useMemo(
    () => [...data.orders].sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at)).slice(0, 6),
    [data.orders],
  )

  return (
    <div className="adm">
      {/* ═════════ أرقام رئيسية ═════════ */}
      <section className="adm-kpis" aria-label={t('أرقام رئيسية', 'Key numbers')}>
        <Kpi
          icon={<Package weight="duotone" />}
          label={t('كل الطلبات', 'All orders')}
          value={num(totals.count)}
          hint={t(`${num(totals.rentCount)} إيجار · ${num(totals.buyCount)} شراء`, `${num(totals.rentCount)} rental · ${num(totals.buyCount)} purchase`)}
          to="/admin/orders"
        />
        <Kpi
          icon={<Hourglass weight="duotone" />}
          label={t('بانتظار المراجعة', 'Awaiting review')}
          value={num(pending)}
          hint={pending ? t('بدها تأكيد منك', 'Need your confirmation') : t('ما في شي معلّق', 'Nothing pending')}
          tone={pending ? 'warn' : undefined}
          to="/admin/orders?status=PENDING"
        />
        <Kpi
          icon={<Coins weight="duotone" />}
          label={t('قيمة الطلبات', 'Order value')}
          value={formatPrice(totals.amount)}
          hint={<RevenueSplit rent={totals.rentAmount} buy={totals.buyAmount} />}
        />
        <Kpi
          icon={<CalendarCheck weight="duotone" />}
          label={t('ألعاب عند الزبائن', 'Games out on rent')}
          value={num(data.activeRentals.reduce((s, r) => s + r.quantity, 0))}
          hint={t(`من آخر ${data.detailSample} طلب`, `from the last ${data.detailSample} orders`)}
        />
        <Kpi
          icon={<ClockCountdown weight="duotone" />}
          label={t('إيجارات متأخرة', 'Overdue rentals')}
          value={num(data.overdue.length)}
          hint={data.overdue.length ? t('لازم تتابعها', 'Follow up needed') : t('كله ضمن الموعد', 'All on time')}
          tone={data.overdue.length ? 'danger' : 'good'}
        />
      </section>

      {/* ═════════ الرسم + الحالات ═════════ */}
      <div className="adm-grid adm-grid--wide">
        <section className="adm-card">
          <header className="adm-card-head">
            <h2>{t('الطلبات آخر 14 يوم', 'Orders, last 14 days')}</h2>
            <span className="adm-muted">
              {t(`${num(data.days.reduce((s, d) => s + d.count, 0))} طلب`, `${num(data.days.reduce((s, d) => s + d.count, 0))} orders`)}
            </span>
          </header>
          <DailyChart days={data.days} />
        </section>

        <section className="adm-card">
          <header className="adm-card-head">
            <h2>{t('الطلبات حسب الحالة', 'Orders by status')}</h2>
          </header>
          <StatusBars byStatus={data.byStatus} />
        </section>
      </div>

      {/* ═════════ قوائم ═════════ */}
      <div className="adm-grid">
        <section className="adm-card">
          <header className="adm-card-head">
            <h2>{t('الألعاب الأكتر طلباً', 'Most requested games')}</h2>
            <span className="adm-muted">{t(`آخر ${DETAIL_LIMIT} طلب`, `last ${DETAIL_LIMIT} orders`)}</span>
          </header>
          {data.topGames.length ? <TopGames games={data.topGames} /> : <Empty text={t('ما في طلبات لسا', 'No orders yet')} />}
        </section>

        <section className="adm-card">
          <header className="adm-card-head">
            <h2>
              <WarningCircle size={18} weight="fill" className="adm-ic-danger" aria-hidden="true" />
              {t('إيجارات لازم ترجع', 'Rentals to collect')}
            </h2>
          </header>
          {data.activeRentals.length ? (
            <ul className="adm-list">
              {data.activeRentals.slice(0, 6).map((r) => (
                <li key={r.itemId}>
                  <Link to={`/admin/orders/${r.orderId}`}>
                    <span className="adm-list-main">
                      <b>{r.gameName}</b>
                      <small>
                        {t('طلب', 'Order')} #{r.orderId} · ×{r.quantity}
                      </small>
                    </span>
                    <DueBadge rental={r} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Empty text={t('ما في ألعاب عند الزبائن هلأ', 'No games are out right now')} />
          )}
        </section>

        <section className="adm-card">
          <header className="adm-card-head">
            <h2>
              <Warning size={18} weight="fill" className="adm-ic-warn" aria-hidden="true" />
              {t('مخزون منخفض', 'Low stock')}
            </h2>
            {data.inactiveCount > 0 && (
              <span className="adm-muted">{t(`${data.inactiveCount} لعبة موقوفة`, `${data.inactiveCount} inactive`)}</span>
            )}
          </header>
          {data.lowStock.length ? (
            <ul className="adm-list">
              {data.lowStock.slice(0, 6).map((g) => (
                <li key={g.id}>
                  <Link to={`/admin/games/${g.id}`}>
                    <span className="adm-list-main">
                      <b>{g.name}</b>
                    </span>
                    <span className={`adm-stock ${g.available_quantity === 0 ? 'is-out' : ''}`}>
                      {g.available_quantity === 0 ? t('نفدت', 'Out of stock') : t(`باقي ${g.available_quantity}`, `${g.available_quantity} left`)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Empty text={t('المخزون منيح لكل الألعاب', 'Stock looks good')} />
          )}
        </section>
      </div>

      {/* ═════════ آخر الطلبات + المكتبة ═════════ */}
      <div className="adm-grid adm-grid--wide">
        <section className="adm-card">
          <header className="adm-card-head">
            <h2>{t('آخر الطلبات', 'Latest orders')}</h2>
            <Link className="adm-link" to="/admin/orders">
              {t('كل الطلبات', 'All orders')}
              <ArrowLeft size={14} className="dir-flip" aria-hidden="true" />
            </Link>
          </header>
          {recent.length ? <OrdersTable orders={recent} basePath="/admin/orders" showUser /> : <Empty text={t('ما في طلبات لسا', 'No orders yet')} />}
        </section>

        <section className="adm-card">
          <header className="adm-card-head">
            <h2>{t('المكتبة', 'Library')}</h2>
          </header>
          <ul className="adm-facts">
            <li>
              <Package weight="duotone" aria-hidden="true" />
              <span>{t('ألعاب', 'Games')}</span>
              <b>{num(data.games.length)}</b>
            </li>
            <li>
              <Tag weight="duotone" aria-hidden="true" />
              <span>{t('تصنيفات', 'Categories')}</span>
              <b>{num(data.categoriesCount)}</b>
            </li>
            <li>
              <Storefront weight="duotone" aria-hidden="true" />
              <span>{t('مقاهي شريكة', 'Partner cafés')}</span>
              <b>{num(data.cafesCount)}</b>
            </li>
          </ul>
          <Link className="ui-btn ui-btn--block adm-games-btn" to="/admin/games">
            {t('إدارة الألعاب', 'Manage games')}
          </Link>
        </section>
      </div>
    </div>
  )
}

/* ───────── أجزاء ───────── */

function Kpi({
  icon, label, value, hint, tone, to,
}: { icon: ReactNode; label: string; value: string; hint?: ReactNode; tone?: 'warn' | 'danger' | 'good'; to?: string }) {
  const body = (
    <>
      <span className={`adm-kpi-icon ${tone ? `is-${tone}` : ''}`} aria-hidden="true">
        {icon}
      </span>
      <span className="adm-kpi-label">{label}</span>
      <b className="adm-kpi-value">{value}</b>
      {hint && <span className="adm-kpi-hint">{hint}</span>}
    </>
  )
  return to ? (
    <Link to={to} className={`adm-kpi is-link ${tone ? `is-${tone}` : ''}`}>
      {body}
    </Link>
  ) : (
    <div className={`adm-kpi ${tone ? `is-${tone}` : ''}`}>{body}</div>
  )
}

/** شريط رفيع مقسوم إيجار/شراء + مفتاح (بدون أرقام عالشريط: المبالغ بالمفتاح) */
function RevenueSplit({ rent, buy }: { rent: number; buy: number }) {
  const { t } = usePreferences()
  const total = rent + buy
  if (!total) return <>{t('لسا ما في مبيعات', 'No sales yet')}</>
  return (
    <span className="adm-split">
      <span className="adm-split-bar" role="img" aria-label={t(`إيجار ${formatPrice(rent)}، شراء ${formatPrice(buy)}`, `Rental ${formatPrice(rent)}, purchase ${formatPrice(buy)}`)}>
        {rent > 0 && <i className="is-rent" style={{ flexGrow: rent }} />}
        {buy > 0 && <i className="is-buy" style={{ flexGrow: buy }} />}
      </span>
      <span className="adm-split-legend">
        <span>
          <i className="is-rent" aria-hidden="true" />
          {t('إيجار', 'Rental')} {formatPrice(rent)}
        </span>
        <span>
          <i className="is-buy" aria-hidden="true" />
          {t('شراء', 'Purchase')} {formatPrice(buy)}
        </span>
      </span>
    </span>
  )
}

/** أعمدة يومية: سلسلة وحدة (لون واحد)، تلميح لكل عمود، وجدول مخفي لقارئ الشاشة */
function DailyChart({ days }: { days: DayPoint[] }) {
  const { t, language } = usePreferences()
  const max = Math.max(1, ...days.map((d) => d.count))
  // خطوط شبكة بأرقام صحيحة نضيفة
  const top = max <= 4 ? max : Math.ceil(max / 2) * 2
  const ticks = top <= 4 ? Array.from({ length: top + 1 }, (_, i) => i) : [0, top / 2, top]
  // بالعربي أسماء الأشهر طويلة ("تشرين الثاني")، فمنكتب التاريخ بالأرقام
  const fmtDay = (d: Date) =>
    language === 'ar'
      ? `${d.getDate()}/${d.getMonth() + 1}`
      : d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })

  return (
    <div className="adm-chart">
      <div className="adm-chart-plot">
        {ticks.map((v) => (
          <span key={v} className="adm-chart-grid" style={{ bottom: `${(v / top) * 100}%` }}>
            <em>{num(v)}</em>
          </span>
        ))}
        <ol className="adm-chart-bars">
          {days.map((d, i) => {
            const label = `${fmtDay(d.date)}: ${t(`${num(d.count)} طلب`, `${num(d.count)} orders`)} · ${formatPrice(d.amount)}`
            return (
              <li key={d.key} className={i === days.length - 1 ? 'is-today' : ''}>
                <button
                  type="button"
                  className="adm-chart-col"
                  aria-label={label}
                  // ارتفاع العمود كمتغيّر: التلميح بيطلع فوقه مباشرة
                  style={{ '--h': `${d.count ? (d.count / top) * 100 : 0}%` } as CSSProperties}
                >
                  <span className="adm-chart-bar" style={{ height: 'var(--h)' }} />
                  <span className="adm-tip" role="tooltip">
                    <b>{t(`${num(d.count)} طلب`, `${num(d.count)} orders`)}</b>
                    <span>{formatPrice(d.amount)}</span>
                    <small>{fmtDay(d.date)}</small>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
      <div className="adm-chart-x" aria-hidden="true">
        {days.map((d, i) => (
          // تسمية كل 3 أيام بالعدّ من اليوم لورا: اليوم دايماً مسمّى وما في تسميتين جنب بعض
          <span key={d.key}>{(days.length - 1 - i) % 3 === 0 ? fmtDay(d.date) : ''}</span>
        ))}
      </div>
      <table className="sr-only">
        <caption>{t('الطلبات اليومية', 'Daily orders')}</caption>
        <thead>
          <tr>
            <th>{t('اليوم', 'Day')}</th>
            <th>{t('الطلبات', 'Orders')}</th>
            <th>{t('القيمة', 'Value')}</th>
          </tr>
        </thead>
        <tbody>
          {days.map((d) => (
            <tr key={d.key}>
              <td>{fmtDay(d.date)}</td>
              <td>{d.count}</td>
              <td>{formatPrice(d.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** الحالات بترتيب مراحل الطلب: أشرطة أفقية بلون واحد، والرقم عطرف الشريط. كل صف بيفتح الطلبات مفلترة */
function StatusBars({ byStatus }: { byStatus: DashboardData['byStatus'] }) {
  const { t } = usePreferences()
  const max = Math.max(1, ...STATUS_FLOW.map((s) => byStatus[s] ?? 0))
  return (
    <ul className="adm-bars">
      {STATUS_FLOW.map((s) => {
        const n = byStatus[s] ?? 0
        return (
          <li key={s}>
            <Link to={`/admin/orders?status=${s}`} aria-label={`${ORDER_STATUS_LABEL[s]}: ${num(n)} — ${t('عرض الطلبات', 'view orders')}`}>
              <span className="adm-bars-name">{ORDER_STATUS_LABEL[s]}</span>
              <span className="adm-bars-track">
                <span className={`adm-bars-fill ${s === 'PENDING' && n ? 'is-pending' : ''}`} style={{ width: n ? `${Math.max(4, (n / max) * 100)}%` : 0 }} />
              </span>
              <b>{num(n)}</b>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

function TopGames({ games }: { games: DashboardData['topGames'] }) {
  const { t } = usePreferences()
  const max = Math.max(1, ...games.map((g) => g.quantity))
  return (
    <ul className="adm-bars adm-bars--games">
      {games.map((g, i) => (
        <li key={g.name}>
          <span className="adm-bars-row" title={t(`${g.rentals} إيجار · ${g.purchases} شراء`, `${g.rentals} rental · ${g.purchases} purchase`)}>
            <span className="adm-rank">{i + 1}</span>
            <span className="adm-bars-name">{g.name}</span>
            <span className="adm-bars-track">
              <span className="adm-bars-fill" style={{ width: `${Math.max(4, (g.quantity / max) * 100)}%` }} />
            </span>
            <b>{num(g.quantity)}</b>
          </span>
        </li>
      ))}
    </ul>
  )
}

function DueBadge({ rental }: { rental: { dueDate: Date; overdueDays: number } }) {
  const { t } = usePreferences()
  const d = rental.overdueDays
  if (d > 0) return <span className="adm-due is-late">{t(`متأخرة ${d} يوم`, `${d} day${d > 1 ? 's' : ''} late`)}</span>
  if (d === 0) return <span className="adm-due is-today">{t('بترجع اليوم', 'Due today')}</span>
  const left = -d
  return <span className="adm-due">{t(`باقي ${left} يوم`, `${left} day${left > 1 ? 's' : ''} left`)}</span>
}

function Empty({ text }: { text: string }) {
  return <p className="adm-empty">{text}</p>
}

function DashboardSkeleton() {
  return (
    <div className="adm" aria-busy="true">
      <div className="adm-kpis">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} height={128} radius={20} />
        ))}
      </div>
      <div className="adm-grid adm-grid--wide">
        <Skeleton height={300} radius={20} />
        <Skeleton height={300} radius={20} />
      </div>
    </div>
  )
}
