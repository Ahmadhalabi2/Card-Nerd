import { normalizeArabic } from '../../lib/format'
import { tr } from '../../lib/i18n'
import type { Category, GameLevel, GameListItem, TopRatedGame } from '../../lib/types'

/**
 * محرك "محتار؟": بيعطي كل لعبة علامة من 100 حسب إجابات المستخدم ويرتّبهم.
 *
 * الأوزان:   عدد اللاعبين 30 · نوع التحدي 25 · مين بيلعب 20 · الوقت 15 · المستوى 10
 * - كل معيار بيعطي نسبة 0..1 (مش بس نعم/لا)، فلعبة قريبة كتير ما بتنظلم.
 * - التصنيفات بتنطابق بالاسم (كلمات مفتاحية بعد توحيد الحروف)، فإضافة تصنيف جديد ما بتكسر شي.
 * - النتيجة دايماً فيها ألعاب: الترتيب نسبي، والأولوية للمتوفر وبعدين للأعلى تقييماً.
 */

export type Audience = 'family' | 'friends' | 'kids' | 'group' | 'solo'
export type PlayersRange = '2' | '3-4' | '5-6' | '7+'
export type Challenge = 'puzzle' | 'strategy' | 'fun' | 'quick' | 'learn'
export type TimeRange = 'lt15' | '15-30' | '30-60' | 'gt60'

export interface QuizAnswers {
  audience?: Audience
  players?: PlayersRange
  challenge?: Challenge
  time?: TimeRange
  level?: GameLevel
}

export interface GameMatch {
  game: GameListItem
  score: number // 0..100
  reasons: string[]
}

const WEIGHTS = { players: 30, challenge: 25, audience: 20, time: 15, level: 10 }

// كلمات مفتاحية للتصنيفات (بعد normalizeArabic)
const CAT = {
  strategy: 'استراتيج',
  party: 'حفل',
  puzzle: 'لغز',
  puzzle2: 'الغاز',
  kids: 'اطفال',
  classic: 'كلاسيك',
  family: 'عائل',
  words: 'كلمات',
  coop: 'تعاون',
}

const clamp01 = (n: number) => Math.max(0, Math.min(1, n))

function categoryMatches(catName: string, keys: string[]) {
  const n = normalizeArabic(catName)
  return keys.some((k) => n.includes(k))
}

/** نسبة تغطية مدى عدد اللاعبين المطلوب من مدى اللعبة */
function scorePlayers(g: GameListItem, p: PlayersRange): number {
  const [lo, hi] = { '2': [2, 2], '3-4': [3, 4], '5-6': [5, 6], '7+': [7, 7] }[p]
  if (p === '7+') return g.max_players >= 7 ? 1 : g.max_players >= 6 ? 0.35 : 0
  const overlap = Math.min(hi, g.max_players) - Math.max(lo, g.min_players) + 1
  if (overlap <= 0) {
    // ما في تقاطع: قريبة بلاعب واحد بتاخد شوي
    const gap = g.min_players > hi ? g.min_players - hi : lo - g.max_players
    return gap === 1 ? 0.25 : 0
  }
  return clamp01(overlap / (hi - lo + 1))
}

function scoreAudience(g: GameListItem, cat: string, a: Audience): number {
  switch (a) {
    case 'solo':
      return g.min_players === 1 ? 1 : 0
    case 'kids': {
      const age = g.min_age <= 6 ? 1 : g.min_age <= 7 ? 0.8 : g.min_age <= 8 ? 0.4 : 0
      return clamp01(age * 0.6 + (categoryMatches(cat, [CAT.kids, CAT.family]) ? 0.4 : 0))
    }
    case 'family': {
      const age = g.min_age <= 8 ? 1 : g.min_age <= 10 ? 0.5 : 0
      const fit = categoryMatches(cat, [CAT.family, CAT.classic, CAT.kids, CAT.party]) ? 1 : 0.4
      return clamp01(age * 0.5 + fit * 0.5)
    }
    case 'friends': {
      const fit = categoryMatches(cat, [CAT.party, CAT.words, CAT.strategy, CAT.coop]) ? 1 : 0.4
      return clamp01(fit * 0.7 + (g.max_players >= 4 ? 0.3 : 0))
    }
    case 'group': {
      const size = g.max_players >= 8 ? 1 : g.max_players >= 6 ? 0.6 : 0
      return clamp01(size * 0.7 + (categoryMatches(cat, [CAT.party, CAT.words]) ? 0.3 : 0))
    }
  }
}

