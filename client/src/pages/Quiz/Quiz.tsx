import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, Baby, Books, Brain, Cards, Detective, Feather, Fire, GraduationCap, Handshake,
  Hourglass, HouseLine, Lightning, PuzzlePiece, Scales, Shuffle, Smiley, Sparkle,
  Strategy, Timer, Trophy, Users, UsersFour, UsersThree,
} from '@phosphor-icons/react'

import { useAsync } from '../../lib/useAsync'
import { LEVEL_LABEL } from '../../lib/format'
import { FILTER_VALUES, loadCatalog } from '../Games/Games'
import './Quiz.css'
import { usePageMeta } from '../../lib/usePageMeta'
import { usePreferences } from '../../context/PreferencesContext'

// «محتار؟» بيسأل نفس فلاتر صفحة الألعاب، وبالآخر بيفتح /games والفلاتر معبّاية (فكرة همام، 3 كانون الأول).
// «مو فارقة» = بلا فلتر لهالسؤال.
type Key = 'age' | 'players' | 'category' | 'time' | 'level'
type Answers = Partial<Record<Key, string>>
const ANY = 'any'

interface Question {
  key: Key
  title: string
  options: { value: string; label: string; icon: ReactNode }[]
}

type T = (ar: string, en: string) => string

// أيقونة لكل فئة حسب رقمها بالسيرفر، والباقي أيقونة عامة
const CATEGORY_ICON: Record<number, ReactNode> = {
  1: <Strategy weight="duotone" />, 2: <Smiley weight="duotone" />, 3: <Brain weight="duotone" />,
  4: <GraduationCap weight="duotone" />, 5: <Trophy weight="duotone" />, 6: <HouseLine weight="duotone" />,
  7: <Books weight="duotone" />, 8: <Handshake weight="duotone" />, 14: <Detective weight="duotone" />,
  15: <Cards weight="duotone" />,
}

const getQuestions = (t: T, categories: { id: number; name: string }[]): Question[] => {
  const any = { value: ANY, label: t('مو فارقة معي', "Doesn't matter"), icon: <Shuffle weight="duotone" /> }
  return [
    {
      key: 'age',
      title: t('لأي عمر اللعبة؟', 'What age is the game for?'),
      options: [
        { value: FILTER_VALUES.age[0], label: t('أطفال (أقل من 8)', 'Kids (under 8)'), icon: <Baby weight="duotone" /> },
        { value: FILTER_VALUES.age[1], label: t('يافعين (8-11)', 'Tweens (8-11)'), icon: <UsersThree weight="duotone" /> },
        { value: FILTER_VALUES.age[2], label: t('كبار (12 وأكثر)', 'Teens & adults (12+)'), icon: <Users weight="duotone" /> },
        any,
      ],
    },
    {
      key: 'players',
      title: t('قديش عدد اللاعبين؟', 'How many players?'),
      options: [
        { value: FILTER_VALUES.players[0], label: t('2-4 لاعبين', '2-4 players'), icon: <Users weight="duotone" /> },
        { value: FILTER_VALUES.players[1], label: t('5-8 لاعبين', '5-8 players'), icon: <UsersThree weight="duotone" /> },
        { value: FILTER_VALUES.players[2], label: t('9 أو أكثر', '9 or more'), icon: <UsersFour weight="duotone" /> },
        any,
      ],
    },
    {
      key: 'category',
      title: t('شو نوع اللعبة اللي بتفضلها؟', 'What type of game do you prefer?'),
      options: [
        ...categories.map((c) => ({
          value: String(c.id),
          label: c.name,
          icon: CATEGORY_ICON[c.id] ?? <PuzzlePiece weight="duotone" />,
        })),
        any,
      ],
    },
    {
      key: 'time',
      title: t('قديش معكم وقت؟', 'How much time do you have?'),
      options: [
        { value: FILTER_VALUES.time[0], label: t('أقل من 30 دقيقة', 'Under 30 minutes'), icon: <Lightning weight="duotone" /> },
        { value: FILTER_VALUES.time[1], label: t('30-60 دقيقة', '30-60 minutes'), icon: <Timer weight="duotone" /> },
        { value: FILTER_VALUES.time[2], label: t('أكتر من ساعة', 'Over an hour'), icon: <Hourglass weight="duotone" /> },
        any,
      ],
    },
    {
      key: 'level',
      title: t('شو مستوى الصعوبة اللي بناسبكن؟', 'What difficulty suits you?'),
      options: [
        { value: 'EASY', label: LEVEL_LABEL.EASY, icon: <Feather weight="duotone" /> },
        { value: 'MEDIUM', label: LEVEL_LABEL.MEDIUM, icon: <Scales weight="duotone" /> },
        { value: 'HARD', label: LEVEL_LABEL.HARD, icon: <Fire weight="duotone" /> },
        any,
      ],
    },
  ]
}

