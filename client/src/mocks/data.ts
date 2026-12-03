// Mock data للتطبيق - بيانات افتراضية لكل الكيانات

import type {
  User, Category, GameListItem, GameDetail, CafeListItem, CafeDetail,
  Address, Package, Subscription, TopRatedGame, Media, Review
} from '../lib/types'

// ══════════════════════════ Users ══════════════════════════
export const mockUsers: User[] = [
  {
    id: 1,
    name: 'أحمد محمد',
    email: 'ahmad@example.com',
    phone: '+966501234567',
    role: 'CUSTOMER'
  },
  {
    id: 2,
    name: 'Admin User',
    email: 'admin@example.com',
    phone: '+966507654321',
    role: 'ADMIN'
  }
]

// ══════════════════════════ Categories ══════════════════════════
export const mockCategories: Category[] = [
  { id: 1, name: 'ألعاب استراتيجية', description: 'ألعاب تعتمد على التخطيط والتفكير' },
  { id: 2, name: 'ألعاب عائلية', description: 'ألعاب مناسبة لجميع أفراد العائلة' },
  { id: 3, name: 'ألعاب أطفال', description: 'ألعاب تعليمية وترفيهية للأطفال' },
  { id: 4, name: 'ألعاب الذكاء', description: 'ألعاب تحدي الذكاء والذاكرة' },
  { id: 5, name: 'ألعاب المغامرات', description: 'ألعاب مليئة بالإثارة والتشويق' },
  { id: 6, name: 'ألعاب الألغاز', description: 'ألعاب حل الألغاز والأحاجي' }
]

// ══════════════════════════ Mock Media ══════════════════════════
const createMedia = (id: number, isPrimary: boolean = false): Media => ({
  id,
  url: `/api/placeholder/${isPrimary ? 'primary' : 'secondary'}-${id}.jpg`,
  media_type: 'IMAGE',
  is_primary: isPrimary
})

