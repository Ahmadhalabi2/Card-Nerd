export type Game = {
  id: number
  title: string
  category: string
  players: number
  minutes: number
  age: number
  difficulty: string
  buy: number
  rent: number
  rating: string
  tag: string
}

export const games: Game[] = [
  { id: 1, title: 'أونو (شرارة الألوان)', category: 'حفلات ولمّات', players: 8, minutes: 60, age: 7, difficulty: 'سهل', buy: 2800, rent: 150, rating: '4.9', tag: 'الأكثر طلباً' },
  { id: 2, title: 'مين أنا؟', category: 'حفلات ولمّات', players: 8, minutes: 20, age: 10, difficulty: 'سهل', buy: 2200, rent: 120, rating: '4.8', tag: 'مناسبة للمجموعات' },
  { id: 3, title: 'تحدّي الذاكرة', category: 'أطفال', players: 6, minutes: 15, age: 6, difficulty: 'سهل', buy: 1800, rent: 100, rating: '4.7', tag: 'خفيفة وسريعة' },
  { id: 4, title: 'تحدّي الأصدقاء', category: 'حفلات ولمّات', players: 10, minutes: 40, age: 8, difficulty: 'متوسط', buy: 2500, rent: 140, rating: '4.9', tag: 'الأكثر لعباً' },
  { id: 5, title: 'الشفرة السرية', category: 'استراتيجية', players: 8, minutes: 30, age: 10, difficulty: 'متوسط', buy: 3200, rent: 170, rating: '4.8', tag: 'تحدّي جماعي' },
  { id: 6, title: 'مملكة الألغاز', category: 'ألغاز', players: 4, minutes: 45, age: 12, difficulty: 'صعب', buy: 3500, rent: 180, rating: '4.9', tag: 'فكّر بذكاء' },
  { id: 7, title: 'سباق الكلمات', category: 'ألغاز', players: 6, minutes: 25, age: 8, difficulty: 'متوسط', buy: 2100, rent: 110, rating: '4.6', tag: 'لعب سريع' },
  { id: 8, title: 'مغامرة الصغار', category: 'أطفال', players: 4, minutes: 20, age: 5, difficulty: 'سهل', buy: 1900, rent: 100, rating: '4.7', tag: 'للأصدقاء' },
  { id: 9, title: 'قادة المعركة', category: 'استراتيجية', players: 4, minutes: 60, age: 12, difficulty: 'صعب', buy: 3900, rent: 200, rating: '4.8', tag: 'خطّط واربح' },
  { id: 10, title: 'ليلة الحفلة', category: 'حفلات ولمّات', players: 10, minutes: 30, age: 10, difficulty: 'سهل', buy: 2600, rent: 140, rating: '4.9', tag: 'ضحك وتحدّي' },
]