const STORAGE_KEY = 'kart-quiz-v2'
const AUTO_NEXT_MS = 380 // مهلة صغيرة ليشوف المستخدم اختياره قبل الانتقال

interface QuizState {
  step: number
  answers: Answers
}

function readState(): QuizState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as QuizState
  } catch {
    /* تخزين معطّل */
  }
  return { step: 0, answers: {} }
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function Quiz() {
  const { t } = usePreferences()
  usePageMeta(
    t('محتار؟', 'Not sure?'),
    t(
      'جاوب على 5 أسئلة سريعة ومنفتحلك الألعاب اللي بتناسب لمّتك.',
      "Answer 5 quick questions and we'll show you the games that fit your crew.",
    ),
  )
  const navigate = useNavigate()
  const catalog = useAsync(() => loadCatalog(), [])
  // بس الفئات اللي فيها ألعاب فعلاً، حتى ما يطلع خيار نتيجته فاضية
  const categories = useMemo(() => {
    const used = new Set(catalog.data?.games.filter((g) => g.status === 'ACTIVE').map((g) => g.category_id))
    return (catalog.data?.categories ?? []).filter((c) => used.has(c.id))
  }, [catalog.data])
  const QUESTIONS = useMemo(() => getQuestions(t, categories), [t, categories])
  const [state, setState] = useState<QuizState>(readState)
  const [direction, setDirection] = useState<'fwd' | 'back'>('fwd')
  const autoNext = useRef<number>(0)

  const { answers } = state
  const step = Math.min(state.step, QUESTIONS.length - 1)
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
    setState((s) => ({ ...s, step: Math.max(0, Math.min(QUESTIONS.length - 1, next)) }))
  }, [step, QUESTIONS.length])

  // النتيجة = صفحة الألعاب بنفس الفلاتر، وبترجع الأسئلة من أولها للمرة الجاية
  const finish = useCallback(() => {
    window.clearTimeout(autoNext.current)
    const params = new URLSearchParams()
    for (const key of ['category', 'players', 'time', 'age', 'level'] as Key[]) {
      const v = answers[key]
      if (v && v !== ANY) params.set(key, v)
    }
    setState({ step: 0, answers: {} })
    window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' })
    const qs = params.toString()
    navigate(`/games${qs ? `?${qs}` : ''}`)
  }, [answers, navigate])

  const choose = (value: string) => {
    setState((s) => ({ ...s, answers: { ...s.answers, [q.key]: value } }))
    // انتقال تلقائي للسؤال الجاي (آخر سؤال بيستنى زر "شوف الألعاب")
    if (!isLast) {
      window.clearTimeout(autoNext.current)
      autoNext.current = window.setTimeout(() => goTo(step + 1), AUTO_NEXT_MS)
    }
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

  return (
    <main className="quiz-page">
      <header className="quiz-head container">
        <span className="quiz-eyebrow">
          <Sparkle size={14} weight="fill" aria-hidden="true" />
          {t('مجاني وسريع', 'Free & quick')}
        </span>
        <h1>{t('محتار؟ خلّينا نختارلك اللعبة المثالية!', 'Not sure? Let us pick the perfect game for you!')}</h1>
        <p>{t(`جاوب على ${QUESTIONS.length} أسئلة سريعة ومنفتحلك الألعاب اللي بتناسب لمّتك.`, `Answer ${QUESTIONS.length} quick questions and we'll show you the games that fit your crew.`)}</p>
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
          {q.key === 'category' && catalog.loading && !catalog.data && (
            <p className="quiz-count" role="status">{t('عم نجيب الفئات…', 'Loading categories…')}</p>
          )}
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
              {t('شوف الألعاب', 'See the games')}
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
