import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, FloppyDisk, Image as ImageIcon, Info, Trash, Warning } from '@phosphor-icons/react'

import { ErrorState, PageShell } from '../../components/ui/ui'
import CustomSelect from '../../components/CustomSelect/CustomSelect'
import { Skeleton } from '../../components/ui/Skeleton'
import { useConfirm } from '../../context/ConfirmContext'
import { usePreferences } from '../../context/PreferencesContext'
import { useToast } from '../../context/ToastContext'
import { ApiError, errorMessage } from '../../lib/api'
import { categoriesApi, gamesApi, invalidate } from '../../lib/endpoints'
import { availability, LEVEL_LABEL } from '../../lib/format'
import type { GameDetail, GameInput, GameLevel, GameStatus, GameTier } from '../../lib/types'
import { useAsync } from '../../lib/useAsync'
import { usePageMeta } from '../../lib/usePageMeta'
import AdminNav from './AdminNav'
import './AdminGames.css'

/** قيم الفورم كنصوص (حقول input)، وبتتحوّل لـ GameInput وقت الحفظ */
interface FormState {
  name: string
  description: string
  category_id: string
  purchase_price: string
  rental_price_per_day: string
  stock_quantity: string // فاضي = بدون تغيير (السيرفر ما بيرجّع المخزون الكلي)
  status: GameStatus
  min_age: string
  level_game: GameLevel
  min_players: string
  max_players: string
  play_duration_minutes: string
  subscription_tier: GameTier | '' // فاضي = بدون تغيير (ما بيرجع بالـ API)
}

const EMPTY: FormState = {
  name: '',
  description: '',
  category_id: '',
  purchase_price: '',
  rental_price_per_day: '',
  stock_quantity: '',
  status: 'ACTIVE',
  min_age: '6',
  level_game: 'EASY',
  min_players: '2',
  max_players: '4',
  play_duration_minutes: '30',
  subscription_tier: '',
}

const PRICE_RE = /^\d{1,10}(\.\d{1,2})?$/ // نفس قاعدة السيرفر

function fromGame(g: GameDetail): FormState {
  return {
    name: g.name,
    description: g.description,
    category_id: String(g.category_id),
    purchase_price: g.purchase_price,
    rental_price_per_day: g.rental_price_per_day,
    stock_quantity: '',
    status: g.status,
    min_age: String(g.min_age),
    level_game: g.level_game,
    min_players: String(g.min_players),
    max_players: String(g.max_players),
    play_duration_minutes: String(g.play_duration_minutes),
    subscription_tier: '',
  }
}

/** الحقول اللي منقدر نتأكد إنها انحفظت (السيرفر بيرجّعها) */
const COMPARABLE = [
  'name', 'description', 'category_id', 'purchase_price', 'rental_price_per_day', 'status',
  'min_age', 'level_game', 'min_players', 'max_players', 'play_duration_minutes',
] as const

const samePrice = (a: string, b: string) => Number(a) === Number(b)

