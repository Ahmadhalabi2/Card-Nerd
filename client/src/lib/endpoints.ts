// ══════════════════════════════════════════════════════════════════════
// Mock API - Frontend يشتغل standalone بدون backend
// ══════════════════════════════════════════════════════════════════════
import {
  mockAuthApi,
  mockGamesApi,
  mockCategoriesApi,
  mockCafesApi,
  mockAdminCafesApi,
  mockAddressesApi,
  mockOrdersApi,
  mockAdminOrdersApi,
  mockFavoritesApi,
  mockReviewsApi,
  mockAdminReviewsApi,
  mockPackagesApi,
  mockSubscriptionsApi,
  mockCafeApplicationsApi
} from '../mocks'

import type {
  Address, AddressInput, AdminGameResponse, CafeAdminResponse, CafeApplication,
  CafeApplicationInput, CafeDetail, CafeInput, CafeListItem,
  CancelSubscriptionResult, Category, CreateOrderInput, CreateReviewInput,
  FavoriteGame, FinalizeResult, FinalizeSelectionsInput, GameDetail, GameInput, GameListItem, Media,
  Order, OrderItemStatus, OrderQuery, OrderStatus,
  OrderSummary, Package, Page, RegisterInput, Review, ReviewsPage,
  Subscription, SubscriptionCatalog, SubscriptionCreated, SubscriptionSelections,
  TopRatedGame, User,
} from './types'

type Items<T> = { items: T[] } | null
/** صفحة بـ cursor (GET /games): next_cursor = null بآخر صفحة */
type CursorPage<T> = { items: T[]; next_cursor: string | null; has_more: boolean } | null

/** حد أمان: ما منلحق أكتر من هيك صفحات حتى لو السيرفر رجّع cursor غلط */
const MAX_PAGES = 50

// كاش بسيط بالذاكرة للبيانات العامة اللي بتنطلب من أكتر من صفحة.
const cache = new Map<string, { at: number; promise: Promise<unknown> }>()
const TTL = 60_000

function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < TTL) return hit.promise as Promise<T>
  const promise = load().catch((err) => {
    cache.delete(key)
    throw err
  })
  cache.set(key, { at: Date.now(), promise })
  return promise
}

export const invalidate = (key: 'games' | 'categories' | 'top-rated') => cache.delete(key)

export const authApi = {
  me: (signal?: AbortSignal) => mockAuthApi.me(),
  login: (email: string, password: string) => mockAuthApi.login(email, password),
  /** user = null يعني لازم تأكيد الإيميل بكود OTP */
  register: (input: RegisterInput) => mockAuthApi.register(input),
  verifyOtp: (email: string, otp: string) => mockAuthApi.verifyOtp(email, otp),
  resendOtp: (email: string) => mockAuthApi.resendOtp(email),
  logout: () => mockAuthApi.logout(),
}

export const gamesApi = {
  /**
   * كل الألعاب: mock data ترجع كل الألعاب مباشرة
   */
  list: () => cached('games', () => mockGamesApi.list()),
  topRated: () => cached('top-rated', () => mockGamesApi.topRated()),
  get: (id: number | string, signal?: AbortSignal) => mockGamesApi.get(id),

  // ── إدارة (مدير): /admin/games ──
  /** جلب بيانات لعبة كاملة بصلاحيات أدمن */
  adminGet: (id: number | string, signal?: AbortSignal) => mockGamesApi.adminGet(id),
  /**
   * إنشاء لعبة مع صورها
   */
  create: (input: GameInput, files: File[], primaryIndex: number) =>
    mockGamesApi.create(input, files, primaryIndex),
  update: (id: number, input: Partial<GameInput>) =>
    mockGamesApi.update(id, input),
  /** حذف ناعم */
  remove: (id: number) => mockGamesApi.remove(id),
  /** استرجاع لعبة محذوفة */
  restore: (id: number) => mockGamesApi.restore(id),
  /** رفع صور إضافية */
  addMedia: (id: number, files: File[], primaryIndex?: number) =>
    mockGamesApi.addMedia(id, files, primaryIndex),
  removeMedia: (id: number, mediaId: number) =>
    mockGamesApi.removeMedia(id, mediaId),
}

export const categoriesApi = {
  list: () => cached('categories', () => mockCategoriesApi.list()),
  create: (input: { name: string; description?: string | null }) => mockCategoriesApi.create(input),
  update: (id: number, input: { name?: string; description?: string | null }) =>
    mockCategoriesApi.update(id, input),
  remove: (id: number) => mockCategoriesApi.remove(id),
}

export const cafesApi = {
  list: (signal?: AbortSignal) => mockCafesApi.list(),
  get: (id: number | string, signal?: AbortSignal) => mockCafesApi.get(id),
}

