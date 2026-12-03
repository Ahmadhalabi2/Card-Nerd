import { tr } from '../../lib/i18n'
import type { Category, GameLevel, GameListItem, TopRatedGame } from '../../lib/types'

/**
 * محرك "محتار؟": يعطي كل لعبة علامة من 100 حسب إجابات المستخدم.
 *
 * الأوزان: عدد اللاعبين 30 · فئة اللعبة 25 · الوقت 20 · المستوى 15 · الجمهور 10
 *
 * الفئات مطابقة لما في DB:
 *   1-استراتيجية  2-حفلات ولمات  3-ألغاز  4-أطفال
 *   5-كلاسيكيات   6-عائلية        7-كلمات وثقافة عامة  8-تعاونية
 */

export type Audience  = 'family' | 'friends' | 'kids' | 'couple' | 'group'
export type PlayersRange = '2' | '3-4' | '5-6' | '7+'
export type CategoryPick = 'strategy' | 'party' | 'puzzle' | 'kids' | 'coop' | 'family' | 'classic' | 'words'
export type TimeRange = 'lt20' | '20-45' | '45-90' | 'gt90'

export interface QuizAnswers {
  audience?  : Audience
  players?   : PlayersRange
  category?  : CategoryPick
  time?      : TimeRange
  level?     : GameLevel
}

export interface GameMatch {
  game: GameListItem
  score: number
  reasons: string[]
}

const WEIGHTS = { players: 30, category: 25, time: 20, level: 15, audience: 10 }

/* خريطة الاختيار → category_id بالـ DB */
const CAT_IDS: Record<CategoryPick, number[]> = {
  strategy : [1],
  party    : [2],
  puzzle   : [3],
  kids     : [4],
  classic  : [5],
  family   : [6],
  words    : [7],
  coop     : [8],
}

const clamp01 = (n: number) => Math.max(0, Math.min(1, n))

/* ── عدد اللاعبين ── */
function scorePlayers(g: GameListItem, p: PlayersRange): number {
  if (p === '7+') return g.max_players >= 7 ? 1 : g.max_players >= 6 ? 0.4 : 0
  const ranges: Record<string, [number, number]> = {
    '2'  : [2, 2],
    '3-4': [3, 4],
    '5-6': [5, 6],
  }
  const range = ranges[p]
  if (!range) return 0
  const [lo, hi] = range
  const overlap = Math.min(hi, g.max_players) - Math.max(lo, g.min_players) + 1
  if (overlap <= 0) {
    const gap = g.min_players > hi ? g.min_players - hi : lo - g.max_players
    return gap === 1 ? 0.25 : 0
  }
  return clamp01(overlap / (hi - lo + 1))
}

/* ── فئة اللعبة (مطابقة بالـ ID) ── */
function scoreCategory(g: GameListItem, c: CategoryPick): number {
  return CAT_IDS[c].includes(g.category_id) ? 1 : 0
}

/* ── الوقت ── */
function scoreTime(g: GameListItem, t: TimeRange): number {
  const ranges: Record<TimeRange, [number, number]> = {
    lt20   : [0,  20],
    '20-45': [20, 45],
    '45-90': [45, 90],
    gt90   : [90, 999],
  }
  const range = ranges[t]
  if (!range) return 0
  const [lo, hi] = range
  const m = g.play_duration_minutes
  if (m >= lo && m <= hi) return 1
  const dist = m < lo ? lo - m : m - hi
  return clamp01(1 - dist / 40)
}

/* ── المستوى ── */
function scoreLevel(g: GameListItem, l: GameLevel): number {
  const order: GameLevel[] = ['EASY', 'MEDIUM', 'HARD']
  const d = Math.abs(order.indexOf(g.level_game) - order.indexOf(l))
  return d === 0 ? 1 : d === 1 ? 0.4 : 0
}

/* ── الجمهور (عامل ثانوي) ── */
function scoreAudience(g: GameListItem, a: Audience): number {
  switch (a) {
    case 'kids':
      return g.min_age <= 7 ? 1 : g.min_age <= 9 ? 0.5 : 0.1
    case 'couple':
      return g.min_players <= 2 && g.max_players >= 2 ? 1 : 0.2
    case 'family':
      return g.min_age <= 10 && g.max_players >= 4 ? 1 : 0.4
    case 'friends':
      return g.max_players >= 4 ? 1 : 0.5
    case 'group':
      return g.max_players >= 6 ? 1 : g.max_players >= 5 ? 0.5 : 0.1
  }
}

/* ── أسباب الترشيح ── */
const getReasons = () => ({
  players : tr('مناسبة لعددكم', 'Fits your group size'),
  time    : tr('على قد وقتكم', 'Fits your time'),
  level   : tr('المستوى اللي بدك ياه', 'Right difficulty'),
  category: {
    strategy : tr('من فئة الاستراتيجية', 'Strategy game'),
    party    : tr('من فئة حفلات ولمات', 'Party game'),
    puzzle   : tr('من فئة الألغاز', 'Puzzle game'),
    kids     : tr('من فئة الأطفال', 'Kids game'),
    classic  : tr('من الكلاسيكيات', 'Classic game'),
    family   : tr('من فئة العائلية', 'Family game'),
    words    : tr('من فئة الكلمات والثقافة', 'Words & trivia game'),
    coop     : tr('من فئة التعاونية', 'Cooperative game'),
  },
  audience: {
    family  : tr('للعيلة', 'Family-friendly'),
    friends : tr('لقعدة الأصحاب', 'Great with friends'),
    kids    : tr('مناسبة للأطفال', 'Kid-friendly'),
    couple  : tr('لشخصين', 'Great for two'),
    group   : tr('للمجموعات الكبيرة', 'Big-group pick'),
  },
})

export function rankGames(
  games     : GameListItem[],
  categories: Category[],
  ratings   : Map<number, TopRatedGame>,
  answers   : QuizAnswers,
  limit = 3,
): GameMatch[] {
  void categories // الفئات محسوبة بالـ ID مباشرة
  const R = getReasons()

  return games
    .filter((g) => g.status === 'ACTIVE')
    .map((g) => {
      type Part = { key: keyof typeof WEIGHTS; value: number; reason: string }
      const parts: Part[] = []

      if (answers.players)
        parts.push({ key: 'players',  value: scorePlayers(g, answers.players),   reason: R.players })
      if (answers.category)
        parts.push({ key: 'category', value: scoreCategory(g, answers.category), reason: R.category[answers.category] })
      if (answers.time)
        parts.push({ key: 'time',     value: scoreTime(g, answers.time),         reason: R.time })
      if (answers.level)
        parts.push({ key: 'level',    value: scoreLevel(g, answers.level),       reason: R.level })
      if (answers.audience)
        parts.push({ key: 'audience', value: scoreAudience(g, answers.audience), reason: R.audience[answers.audience] })

      const max = parts.reduce((s, p) => s + WEIGHTS[p.key], 0) || 1
      const got = parts.reduce((s, p) => s + WEIGHTS[p.key] * p.value, 0)
      const reasons = parts
        .filter((p) => p.value >= 0.8)
        .sort((a, b) => WEIGHTS[b.key] - WEIGHTS[a.key])
        .map((p) => p.reason)
        .slice(0, 3)

      return { game: g, score: Math.round((got / max) * 100), reasons }
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      const avail = Number(b.game.available_quantity > 0) - Number(a.game.available_quantity > 0)
      if (avail) return avail
      return Number(ratings.get(b.game.id)?.rating_avg ?? 0) - Number(ratings.get(a.game.id)?.rating_avg ?? 0)
    })
    .slice(0, limit)
}