// ══════════════════════════ Games ══════════════════════════
export const mockGames: GameDetail[] = [
  {
    id: 1,
    name: 'مونوبولي - النسخة العربية',
    description: 'لعبة استراتيجية كلاسيكية تعتمد على شراء وبيع العقارات والاستثمار الذكي. مناسبة للعائلة والأصدقاء.',
    category_id: 2,
    purchase_price: '150.00',
    rental_price_per_day: '15.00',
    available_quantity: 5,
    status: 'ACTIVE',
    min_age: 8,
    level_game: 'EASY',
    subscription_tier: 'B',
    min_players: 2,
    max_players: 6,
    play_duration_minutes: 90,
    created_at: new Date('2024-01-15').toISOString(),
    updated_at: new Date('2024-01-15').toISOString(),
    stock_quantity: 10,
    rented_quantity: 5,
    media: [createMedia(1, true), createMedia(2)]
  },
  {
    id: 2,
    name: 'الشطرنج الفاخر',
    description: 'مجموعة شطرنج فاخرة مع قطع خشبية مصنوعة يدوياً ولوحة قابلة للطي. لعبة كلاسيكية لتطوير التفكير الاستراتيجي.',
    category_id: 1,
    purchase_price: '200.00',
    rental_price_per_day: '10.00',
    available_quantity: 8,
    status: 'ACTIVE',
    min_age: 6,
    level_game: 'HARD',
    subscription_tier: 'A',
    min_players: 2,
    max_players: 2,
    play_duration_minutes: 60,
    created_at: new Date('2024-01-10').toISOString(),
    updated_at: new Date('2024-01-10').toISOString(),
    stock_quantity: 12,
    rented_quantity: 4,
    media: [createMedia(3, true)]
  },
  {
    id: 3,
    name: 'كاتان - بناة الجزيرة',
    description: 'لعبة بناء الحضارات الشهيرة عالمياً. اجمع الموارد، ابنِ المستوطنات، وتاجر مع اللاعبين الآخرين للفوز!',
    category_id: 1,
    purchase_price: '180.00',
    rental_price_per_day: '18.00',
    available_quantity: 3,
    status: 'ACTIVE',
    min_age: 10,
    level_game: 'MEDIUM',
    subscription_tier: 'A',
    min_players: 3,
    max_players: 4,
    play_duration_minutes: 90,
    created_at: new Date('2024-01-20').toISOString(),
    updated_at: new Date('2024-01-20').toISOString(),
    stock_quantity: 6,
    rented_quantity: 3,
    media: [createMedia(4, true), createMedia(5), createMedia(6)]
  },
  {
    id: 4,
    name: 'أونو - النسخة الحصرية',
    description: 'لعبة البطاقات الأشهر في العالم! سهلة وممتعة لجميع الأعمار. سرعة وذكاء وحظ!',
    category_id: 2,
    purchase_price: '45.00',
    rental_price_per_day: '8.00',
    available_quantity: 15,
    status: 'ACTIVE',
    min_age: 7,
    level_game: 'EASY',
    subscription_tier: 'C',
    min_players: 2,
    max_players: 10,
    play_duration_minutes: 30,
    created_at: new Date('2024-01-05').toISOString(),
    updated_at: new Date('2024-01-05').toISOString(),
    stock_quantity: 20,
    rented_quantity: 5,
    media: [createMedia(7, true)]
  },
  {
    id: 5,
    name: 'بانديمك - إنقاذ العالم',
    description: 'لعبة تعاونية مثيرة حيث يعمل اللاعبون معاً لإنقاذ العالم من أوبئة قاتلة. استراتيجية وتعاون!',
    category_id: 1,
    purchase_price: '220.00',
    rental_price_per_day: '20.00',
    available_quantity: 4,
    status: 'ACTIVE',
    min_age: 10,
    level_game: 'HARD',
    subscription_tier: 'A',
    min_players: 2,
    max_players: 4,
    play_duration_minutes: 60,
    created_at: new Date('2024-02-01').toISOString(),
    updated_at: new Date('2024-02-01').toISOString(),
    stock_quantity: 7,
    rented_quantity: 3,
    media: [createMedia(8, true), createMedia(9)]
  },
  {
    id: 6,
    name: 'تيكيت تو رايد - رحلة حول العالم',
    description: 'لعبة استراتيجية ممتعة حول بناء خطوط القطارات عبر القارات. بسيطة للتعلم، عميقة للإتقان!',
    category_id: 2,
    purchase_price: '190.00',
    rental_price_per_day: '17.00',
    available_quantity: 6,
    status: 'ACTIVE',
    min_age: 8,
    level_game: 'MEDIUM',
    subscription_tier: 'B',
    min_players: 2,
    max_players: 5,
    play_duration_minutes: 60,
    created_at: new Date('2024-01-25').toISOString(),
    updated_at: new Date('2024-01-25').toISOString(),
    stock_quantity: 10,
    rented_quantity: 4,
    media: [createMedia(10, true)]
  },
  {
    id: 7,
    name: 'كودنامز - لعبة التجسس',
    description: 'لعبة كلمات وذكاء اجتماعي مثيرة. فريقان يتنافسان لاكتشاف عملائهم السريين بأدلة ذكية!',
    category_id: 4,
    purchase_price: '95.00',
    rental_price_per_day: '12.00',
    available_quantity: 7,
    status: 'ACTIVE',
    min_age: 10,
    level_game: 'MEDIUM',
    subscription_tier: 'B',
    min_players: 4,
    max_players: 8,
    play_duration_minutes: 30,
    created_at: new Date('2024-02-05').toISOString(),
    updated_at: new Date('2024-02-05').toISOString(),
    stock_quantity: 12,
    rented_quantity: 5,
    media: [createMedia(11, true), createMedia(12)]
  },
  {
    id: 8,
    name: 'سبلندور - تاجر الأحجار الكريمة',
    description: 'لعبة استراتيجية أنيقة حول جمع الأحجار الكريمة وبناء إمبراطورية التجارة. بسيطة وممتعة!',
    category_id: 1,
    purchase_price: '140.00',
    rental_price_per_day: '14.00',
    available_quantity: 5,
    status: 'ACTIVE',
    min_age: 10,
    level_game: 'MEDIUM',
    subscription_tier: 'B',
    min_players: 2,
    max_players: 4,
    play_duration_minutes: 45,
    created_at: new Date('2024-01-18').toISOString(),
    updated_at: new Date('2024-01-18').toISOString(),
    stock_quantity: 8,
    rented_quantity: 3,
    media: [createMedia(13, true)]
  },
  {
    id: 9,
    name: 'أزول - فن الفسيفساء',
    description: 'لعبة تجميع الأنماط الجميلة المستوحاة من فن الفسيفساء البرتغالي. سهلة وجذابة بصرياً!',
    category_id: 2,
    purchase_price: '160.00',
    rental_price_per_day: '15.00',
    available_quantity: 4,
    status: 'ACTIVE',
    min_age: 8,
    level_game: 'EASY',
    subscription_tier: 'B',
    min_players: 2,
    max_players: 4,
    play_duration_minutes: 40,
    created_at: new Date('2024-02-10').toISOString(),
    updated_at: new Date('2024-02-10').toISOString(),
    stock_quantity: 7,
    rented_quantity: 3,
    media: [createMedia(14, true), createMedia(15)]
  },
  {
    id: 10,
    name: 'دومينيون - بناء المملكة',
    description: 'لعبة بناء المجموعات الرائدة. اجمع الورق لبناء مملكتك وهزيمة منافسيك!',
    category_id: 1,
    purchase_price: '175.00',
    rental_price_per_day: '16.00',
    available_quantity: 3,
    status: 'ACTIVE',
    min_age: 12,
    level_game: 'HARD',
    subscription_tier: 'A',
    min_players: 2,
    max_players: 4,
    play_duration_minutes: 45,
    created_at: new Date('2024-01-30').toISOString(),
    updated_at: new Date('2024-01-30').toISOString(),
    stock_quantity: 6,
    rented_quantity: 3,
    media: [createMedia(16, true)]
  },
  {
    id: 11,
    name: '7 عجائب - بناء الحضارات',
    description: 'لعبة كروت استراتيجية سريعة حول بناء حضارة عظيمة عبر ثلاث حقب. تحفة فنية!',
    category_id: 1,
    purchase_price: '165.00',
    rental_price_per_day: '16.00',
    available_quantity: 4,
    status: 'ACTIVE',
    min_age: 10,
    level_game: 'MEDIUM',
    subscription_tier: 'A',
    min_players: 2,
    max_players: 7,
    play_duration_minutes: 40,
    created_at: new Date('2024-02-15').toISOString(),
    updated_at: new Date('2024-02-15').toISOString(),
    stock_quantity: 8,
    rented_quantity: 4,
    media: [createMedia(17, true), createMedia(18)]
  },
  {
    id: 12,
    name: 'كاركاسون - بناء المدينة',
    description: 'لعبة وضع البلاط الكلاسيكية. ابنِ المدن والطرق والحقول للحصول على أكبر نقاط!',
    category_id: 2,
    purchase_price: '130.00',
    rental_price_per_day: '13.00',
    available_quantity: 6,
    status: 'ACTIVE',
    min_age: 7,
    level_game: 'EASY',
    subscription_tier: 'C',
    min_players: 2,
    max_players: 5,
    play_duration_minutes: 45,
    created_at: new Date('2024-01-12').toISOString(),
    updated_at: new Date('2024-01-12').toISOString(),
    stock_quantity: 10,
    rented_quantity: 4,
    media: [createMedia(19, true)]
  },
  {
    id: 13,
    name: 'كينغ أوف طوكيو',
    description: 'لعبة قتال وحوش ممتعة ومليئة بالإثارة! كن آخر وحش واقف للفوز!',
    category_id: 5,
    purchase_price: '145.00',
    rental_price_per_day: '14.00',
    available_quantity: 5,
    status: 'ACTIVE',
    min_age: 8,
    level_game: 'EASY',
    subscription_tier: 'C',
    min_players: 2,
    max_players: 6,
    play_duration_minutes: 30,
    created_at: new Date('2024-02-20').toISOString(),
    updated_at: new Date('2024-02-20').toISOString(),
    stock_quantity: 9,
    rented_quantity: 4,
    media: [createMedia(20, true), createMedia(21)]
  },
  {
    id: 14,
    name: 'ديكستر - لعبة البطاقات السريعة',
    description: 'لعبة بطاقات سريعة ومرحة! انتبه للألوان والأشكال. ممتعة للأطفال والعائلة!',
    category_id: 3,
    purchase_price: '55.00',
    rental_price_per_day: '7.00',
    available_quantity: 10,
    status: 'ACTIVE',
    min_age: 6,
    level_game: 'EASY',
    subscription_tier: 'C',
    min_players: 2,
    max_players: 8,
    play_duration_minutes: 15,
    created_at: new Date('2024-01-08').toISOString(),
    updated_at: new Date('2024-01-08').toISOString(),
    stock_quantity: 15,
    rented_quantity: 5,
    media: [createMedia(22, true)]
  },
  {
    id: 15,
    name: 'سكرابل العربي',
    description: 'لعبة الكلمات الكلاسيكية بالعربية! طور مفرداتك وتحدى أصدقاءك!',
    category_id: 4,
    purchase_price: '110.00',
    rental_price_per_day: '11.00',
    available_quantity: 7,
    status: 'ACTIVE',
    min_age: 10,
    level_game: 'MEDIUM',
    subscription_tier: 'B',
    min_players: 2,
    max_players: 4,
    play_duration_minutes: 60,
    created_at: new Date('2024-01-22').toISOString(),
    updated_at: new Date('2024-01-22').toISOString(),
    stock_quantity: 12,
    rented_quantity: 5,
    media: [createMedia(23, true)]
  }
]