function scoreChallenge(g: GameListItem, cat: string, c: Challenge): number {
  switch (c) {
    case 'puzzle':
      return categoryMatches(cat, [CAT.puzzle, CAT.puzzle2]) ? 1 : categoryMatches(cat, [CAT.coop, CAT.words]) ? 0.5 : 0.1
    case 'strategy':
      return categoryMatches(cat, [CAT.strategy]) ? 1 : categoryMatches(cat, [CAT.classic, CAT.coop]) ? 0.6 : 0.1
    case 'fun':
      return categoryMatches(cat, [CAT.party]) ? 1 : categoryMatches(cat, [CAT.words, CAT.family]) ? 0.6 : 0.15
    case 'quick': {
      const fast = g.play_duration_minutes <= 20 ? 1 : g.play_duration_minutes <= 30 ? 0.8 : g.play_duration_minutes <= 45 ? 0.3 : 0
      const easy = g.level_game === 'EASY' ? 1 : g.level_game === 'MEDIUM' ? 0.4 : 0
      return clamp01(fast * 0.6 + easy * 0.4)
    }
    case 'learn':
      return categoryMatches(cat, [CAT.kids]) ? 1 : categoryMatches(cat, [CAT.words, CAT.puzzle, CAT.puzzle2]) ? 0.6 : 0.1
  }
}

function scoreTime(g: GameListItem, t: TimeRange): number {
  const [lo, hi] = { lt15: [0, 15], '15-30': [15, 30], '30-60': [30, 60], gt60: [60, 999] }[t]
  const m = g.play_duration_minutes
  if (m >= lo && m <= hi) return 1
  const distance = m < lo ? lo - m : m - hi
  return clamp01(1 - distance / 45) // كل ما بعدت أكتر عن المدى، بتنقص
}

function scoreLevel(g: GameListItem, l: GameLevel): number {
  const order: GameLevel[] = ['EASY', 'MEDIUM', 'HARD']
  const d = Math.abs(order.indexOf(g.level_game) - order.indexOf(l))
  return d === 0 ? 1 : d === 1 ? 0.45 : 0
}

// أسباب الترشيح بتظهر كشارات صغيرة على الكرت
// دالة مش ثابت: tr() بيقرا اللغة وقت الاستدعاء
const getReason = () => ({
  players: tr('مناسبة لعددكم', 'Fits your group size'),
  challenge: {
    puzzle: tr('بتشغّل المخ', 'Brain teaser'),
    strategy: tr('تخطيط وذكاء', 'Smart planning'),
    fun: tr('ضحك وحماس', 'Laughs & thrills'),
    quick: tr('سريعة وخفيفة', 'Quick & light'),
    learn: tr('تعليمية ومسلية', 'Fun & educational'),
  },
  audience: {
    family: tr('للعيلة', 'Family-friendly'),
    friends: tr('لقعدة الأصحاب', 'Great with friends'),
    kids: tr('مناسبة للأطفال', 'Kid-friendly'),
    group: tr('للمجموعات الكبيرة', 'Big-group pick'),
    solo: tr('بتنلعب لحالك', 'Solo-friendly'),
  },
  time: tr('على قد وقتكم', 'Fits your time'),
  level: tr('بالمستوى اللي بدك ياه', 'Right difficulty'),
})

export function rankGames(
  games: GameListItem[],
  categories: Category[],
  ratings: Map<number, TopRatedGame>,
  answers: QuizAnswers,
  limit = 3,
): GameMatch[] {
  const catName = new Map(categories.map((c) => [c.id, c.name]))
  const REASON = getReason()

  return games
    .filter((g) => g.status === 'ACTIVE')
    .map((g) => {
      const cat = catName.get(g.category_id) ?? ''
      const parts: { key: keyof typeof WEIGHTS; value: number; reason: string }[] = []
      if (answers.players) parts.push({ key: 'players', value: scorePlayers(g, answers.players), reason: REASON.players })
      if (answers.challenge)
        parts.push({ key: 'challenge', value: scoreChallenge(g, cat, answers.challenge), reason: REASON.challenge[answers.challenge] })
      if (answers.audience)
        parts.push({ key: 'audience', value: scoreAudience(g, cat, answers.audience), reason: REASON.audience[answers.audience] })
      if (answers.time) parts.push({ key: 'time', value: scoreTime(g, answers.time), reason: REASON.time })
      if (answers.level) parts.push({ key: 'level', value: scoreLevel(g, answers.level), reason: REASON.level })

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
      // تعادل: المتوفر أولاً، وبعدين الأعلى تقييماً
      const avail = Number(b.game.available_quantity > 0) - Number(a.game.available_quantity > 0)
      if (avail) return avail
      return Number(ratings.get(b.game.id)?.rating_avg ?? 0) - Number(ratings.get(a.game.id)?.rating_avg ?? 0)
    })
    .slice(0, limit)
}
