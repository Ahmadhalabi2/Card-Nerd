import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowCounterClockwise, ArrowLeft, ArrowRight, Baby, Books, Brain, Check,
  Feather, Fire, GraduationCap, Handshake, Heart, Hourglass, HourglassHigh, HouseLine,
  Lightning, PencilSimple, PuzzlePiece, Scales, Smiley, Sparkle, Strategy, Timer, Trophy,
  Users, UsersFour, UsersThree, X,
} from '@phosphor-icons/react'

import { ErrorState } from '../../components/ui/ui'
import { useAsync } from '../../lib/useAsync'
import { loadCatalog } from '../Games/Games'
import GameProductCard from '../Games/GameProductCard'
import { rankGames, type QuizAnswers } from './quizEngine'
import './Quiz.css'
import { usePageMeta } from '../../lib/usePageMeta'
import { usePreferences } from '../../context/PreferencesContext'

type Key = keyof QuizAnswers

interface Question {
  key: Key
  title: string
  options: { value: string; label: string; icon: ReactNode }[]
}

// دالة مش ثابت حتى تتحدّث النصوص مع تغيير اللغة
type T = (ar: string, en: string) => string

const getQuestions = (t: T): Question[] => [
  {
    key: 'audience',
    title: t('مين رح يلعب معك؟', 'Who are you playing with?'),
    options: [
      { value: 'family',  label: t('العيلة', 'Family'),           icon: <HouseLine weight="duotone" /> },
      { value: 'friends', label: t('الأصحاب', 'Friends'),         icon: <UsersThree weight="duotone" /> },
      { value: 'kids',    label: t('الأطفال', 'Kids'),             icon: <Baby weight="duotone" /> },
      { value: 'couple',  label: t('شخصين فقط', 'Just two'),      icon: <Heart weight="duotone" /> },      { value: 'group',   label: t('مجموعة كبيرة', 'Big group'),  icon: <UsersFour weight="duotone" /> },
    ],
  },
  {
    key: 'players',
    title: t('قديش عدد اللاعبين؟', 'How many players?'),
    options: [
      { value: '2',   label: t('2 لاعبين', '2 players'),       icon: <Users weight="duotone" /> },
      { value: '3-4', label: t('3-4 لاعبين', '3-4 players'),   icon: <UsersThree weight="duotone" /> },
      { value: '5-6', label: t('5-6 لاعبين', '5-6 players'),   icon: <UsersFour weight="duotone" /> },
      { value: '7+',  label: t('أكتر من 6', 'More than 6'),    icon: <UsersFour weight="fill" /> },
    ],
  },
  {
    key: 'category',
    title: t('شو نوع اللعبة اللي بتفضلها؟', 'What type of game do you prefer?'),
    options: [
      { value: 'strategy', label: t('استراتيجية', 'Strategy'),              icon: <Strategy weight="duotone" /> },
      { value: 'party',    label: t('حفلات ولمات', 'Party games'),          icon: <Smiley weight="duotone" /> },
      { value: 'puzzle',   label: t('ألغاز', 'Puzzles'),                    icon: <Brain weight="duotone" /> },
      { value: 'coop',     label: t('تعاونية', 'Cooperative'),              icon: <Handshake weight="duotone" /> },
      { value: 'family',   label: t('عائلية', 'Family'),                    icon: <HouseLine weight="duotone" /> },
      { value: 'classic',  label: t('كلاسيكيات', 'Classics'),               icon: <Trophy weight="duotone" /> },
      { value: 'words',    label: t('كلمات وثقافة', 'Words & trivia'),       icon: <Books weight="duotone" /> },
      { value: 'kids',     label: t('ألعاب أطفال', "Kids' games"),          icon: <GraduationCap weight="duotone" /> },
    ],
  },
  {
    key: 'time',
    title: t('قديش معكم وقت؟', 'How much time do you have?'),
    options: [
      { value: 'lt20',   label: t('أقل من 20 دقيقة', 'Under 20 minutes'),  icon: <Lightning weight="duotone" /> },
      { value: '20-45',  label: t('20-45 دقيقة', '20-45 minutes'),         icon: <Timer weight="duotone" /> },
      { value: '45-90',  label: t('45-90 دقيقة', '45-90 minutes'),         icon: <Hourglass weight="duotone" /> },
      { value: 'gt90',   label: t('أكتر من 90 دقيقة', 'Over 90 minutes'), icon: <HourglassHigh weight="duotone" /> },
    ],
  },
  {
    key: 'level',
    title: t('شو مستوى الصعوبة اللي بناسبكن؟', 'What difficulty suits you?'),
    options: [
      { value: 'EASY',   label: t('سهل — للمبتدئين', 'Easy — beginner'),      icon: <Feather weight="duotone" /> },
      { value: 'MEDIUM', label: t('متوسط — شوي تحدي', 'Medium — some challenge'), icon: <Scales weight="duotone" /> },
      { value: 'HARD',   label: t('صعب — لمحبي التحدي', 'Hard — for challengers'), icon: <Fire weight="duotone" /> },
    ],
  },
]

