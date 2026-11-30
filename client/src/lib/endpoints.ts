// كل نقاط الـ API بمكان واحد. المسارات مطابقة لكنترولرات الباك إند تحت /api/v1.
import { http, qs } from './api'
import type {
  Address, AddressInput, CafeDetail, CafeListItem, Category, CreateOrderInput, GameDetail,
  GameInput, GameListItem, Order, OrderItemStatus, OrderQuery, OrderStatus, OrderSummary, Page,
  RegisterInput, TopRatedGame, User,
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
  me: (signal?: AbortSignal) => http.get<{ user: User }>('/auth/me', signal).then((d) => d.user),
  login: (email: string, password: string) =>
    http.post<{ user: User }>('/auth/login', { email, password }).then((d) => d.user),
  /** user = null يعني لازم تأكيد الإيميل بكود OTP */
  register: (input: RegisterInput) =>
    http.post<{ user: Pick<User, 'id' | 'name' | 'role'> | null } | null>('/auth/register', input)
      .then((d) => d?.user ?? null),
  verifyOtp: (email: string, otp: string) => http.post<null>('/auth/verify-otp', { email, otp }),
  resendOtp: (email: string) => http.post<null>('/auth/resend-otp', { email }),
  logout: () => http.post<null>('/auth/logout'),
}

export const gamesApi = {
  /**
   * كل الألعاب: الـ API بيرجّع 10 ألعاب بالصفحة (الأحدث أولاً)، فمنلحق next_cursor لآخر صفحة.
   * الكتالوج كله منحتاجه للفلترة بالمتصفح، لترشيحات "محتار؟" وللرئيسية.
   */
  list: () =>
    cached('games', async () => {
      const all: GameListItem[] = []
      let cursor: string | null = null
      for (let page = 0; page < MAX_PAGES; page++) {
        const d: CursorPage<GameListItem> = await http.get<CursorPage<GameListItem>>(
          `/games${qs({ cursor: cursor ?? undefined })}`,
        )
        all.push(...(d?.items ?? []))
        cursor = d?.has_more ? d.next_cursor : null
        if (!cursor) break
      }
      return all
    }),
  topRated: () =>
    cached('top-rated', () => http.get<Items<TopRatedGame>>('/games/top-rated').then((d) => d?.items ?? [])),
  get: (id: number | string, signal?: AbortSignal) => http.get<GameDetail>(`/games/${id}`, signal),

  // ── إدارة (مدير) ── ⚠️ بالسيرفر الحالي هدول لسا stubs (بيرجّعوا نص وما بيحفظوا)،
  // فصفحة التعديل بتتأكد بعد كل عملية إذا التغيير انحفظ فعلاً.
  create: (input: GameInput) => http.post<unknown>('/games', input),
  update: (id: number, input: Partial<GameInput>) => http.patch<unknown>(`/games/${id}`, input),
  remove: (id: number) => http.delete<unknown>(`/games/${id}`),
}

export const categoriesApi = {
  list: () =>
    cached('categories', () => http.get<Items<Category>>('/categories').then((d) => d?.items ?? [])),
  create: (input: { name: string; description?: string | null }) => http.post<Category>('/categories', input),
  update: (id: number, input: { name?: string; description?: string | null }) =>
    http.patch<Category>(`/categories/${id}`, input),
  remove: (id: number) => http.delete<null>(`/categories/${id}`),
}

export const cafesApi = {
  list: (signal?: AbortSignal) =>
    http.get<Items<CafeListItem>>('/cafes', signal).then((d) => d?.items ?? []),
  get: (id: number | string, signal?: AbortSignal) => http.get<CafeDetail>(`/cafes/${id}`, signal),
}

export const addressesApi = {
  list: (signal?: AbortSignal) =>
    http.get<{ addresses: Address[] } | null>('/addresses', signal).then((d) => d?.addresses ?? []),
  create: (input: AddressInput) => http.post<Address>('/addresses', input),
  update: (id: number, input: Partial<AddressInput>) => http.patch<Address>(`/addresses/${id}`, input),
  remove: (id: number) => http.delete<null>(`/addresses/${id}`),
}

const emptyPage = <T,>(q: OrderQuery): Page<T> => ({ items: [], total: 0, page: q.page ?? 1, limit: q.limit ?? 10 })

export const ordersApi = {
  create: (input: CreateOrderInput) => http.post<Order>('/orders', input),
  list: (query: OrderQuery, signal?: AbortSignal) =>
    http.get<Page<OrderSummary> | null>(`/orders${qs(query)}`, signal).then((d) => d ?? emptyPage<OrderSummary>(query)),
  get: (id: number | string, signal?: AbortSignal) => http.get<Order>(`/orders/${id}`, signal),
}

export const adminOrdersApi = {
  list: (query: OrderQuery, signal?: AbortSignal) =>
    http.get<Page<OrderSummary> | null>(`/admin/orders${qs(query)}`, signal)
      .then((d) => d ?? emptyPage<OrderSummary>(query)),
  get: (id: number | string, signal?: AbortSignal) => http.get<Order>(`/admin/orders/${id}`, signal),
  updateItemStatus: (orderId: number, itemId: number, status: OrderItemStatus) =>
    http.patch<{ id: number; status: OrderItemStatus; order_status: OrderStatus }>(
      `/admin/orders/${orderId}/items/${itemId}/status`,
      { status },
    ),
}