export default function AdminGameEdit() {
  const { id } = useParams()
  const isNew = !id || id === 'new'
  const { t } = usePreferences()
  const navigate = useNavigate()
  const { notify } = useToast()
  const confirm = useConfirm()

  const game = useAsync((signal) => (isNew ? Promise.resolve(null) : gamesApi.get(id!, signal)), [id, isNew])
  const cats = useAsync(() => categoriesApi.list(), [])
  usePageMeta(isNew ? t('لعبة جديدة', 'New game') : t(`تعديل: ${game.data?.name ?? ''}`, `Edit: ${game.data?.name ?? ''}`), undefined, { noindex: true })

  const [form, setForm] = useState<FormState>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const [saving, setSaving] = useState(false)
  const [notSaved, setNotSaved] = useState<string[] | null>(null)

  useEffect(() => {
    if (game.data) setForm(fromGame(game.data))
  }, [game.data])

  const original = useMemo(() => (game.data ? fromGame(game.data) : EMPTY), [game.data])
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const labels: Record<keyof FormState, string> = {
    name: t('اسم اللعبة', 'Game name'),
    description: t('الوصف', 'Description'),
    category_id: t('التصنيف', 'Category'),
    purchase_price: t('سعر الشراء', 'Purchase price'),
    rental_price_per_day: t('سعر الإيجار باليوم', 'Rental price per day'),
    stock_quantity: t('الكمية الكلية بالمخزون', 'Total stock'),
    status: t('الحالة', 'Status'),
    min_age: t('أقل عمر', 'Minimum age'),
    level_game: t('الصعوبة', 'Difficulty'),
    min_players: t('أقل عدد لاعبين', 'Min players'),
    max_players: t('أكتر عدد لاعبين', 'Max players'),
    play_duration_minutes: t('مدة اللعب (دقيقة)', 'Play time (minutes)'),
    subscription_tier: t('فئة الاشتراك', 'Subscription tier'),
  }

  function validate(f: FormState) {
    const e: Partial<Record<keyof FormState, string>> = {}
    const int = (v: string, min: number) => /^\d+$/.test(v) && Number(v) >= min
    if (!f.name.trim()) e.name = t('الاسم مطلوب', 'Name is required')
    else if (f.name.trim().length > 200) e.name = t('أطول من 200 حرف', 'Longer than 200 characters')
    if (!f.description.trim()) e.description = t('الوصف مطلوب', 'Description is required')
    if (!f.category_id) e.category_id = t('اختار تصنيف', 'Pick a category')
    if (!PRICE_RE.test(f.purchase_price)) e.purchase_price = t('رقم متل 35 أو 19.99', 'A number like 35 or 19.99')
    if (!PRICE_RE.test(f.rental_price_per_day)) e.rental_price_per_day = t('رقم متل 4 أو 2.50', 'A number like 4 or 2.50')
    if (isNew ? !int(f.stock_quantity, 0) : f.stock_quantity !== '' && !int(f.stock_quantity, 0))
      e.stock_quantity = t('رقم صحيح 0 أو أكتر', 'A whole number, 0 or more')
    if (!int(f.min_age, 1)) e.min_age = t('رقم صحيح من 1', 'A whole number from 1')
    if (!int(f.min_players, 1)) e.min_players = t('رقم صحيح من 1', 'A whole number from 1')
    if (!int(f.max_players, 1)) e.max_players = t('رقم صحيح من 1', 'A whole number from 1')
    else if (int(f.min_players, 1) && Number(f.max_players) < Number(f.min_players))
      e.max_players = t('لازم يكون أكبر أو يساوي الأقل', 'Must be ≥ the minimum')
    if (!int(f.play_duration_minutes, 1)) e.play_duration_minutes = t('رقم صحيح من 1', 'A whole number from 1')
    if (isNew && !f.subscription_tier) e.subscription_tier = t('اختار فئة', 'Pick a tier')
    return e
  }

  function toInput(f: FormState): GameInput {
    return {
      name: f.name.trim(),
      description: f.description.trim(),
      category_id: Number(f.category_id),
      purchase_price: f.purchase_price,
      rental_price_per_day: f.rental_price_per_day,
      stock_quantity: Number(f.stock_quantity || 0),
      status: f.status,
      min_age: Number(f.min_age),
      level_game: f.level_game,
      min_players: Number(f.min_players),
      max_players: Number(f.max_players),
      play_duration_minutes: Number(f.play_duration_minutes),
      subscription_tier: (f.subscription_tier || 'A') as GameTier,
    }
  }

  /** بس الحقول اللي تغيّرت (PATCH) */
  function diff(f: FormState): Partial<GameInput> {
    const full = toInput(f)
    const out: Partial<GameInput> = {}
    for (const k of COMPARABLE) {
      const changed = k.includes('price') ? !samePrice(f[k], original[k]) : f[k] !== original[k]
      if (changed) (out as Record<string, unknown>)[k] = full[k]
    }
    if (f.stock_quantity !== '') out.stock_quantity = full.stock_quantity
    if (f.subscription_tier) out.subscription_tier = f.subscription_tier
    return out
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setNotSaved(null)
    const errs = validate(form)
    setErrors(errs)
    if (Object.keys(errs).length) {
      notify(t('في حقول بدها تصحيح', 'Some fields need fixing'), 'error')
      return
    }
    setSaving(true)
    try {
      if (isNew) {
        const res = await gamesApi.create(toInput(form))
        const created = res && typeof res === 'object' && 'id' in res ? (res as { id: number }).id : null
        if (!created) {
          setNotSaved([t('اللعبة الجديدة', 'The new game')])
          return
        }
        invalidate('games')
        notify(t('انضافت اللعبة', 'Game added'))
        navigate(`/admin/games/${created}`, { replace: true })
        return
      }

      const patch = diff(form)
      if (!Object.keys(patch).length) {
        notify(t('ما في تغييرات لتنحفظ', 'Nothing changed'), 'info')
        return
      }
      await gamesApi.update(Number(id), patch)
      // تأكيد فعلي: منرجع نقرا اللعبة من السيرفر ومنقارن
      const fresh = await gamesApi.get(id!)
      const after = fromGame(fresh)
      const missing = COMPARABLE.filter((k) => k in patch).filter((k) =>
        k.includes('price') ? !samePrice(after[k], form[k]) : after[k] !== form[k],
      )
      invalidate('games')
      if (missing.length) {
        setNotSaved(missing.map((k) => labels[k]))
        notify(t('السيرفر ما حفظ التعديلات', 'The server did not save the changes'), 'error')
      } else {
        notify(t('انحفظت التعديلات', 'Changes saved'))
        game.reload()
      }
    } catch (err) {
      notify(errorMessage(err), 'error')
    } finally {
      setSaving(false)
    }
  }

  async function onDelete() {
    if (!game.data) return
    const ok = await confirm({
      title: t(`حذف «${game.data.name}»؟`, `Delete “${game.data.name}”?`),
      message: t('اللعبة رح تنشال من المكتبة نهائياً.', 'The game will be removed from the library for good.'),
      confirmLabel: t('حذف', 'Delete'),
      tone: 'danger',
    })
    if (!ok) return
    setSaving(true)
    try {
      await gamesApi.remove(Number(id))
      // إذا لسا موجودة → الحذف ما صار فعلياً
      const stillThere = await gamesApi.get(id!).then(() => true).catch((e) => !(e instanceof ApiError && e.status === 404))
      if (stillThere) {
        setNotSaved([t('حذف اللعبة', 'Deleting the game')])
        notify(t('السيرفر ما حذف اللعبة', 'The server did not delete the game'), 'error')
      } else {
        invalidate('games')
        notify(t('انحذفت اللعبة', 'Game deleted'), 'removed')
        navigate('/admin/games', { replace: true })
      }
    } catch (err) {
      notify(errorMessage(err), 'error')
    } finally {
      setSaving(false)
    }
  }

  const title = isNew ? t('لعبة جديدة', 'New game') : game.data?.name ?? t('تعديل لعبة', 'Edit game')
  const avail = game.data ? availability(game.data) : null

  return (
    <PageShell
      eyebrow={t('إدارة الألعاب', 'Manage games')}
      title={title}
      actions={
        <Link className="ui-btn ui-btn--ghost" to="/admin/games">
          <ArrowRight size={15} className="dir-flip" aria-hidden="true" /> {t('كل الألعاب', 'All games')}
        </Link>
      }
    >
      <AdminNav />

      {!isNew && game.error ? (
        <ErrorState error={game.error} onRetry={game.reload} />
      ) : !isNew && !game.data ? (
        <div className="agm-layout">
          <Skeleton height={520} radius={20} />
          <Skeleton height={320} radius={20} />
        </div>
      ) : (
        <form className="agm-layout" onSubmit={onSubmit} noValidate>
          <div className="agm-main">
            {notSaved && (
              <div className="agm-alert" role="alert">
                <Warning size={22} weight="fill" aria-hidden="true" />
                <div>
                  <b>{t('السيرفر استلم الطلب بس ما حفظ التغيير', 'The server accepted the request but did not save it')}</b>
                  <p>
                    {t(
                      'عمليات إضافة وتعديل وحذف الألعاب بالباك إند لسا مش مبرمجة (بترجّع نجاح بدون ما تحفظ). الشاشة جاهزة وبتشتغل أول ما تنضاف. ما انحفظ: ',
                      'Creating, editing and deleting games is not implemented on the backend yet (it returns success without saving). This screen is ready and will work once it is. Not saved: ',
                    )}
                    {notSaved.join('، ')}
                  </p>
                </div>
              </div>
            )}

            <Section title={t('المعلومات الأساسية', 'Basic info')}>
              <Field label={labels.name} error={errors.name}>
                <input className="ui-input" value={form.name} maxLength={200} onChange={(e) => set('name', e.target.value)} />
              </Field>
              <Field label={labels.description} error={errors.description}>
                <textarea className="ui-input" rows={4} value={form.description} onChange={(e) => set('description', e.target.value)} />
              </Field>
              <Field label={labels.category_id} error={errors.category_id} group>
                <CustomSelect
                  ariaLabel={labels.category_id}
                  placeholder={t('اختار…', 'Choose…')}
                  value={String(form.category_id)}
                  onChange={(v) => set('category_id', v)}
                  options={cats.data?.map((c) => ({ value: String(c.id), label: c.name })) ?? []}
                />
              </Field>
            </Section>

            <Section title={t('الأسعار', 'Prices')} hint={t('بالليرة السورية، لحد خانتين عشريتين.', 'In SYP, up to 2 decimals.')}>
              <div className="agm-row">
                <Field label={labels.rental_price_per_day} error={errors.rental_price_per_day}>
                  <input className="ui-input" inputMode="decimal" dir="ltr" value={form.rental_price_per_day} onChange={(e) => set('rental_price_per_day', e.target.value.trim())} />
                </Field>
                <Field label={labels.purchase_price} error={errors.purchase_price}>
                  <input className="ui-input" inputMode="decimal" dir="ltr" value={form.purchase_price} onChange={(e) => set('purchase_price', e.target.value.trim())} />
                </Field>
              </div>
            </Section>

            <Section title={t('اللعب', 'Gameplay')}>
              <div className="agm-row agm-row--3">
                <Field label={labels.min_players} error={errors.min_players}>
                  <input className="ui-input" type="number" min={1} dir="ltr" value={form.min_players} onChange={(e) => set('min_players', e.target.value)} />
                </Field>
                <Field label={labels.max_players} error={errors.max_players}>
                  <input className="ui-input" type="number" min={1} dir="ltr" value={form.max_players} onChange={(e) => set('max_players', e.target.value)} />
                </Field>
                <Field label={labels.play_duration_minutes} error={errors.play_duration_minutes}>
                  <input className="ui-input" type="number" min={1} dir="ltr" value={form.play_duration_minutes} onChange={(e) => set('play_duration_minutes', e.target.value)} />
                </Field>
              </div>
              <div className="agm-row">
                <Field label={labels.min_age} error={errors.min_age}>
                  <input className="ui-input" type="number" min={1} dir="ltr" value={form.min_age} onChange={(e) => set('min_age', e.target.value)} />
                </Field>
                <Field label={labels.level_game} group>
                  <div className="agm-seg" role="radiogroup" aria-label={labels.level_game}>
                    {(['EASY', 'MEDIUM', 'HARD'] as GameLevel[]).map((l) => (
                      <button key={l} type="button" role="radio" aria-checked={form.level_game === l} className={form.level_game === l ? 'is-active' : ''} onClick={() => set('level_game', l)}>
                        {LEVEL_LABEL[l]}
                      </button>
                    ))}
                  </div>
                </Field>
              </div>
            </Section>

            <Section title={t('المخزون والحالة', 'Stock & status')}>
              <div className="agm-row">
                <Field
                  label={labels.stock_quantity}
                  error={errors.stock_quantity}
                  hint={isNew ? undefined : t('اتركه فاضي إذا ما بدك تغيّره', 'Leave empty to keep it unchanged')}
                >
                  <input className="ui-input" type="number" min={0} dir="ltr" value={form.stock_quantity} placeholder={isNew ? '0' : t('بدون تغيير', 'Unchanged')} onChange={(e) => set('stock_quantity', e.target.value)} />
                </Field>
                <Field
                  group
                  label={labels.subscription_tier}
                  error={errors.subscription_tier}
                  hint={isNew ? undefined : t('القيمة الحالية ما بترجع من السيرفر', 'The current value is not returned by the server')}
                >
                  <CustomSelect
                    ariaLabel={labels.subscription_tier}
                    placeholder={isNew ? t('اختار…', 'Choose…') : t('بدون تغيير', 'Unchanged')}
                    value={form.subscription_tier}
                    onChange={(v) => set('subscription_tier', v as GameTier | '')}
                    options={[
                      ...(isNew ? [] : [{ value: '', label: t('بدون تغيير', 'Unchanged') }]),
                      { value: 'A', label: 'A' },
                      { value: 'B', label: 'B' },
                      { value: 'C', label: 'C' },
                    ]}
                  />
                </Field>
              </div>
              <Field label={labels.status} group>
                <div className="agm-seg" role="radiogroup" aria-label={labels.status}>
                  {(
                    [
                      ['ACTIVE', t('فعّالة: بتبين بالموقع', 'Active: shown on the site')],
                      ['INACTIVE', t('موقوفة: مخفية عن الطلب', 'Inactive: hidden from ordering')],
                    ] as [GameStatus, string][]
                  ).map(([s, label]) => (
                    <button key={s} type="button" role="radio" aria-checked={form.status === s} className={form.status === s ? 'is-active' : ''} onClick={() => set('status', s)}>
                      {label}
                    </button>
                  ))}
                </div>
              </Field>
            </Section>
          </div>

          <aside className="agm-side">
            <Section title={t('الصور', 'Images')}>
              {game.data?.media.length ? (
                <div className="agm-media">
                  {game.data.media.map((m) => (
                    <figure key={m.id} className={m.is_primary ? 'is-primary' : ''}>
                      <img src={m.url} alt="" loading="lazy" />
                      {m.is_primary && <figcaption>{t('الأساسية', 'Primary')}</figcaption>}
                    </figure>
                  ))}
                </div>
              ) : (
                <p className="agm-muted">
                  <ImageIcon size={16} aria-hidden="true" /> {t('ما في صور', 'No images')}
                </p>
              )}
              <p className="agm-hint">
                <Info size={14} aria-hidden="true" />
                {t('رفع الصور بيحتاج endpoint بالسيرفر (لسا مش موجود).', 'Uploading images needs a server endpoint (not available yet).')}
              </p>
            </Section>

            {avail && game.data && (
              <Section title={t('الوضع الحالي', 'Current state')}>
                <dl className="ui-dl">
                  <dt>{t('المتاح هلأ', 'Available now')}</dt>
                  <dd>{game.data.available_quantity}</dd>
                  <dt>{t('للزبائن', 'For customers')}</dt>
                  <dd>{avail.label}</dd>
                  <dt>{t('آخر تعديل', 'Last updated')}</dt>
                  <dd>{new Date(game.data.updated_at).toLocaleDateString()}</dd>
                </dl>
                <Link className="agm-view" to={`/games/${game.data.id}`} target="_blank" rel="noopener">
                  {t('شوف صفحة اللعبة بالموقع ↗', 'View the game page ↗')}
                </Link>
              </Section>
            )}

            <div className="agm-actions">
              <button type="submit" className="ui-btn ui-btn--block" disabled={saving}>
                <FloppyDisk size={16} aria-hidden="true" /> {isNew ? t('إضافة اللعبة', 'Add game') : t('حفظ التعديلات', 'Save changes')}
              </button>
              {!isNew && (
                <button type="button" className="ui-btn ui-btn--danger ui-btn--block" onClick={onDelete} disabled={saving}>
                  <Trash size={16} aria-hidden="true" /> {t('حذف اللعبة', 'Delete game')}
                </button>
              )}
            </div>
          </aside>
        </form>
      )}
    </PageShell>
  )
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="ui-card agm-section">
      <header>
        <h2>{title}</h2>
        {hint && <p>{hint}</p>}
      </header>
      {children}
    </section>
  )
}

/** group = مجموعة أزرار (مش input واحد): منستعمل div، لأنو <label> بيكبس أول زر لما تكبس عالنص */
function Field({ label, error, hint, group = false, children }: { label: string; error?: string; hint?: string; group?: boolean; children: ReactNode }) {
  const Tag = group ? 'div' : 'label'
  return (
    <Tag className={`agm-field ${error ? 'has-error' : ''}`}>
      <span className="agm-label">{label}</span>
      {children}
      {error ? <span className="agm-error">{error}</span> : hint ? <span className="agm-fhint">{hint}</span> : null}
    </Tag>
  )
}