export const mockGamesList: GameListItem[] = mockGames.map(g => ({
  id: g.id,
  name: g.name,
  description: g.description,
  category_id: g.category_id,
  purchase_price: g.purchase_price,
  rental_price_per_day: g.rental_price_per_day,
  available_quantity: g.available_quantity,
  status: g.status,
  min_age: g.min_age,
  level_game: g.level_game,
  subscription_tier: g.subscription_tier,
  min_players: g.min_players,
  max_players: g.max_players,
  play_duration_minutes: g.play_duration_minutes,
  primary_image_url: g.media.find(m => m.is_primary)?.url || null
}))

export const mockTopRatedGames: TopRatedGame[] = [
  { ...mockGamesList[2], rating_avg: '4.8', rating_count: 45 },  // Catan
  { ...mockGamesList[4], rating_avg: '4.7', rating_count: 38 },  // Pandemic
  { ...mockGamesList[5], rating_avg: '4.6', rating_count: 52 },  // Ticket to Ride
  { ...mockGamesList[10], rating_avg: '4.5', rating_count: 31 }, // 7 Wonders
  { ...mockGamesList[7], rating_avg: '4.4', rating_count: 28 }   // Splendor
]

// ══════════════════════════ Cafes ══════════════════════════
export const mockCafes: CafeDetail[] = [
  {
    id: 1,
    name: 'مقهى ألعاب المدينة',
    description: 'مقهى ألعاب حديث يوفر تجربة ألعاب مميزة مع مكتبة ضخمة من أفضل الألعاب العالمية والعربية.',
    opens_at: '14:00',
    closes_at: '01:00',
    address: 'الرياض - حي الملقا - شارع العليا',
    phone: '+966112345678',
    status: 'ACTIVE',
    media: [createMedia(30, true), createMedia(31)],
    games: [mockGamesList[0], mockGamesList[2], mockGamesList[5], mockGamesList[8]]
  },
  {
    id: 2,
    name: 'بيت الألعاب',
    description: 'مساحة مريحة وعائلية للعب الألعاب اللوحية مع تقديم مشروبات وحلويات لذيذة.',
    opens_at: '15:00',
    closes_at: '23:00',
    address: 'جدة - حي الروضة - شارع التحلية',
    phone: '+966122345678',
    status: 'ACTIVE',
    media: [createMedia(32, true)],
    games: [mockGamesList[1], mockGamesList[3], mockGamesList[6], mockGamesList[9]]
  },
  {
    id: 3,
    name: 'كافيه اللاعبين',
    description: 'مقهى متخصص بألعاب الاستراتيجية والمنافسات الودية مع بطولات أسبوعية.',
    opens_at: '16:00',
    closes_at: '02:00',
    address: 'الدمام - حي الفيصلية - شارع الظهران',
    phone: '+966133345678',
    status: 'ACTIVE',
    media: [createMedia(33, true), createMedia(34)],
    games: [mockGamesList[2], mockGamesList[4], mockGamesList[7], mockGamesList[10]]
  }
]

