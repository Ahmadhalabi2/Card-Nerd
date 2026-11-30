import type { Icon } from '@phosphor-icons/react'
import { Balloon, BookOpenText, Confetti, Crown, DiceFive, Handshake, HouseLine, PuzzlePiece, Shapes } from '@phosphor-icons/react'
import { normalizeArabic } from './format'

export type CategoryTone = 'orange' | 'blue' | 'yellow' | 'green' | 'purple' | 'muted'

interface CategoryVisual {
  Icon: Icon
  tone: CategoryTone
}

// المطابقة بكلمة مفتاحية من اسم التصنيف (بعد توحيد الحروف)، فالتصنيفات الجديدة بتاخد أيقونة مناسبة.
// الترتيب مهم: أول قاعدة بتطابق هي اللي بتنطبق ("كلمات" فيها "لمات" فلازم تجي قبل الحفلات).
const RULES: { keywords: string[]; visual: CategoryVisual }[] = [
  { keywords: ['كلمات', 'ثقاف'], visual: { Icon: BookOpenText, tone: 'blue' } },
  { keywords: ['استراتيج'], visual: { Icon: Crown, tone: 'orange' } },
  { keywords: ['حفل'], visual: { Icon: Confetti, tone: 'purple' } },
  { keywords: ['لغز', 'الغاز'], visual: { Icon: PuzzlePiece, tone: 'blue' } },
  { keywords: ['اطفال', 'طفل'], visual: { Icon: Balloon, tone: 'yellow' } },
  { keywords: ['كلاسيك'], visual: { Icon: DiceFive, tone: 'muted' } },
  { keywords: ['عائل', 'عيله'], visual: { Icon: HouseLine, tone: 'green' } },
  { keywords: ['تعاون'], visual: { Icon: Handshake, tone: 'green' } },
]

const FALLBACK_TONES: CategoryTone[] = ['orange', 'blue', 'yellow', 'green', 'purple', 'muted']

export function categoryVisual(name: string, index = 0): CategoryVisual {
  const n = normalizeArabic(name)
  const rule = RULES.find((r) => r.keywords.some((k) => n.includes(k)))
  return rule?.visual ?? { Icon: Shapes, tone: FALLBACK_TONES[index % FALLBACK_TONES.length] }
}