export const adminCafesApi = {
  list: (signal?: AbortSignal) => mockAdminCafesApi.list(),
  get: (id: number | string, signal?: AbortSignal) => mockAdminCafesApi.get(id),
  /** إنشاء مقهى مع صور اختيارية */
  create: (input: Omit<CafeInput, 'status'> & { status?: CafeInput['status'] }, files: File[], primaryIndex?: number) =>
    mockAdminCafesApi.create(input, files, primaryIndex),
  update: (id: number, input: Partial<CafeInput>) =>
    mockAdminCafesApi.update(id, input),
  remove: (id: number) => mockAdminCafesApi.remove(id),
  addMedia: (id: number, files: File[], primaryIndex?: number) =>
    mockAdminCafesApi.addMedia(id, files, primaryIndex),
  removeMedia: (id: number, mediaId: number) =>
    mockAdminCafesApi.removeMedia(id, mediaId),
  setGames: (id: number, gameIds: number[]) =>
    mockAdminCafesApi.setGames(id, gameIds),
}

export const addressesApi = {
  list: (signal?: AbortSignal) => mockAddressesApi.list(),
  create: (input: AddressInput) => mockAddressesApi.create(input),
  update: (id: number, input: Partial<AddressInput>) => mockAddressesApi.update(id, input),
  remove: (id: number) => mockAddressesApi.remove(id),
}

const emptyPage = <T,>(q: OrderQuery): Page<T> => ({ items: [], total: 0, page: q.page ?? 1, limit: q.limit ?? 10 })

export const ordersApi = {
  create: (input: CreateOrderInput) => mockOrdersApi.create(input),
  list: (query: OrderQuery, signal?: AbortSignal) => mockOrdersApi.list(query),
  get: (id: number | string, signal?: AbortSignal) => mockOrdersApi.get(id),
}

export const adminOrdersApi = {
  list: (query: OrderQuery, signal?: AbortSignal) => mockAdminOrdersApi.list(query),
  get: (id: number | string, signal?: AbortSignal) => mockAdminOrdersApi.get(id),
  updateItemStatus: (orderId: number, itemId: number, status: OrderItemStatus) =>
    mockAdminOrdersApi.updateItemStatus(orderId, itemId, status),
}

/** ── المفضلة: محفوظة بالـ localStorage ── */
export const favoritesApi = {
  /** كل معرّفات الألعاب المفضلة */
  list: async (): Promise<number[]> => mockFavoritesApi.list(),
  /** إضافة مفضلة */
  add: (gameId: number) => mockFavoritesApi.add(gameId),
  /** إزالة مفضلة */
  remove: (gameId: number) => mockFavoritesApi.remove(gameId),
}

/** حذف أي مراجعة (أدمن) */
export const adminReviewsApi = {
  remove: (reviewId: number) => mockAdminReviewsApi.remove(reviewId),
}

export const reviewsApi = {
  /** جلب تعليقات لعبة */
  list: (gameId: number | string, signal?: AbortSignal) => mockReviewsApi.list(gameId),
  /** إضافة تعليق */
  create: (gameId: number | string, input: CreateReviewInput) =>
    mockReviewsApi.create(gameId, input),
  /** تعديل تعليق */
  update: (reviewId: number, input: CreateReviewInput) =>
    mockReviewsApi.update(reviewId, input),
  /** حذف تعليق */
  remove: (reviewId: number) => mockReviewsApi.remove(reviewId),
}

/* ═══════════════════════ الباقات (عام) ═══════════════════════ */
export const packagesApi = {
  /** الباقات الفعّالة — فلترة اختيارية حسب النوع */
  list: (kind?: 'B2C' | 'B2B', signal?: AbortSignal) => mockPackagesApi.list(kind),
}

/* ═══════════════════════ الاشتراكات ═══════════════════════ */
export const subscriptionsApi = {
  /** اشتراكاتي */
  me: (signal?: AbortSignal) => mockSubscriptionsApi.me(),
  /** إنشاء طلب اشتراك B2C */
  create: (packageId: number) => mockSubscriptionsApi.create(packageId),
  /** إنشاء طلب اشتراك B2B */
  createForCafe: (packageId: number) => mockSubscriptionsApi.createForCafe(packageId),
  /** إلغاء اشتراكي */
  cancel: (id: number) => mockSubscriptionsApi.cancel(id),
  /** كتالوج الألعاب */
  catalog: (signal?: AbortSignal) => mockSubscriptionsApi.catalog(),
  /** اختياراتي المحفوظة */
  selections: (id: number, signal?: AbortSignal) => mockSubscriptionsApi.selections(id),
  /** تثبيت اختيارات الأسابيع الأربعة */
  finalize: (id: number, input: FinalizeSelectionsInput) =>
    mockSubscriptionsApi.finalize(id, input),
  /** تعديل اختيار أسبوع واحد */
  updateWeek: (id: number, week: number, games: { game_id: number; quantity: number }[]) =>
    mockSubscriptionsApi.updateWeek(id, week, games),
}

/* ═══════════════════════ طلبات انضمام المقاهي ═══════════════════════ */
export const cafeApplicationsApi = {
  /** تقديم طلب انضمام مقهى */
  submit: (input: CafeApplicationInput, image?: File) =>
    mockCafeApplicationsApi.submit(input, image),
  /** طلباتي */
  listMine: (signal?: AbortSignal) => mockCafeApplicationsApi.listMine(),
}