export const mockCafesList: CafeListItem[] = mockCafes.map(c => ({
  id: c.id,
  name: c.name,
  description: c.description,
  opens_at: c.opens_at,
  closes_at: c.closes_at,
  address: c.address,
  phone: c.phone,
  status: c.status,
  primary_image_url: c.media.find(m => m.is_primary)?.url || null
}))

// ══════════════════════════ Addresses ══════════════════════════
export const mockAddresses: Address[] = [
  {
    id: 1,
    address: 'شارع الملك فهد - حي الملقا',
    city: 'الرياض',
    location: { latitude: 24.7136, longitude: 46.6753 },
    notes: 'بجانب مركز التسوق'
  },
  {
    id: 2,
    address: 'شارع التحلية - حي الروضة',
    city: 'جدة',
    location: { latitude: 21.5433, longitude: 39.1728 },
    notes: null
  }
]

// ══════════════════════════ Packages ══════════════════════════
export const mockPackages: Package[] = [
  {
    id: 1,
    name: 'باقة المبتدئين',
    kind: 'B2C',
    games_per_week: 3,
    max_c_games: 2,
    monthly_price: '120.00'
  },
  {
    id: 2,
    name: 'باقة العائلة',
    kind: 'B2C',
    games_per_week: 5,
    max_c_games: 3,
    monthly_price: '180.00'
  },
  {
    id: 3,
    name: 'باقة المحترفين',
    kind: 'B2C',
    games_per_week: 7,
    max_c_games: 4,
    monthly_price: '240.00'
  },
  {
    id: 4,
    name: 'باقة المقاهي - أساسية',
    kind: 'B2B',
    games_per_week: 10,
    max_c_games: 5,
    monthly_price: '450.00'
  },
  {
    id: 5,
    name: 'باقة المقاهي - متقدمة',
    kind: 'B2B',
    games_per_week: 15,
    max_c_games: 7,
    monthly_price: '650.00'
  }
]