const STORAGE_KEY = 'kart-quiz'
const AUTO_NEXT_MS = 380 // مهلة صغيرة ليشوف المستخدم اختياره قبل الانتقال
const THINK_MS = 1100 // "رفيق اللعبة عم يختار…" قبل النتيجة

interface QuizState {
  step: number
  answers: QuizAnswers
  done: boolean
}

function readState(): QuizState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as QuizState
  } catch {
    /* تخزين معطّل */
  }
  return { step: 0, answers: {}, done: false }
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function Quiz() {
  const { t, language } = usePreferences()
  usePageMeta(
    t('محتار؟', 'Not sure?'),
    t(
      'جاوب على 5 أسئلة سريعة ومنرشّحلك أنسب 3 ألعاب طاولة للمّتك.',
      "Answer 5 quick questions and we'll pick the 3 best board games for your crew.",
    ),
  )
  const QUESTIONS = useMemo(() => getQuestions(t), [t])
  const [state, setState] = useState<QuizState>(readState)
  const [direction, setDirection] = useState<'fwd' | 'back'>('fwd')
  const [thinking, setThinking] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [draftAnswers, setDraftAnswers] = useState<QuizAnswers>({})
  const resultsRef = useRef<HTMLElement>(null)
  const autoNext = useRef<number>(0)
  const catalog = useAsync(() => loadCatalog(), [])

  const { step, answers, done } = state
  const q = QUESTIONS[step]
  const current = answers[q.key]
  const isLast = step === QUESTIONS.length - 1
  const answeredCount = QUESTIONS.filter((x) => answers[x.key]).length

  // حفظ التقدّم: لو حدّث الصفحة بيكمّل من مكانه
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* تجاهل */
    }
  }, [state])

  useEffect(() => () => window.clearTimeout(autoNext.current), [])


  const goTo = useCallback((next: number) => {
    window.clearTimeout(autoNext.current)
    setDirection(next > step ? 'fwd' : 'back')
    setState((s) => ({ ...s, step: Math.max(0, Math.min(QUESTIONS.length - 1, next)), done: false }))
  }, [step, QUESTIONS.length])

  const finish = useCallback(() => {
    window.clearTimeout(autoNext.current)
    setThinking(!reducedMotion())
    setState((s) => ({ ...s, done: true }))
    window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }, [])

  useEffect(() => {
    if (!thinking) return
    const t = window.setTimeout(() => setThinking(false), THINK_MS)
    return () => window.clearTimeout(t)
  }, [thinking])

  const choose = (value: string) => {
    setState((s) => ({ ...s, answers: { ...s.answers, [q.key]: value } }))
    // انتقال تلقائي للسؤال الجاي (آخر سؤال بيستنى زر "شوف النتيجة")
    if (!isLast) {
      window.clearTimeout(autoNext.current)
      autoNext.current = window.setTimeout(() => goTo(step + 1), AUTO_NEXT_MS)
    }
  }

  const restart = () => {
    setDirection('back')
    setState({ step: 0, answers: {}, done: false })
    window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }

  /* فتح لوحة التعديل — نسخ الإجابات الحالية للـ draft */
  const openEdit = () => {
    setDraftAnswers({ ...answers })
    setEditOpen(true)
  }

  /* تغيير إجابة في الـ draft فقط */
  const changeAnswer = (key: Key, value: string) => {
    setDraftAnswers((d) => ({ ...d, [key]: value }))
  }

  /* تأكيد التعديل — تطبيق الـ draft على الإجابات الفعلية ثم سكرول للنتائج */
  const confirmEdit = () => {
    setState((s) => ({ ...s, answers: draftAnswers }))
    setEditOpen(false)
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
    }, 50)
  }

  /* إلغاء التعديل */
  const cancelEdit = () => {
    setEditOpen(false)
  }

  // الأرقام بالكيبورد بتختار، و Enter بيكمّل
  const onKeyDown = (e: KeyboardEvent) => {
    const n = Number(e.key)
    if (n >= 1 && n <= q.options.length) {
      e.preventDefault()
      choose(q.options[n - 1].value)
    } else if (e.key === 'Enter' && current && (e.target as HTMLElement).tagName !== 'BUTTON') {
      if (isLast) finish()
      else goTo(step + 1)
    }
  }

  const results = useMemo(() => {
    if (!done || !catalog.data) return []
    return rankGames(catalog.data.games, catalog.data.categories, catalog.data.ratings, answers)
    // language: أسباب الترشيح بتنترجم وقت الترتيب
  }, [done, catalog.data, answers, language])

  const categoryName = useMemo(
    () => new Map(catalog.data?.categories.map((c) => [c.id, c.name]) ?? []),
    [catalog.data],
  )

  // ── النتيجة ──
  if (done) {
    return (
      <main className="quiz-page">
        <section className="quiz-results container" aria-live="polite" ref={resultsRef}>
          {thinking || (catalog.loading && !catalog.data) ? (
            <div className="quiz-thinking" role="status">
              <span className="quiz-thinking-die" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <p>{t('رفيق اللعبة عم يختارلكم أحلى الألعاب…', 'Your game buddy is picking the best games for you…')}</p>
            </div>
          ) : catalog.error ? (
            <ErrorState error={catalog.error} onRetry={catalog.reload} />
          ) : (
            <>
              <header className="quiz-results-head">
                <span className="quiz-pill">
                  <Trophy size={15} weight="fill" aria-hidden="true" />
                  {t('لقينا لعبتك!', 'We found your game!')}
                </span>
                <h1>
                  {language === 'ar' ? (
                    <>هدول أكتر {results.length === 3 ? '3 ألعاب' : results.length === 2 ? 'لعبتين' : 'لعبة'} بيناسبوا جوّكم!</>
                  ) : results.length === 3 ? (
                    'These 3 games fit your vibe best!'
                  ) : results.length === 2 ? (
                    'These 2 games fit your vibe best!'
                  ) : (
                    'This game fits your vibe best!'
                  )}
                </h1>
                <p>{t('بناءً على إجاباتك، رفيق اللعبة رشّحلك هالتشكيلة الرهيبة:', 'Based on your answers, your game buddy picked this awesome lineup:')}</p>

                <button
                  type="button"
                  className="quiz-edit-btn"
                  onClick={() => editOpen ? cancelEdit() : openEdit()}
                  aria-expanded={editOpen}
                >
                  <PencilSimple size={14} />
                  {editOpen ? t('إلغاء التعديل', 'Cancel') : t('تعديل الإجابات', 'Edit answers')}
                </button>

                {/* لوحة تعديل الإجابات */}
                {editOpen && (
                  <div className="quiz-edit-panel" aria-label={t('تعديل إجاباتك', 'Edit your answers')}>
                    <div className="quiz-edit-panel-head">
                      <span>{t('اختر إجاباتك من جديد', 'Update your answers')}</span>
                      <button type="button" className="quiz-edit-close" onClick={cancelEdit}>
                        <X size={14} />
                      </button>
                    </div>
                    {QUESTIONS.map((qq) => (
                      <div key={qq.key} className="quiz-edit-section">
                        <p className="quiz-edit-section-title">{qq.title}</p>
                        <div className="quiz-edit-options">
                          {qq.options.map((o) => {
                            const selected = draftAnswers[qq.key] === o.value
                            return (
                              <button
                                key={o.value}
                                type="button"
                                className={`quiz-edit-option${selected ? ' is-selected' : ''}`}
                                onClick={() => changeAnswer(qq.key, o.value)}
                              >
                                <span className="quiz-edit-option-icon">{o.icon}</span>
                                <span>{o.label}</span>
                                {selected && <Check size={12} weight="bold" className="quiz-edit-check" />}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    ))}
                    <div className="quiz-edit-panel-footer">
                      <button type="button" className="quiz-edit-cancel" onClick={cancelEdit}>
                        {t('إلغاء', 'Cancel')}
                      </button>
                      <button type="button" className="quiz-edit-confirm" onClick={confirmEdit}>
                        <Check size={15} weight="bold" />
                        {t('تأكيد وتحديث النتائج', 'Confirm & update results')}
                      </button>
                    </div>
                  </div>
                )}
              </header>

              {results.length > 0 ? (
                <div className="quiz-results-grid">
                  {results.map((m, i) => (
                    <GameProductCard
                      key={m.game.id}
                      className={`quiz-result-card ${i === 0 ? 'is-best' : ''}`}
                      game={m.game}
                      categoryName={categoryName.get(m.game.category_id)}
                      rating={catalog.data?.ratings.get(m.game.id)}
                      badge={
                        <span className={`quiz-match ${i === 0 ? 'is-best' : ''}`} title={t('نسبة التطابق مع إجاباتك', 'How well it matches your answers')}>
                          {i === 0 && <Sparkle size={12} weight="fill" aria-hidden="true" />}
                          {t(`تطابق ${m.score}%`, `${m.score}% match`)}
                        </span>
                      }
                      extra={
                        m.reasons.length > 0 && (
                          <ul className="quiz-reasons" aria-label={t('ليش رشّحناها', 'Why we picked it')}>
                            {m.reasons.map((r) => (
                              <li key={r}>{r}</li>
                            ))}
                          </ul>
                        )
                      }
                    />
                  ))}
                </div>
              ) : (
                <p className="quiz-empty">{t('ما في ألعاب متاحة حالياً، جرّب بعد شوي.', 'No games available right now. Try again in a bit.')}</p>
              )}

              <div className="quiz-results-actions">
                <Link className="primary-btn" to="/games">
                  {t('تصفّح باقي الألعاب', 'Browse all games')}
                </Link>
                <button type="button" className="ghost-btn" onClick={restart}>
                  <ArrowCounterClockwise size={16} aria-hidden="true" />
                  {t('أعد الاختبار', 'Retake the quiz')}
                </button>
              </div>
            </>
          )}
        </section>
      </main>
    )
  }

  // ── الأسئلة ──
  return (
    <main className="quiz-page">
      <header className="quiz-head container">
        <span className="quiz-eyebrow">
          <Sparkle size={14} weight="fill" aria-hidden="true" />
          {t('مجاني وسريع', 'Free & quick')}
        </span>
        <h1>{t('محتار؟ خلّينا نختارلك اللعبة المثالية!', 'Not sure? Let us pick the perfect game for you!')}</h1>
        <p>{t(`جاوب على ${QUESTIONS.length} أسئلة سريعة وبنقترحلك أنسب لعبة للمّتك.`, `Answer ${QUESTIONS.length} quick questions and we'll suggest the best game for your crew.`)}</p>
      </header>

      <section className="quiz-card" aria-labelledby="quiz-question" onKeyDown={onKeyDown}>
        <div className="quiz-card-top">
          <span className="quiz-count">
            {t(`سؤال ${step + 1} من ${QUESTIONS.length}`, `Question ${step + 1} of ${QUESTIONS.length}`)}
          </span>
          <span className="quiz-tag">{t('محتار؟', 'Not sure?')}</span>
        </div>

        <div
          className="quiz-progress"
          role="progressbar"
          aria-label={t('التقدّم بالأسئلة', 'Quiz progress')}
          aria-valuemin={0}
          aria-valuemax={QUESTIONS.length}
          aria-valuenow={answeredCount}
        >
          <i style={{ width: `${((step + (current ? 1 : 0)) / QUESTIONS.length) * 100}%` }} />
        </div>

        {/* key بيعيد تشغيل حركة الدخول مع كل سؤال */}
        <div key={step} className={`quiz-step is-${direction}`}>
          <h2 id="quiz-question">{q.title}</h2>
          <div className="quiz-options" role="radiogroup" aria-labelledby="quiz-question">
            {q.options.map((o, i) => {
              const selected = current === o.value
              return (
                <button
                  key={o.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={`quiz-option ${selected ? 'is-selected' : ''}`}
                  onClick={() => choose(o.value)}
                  style={{ animationDelay: `${i * 45}ms` }}
                >
                  <span className="quiz-option-icon" aria-hidden="true">
                    {o.icon}
                  </span>
                  <span className="quiz-option-label">{o.label}</span>
                  <kbd className="quiz-option-key" aria-hidden="true">
                    {i + 1}
                  </kbd>
                </button>
              )
            })}
          </div>
        </div>

        <div className="quiz-nav">
          <button type="button" className="quiz-prev" onClick={() => goTo(step - 1)} disabled={step === 0}>
            <ArrowRight size={16} aria-hidden="true" className="dir-flip" />
            {t('السابق', 'Previous')}
          </button>
          {isLast ? (
            <button type="button" className="primary-btn quiz-next" onClick={finish} disabled={!current}>
              {t('شوف النتيجة', 'See results')}
              <Sparkle size={16} weight="fill" aria-hidden="true" />
            </button>
          ) : (
            <button type="button" className="primary-btn quiz-next" onClick={() => goTo(step + 1)} disabled={!current}>
              {t('التالي', 'Next')}
              <ArrowLeft size={16} aria-hidden="true" className="dir-flip" />
            </button>
          )}
        </div>
      </section>
    </main>
  )
}