// ══════════════════════════ Reviews ══════════════════════════
export const mockReviews: Record<number, Review[]> = {
  1: [
    {
      id: 1,
      game_id: 1,
      user_name: 'أحمد محمد',
      rating: 5,
      comment: 'لعبة رائعة! استمتعنا بها مع العائلة كثيراً',
      created_at: new Date('2024-02-15').toISOString()
    },
    {
      id: 2,
      game_id: 1,
      user_name: 'سارة أحمد',
      rating: 4,
      comment: 'جيدة لكن تحتاج وقت طويل',
      created_at: new Date('2024-02-10').toISOString()
    }
  ],
  3: [
    {
      id: 3,
      game_id: 3,
      user_name: 'خالد علي',
      rating: 5,
      comment: 'أفضل لعبة استراتيجية جربتها!',
      created_at: new Date('2024-02-20').toISOString()
    }
  ]
}

// ══════════════════════════ Local Storage Keys ══════════════════════════
export const STORAGE_KEYS = {
  CURRENT_USER: 'kart_w_nard_user',
  CART: 'kart_w_nard_cart',
  FAVORITES: 'kart_w_nard_favorites',
  ORDERS: 'kart_w_nard_orders',
  SUBSCRIPTIONS: 'kart_w_nard_subscriptions',
  AUTH_TOKEN: 'kart_w_nard_auth'
}
