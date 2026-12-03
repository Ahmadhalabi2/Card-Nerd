// Mock API Service - يحل محل الـ API calls الحقيقية
// كل الـ functions ترجع Promises عشان تحاكي السلوك الحقيقي

import type {
  User, Category, GameListItem, GameDetail, CafeListItem, CafeDetail,
  Address, AddressInput, Package, Subscription, TopRatedGame, Order,
  OrderSummary, OrderQuery, Page, CreateOrderInput, Review, ReviewsPage,
  CreateReviewInput, RegisterInput, AdminGameResponse, GameInput,
  CafeInput, CafeAdminResponse, SubscriptionCatalog, SubscriptionSelections,
  FinalizeSelectionsInput, FinalizeResult, CancelSubscriptionResult,
  SubscriptionCreated, CafeApplication, CafeApplicationInput, OrderItemStatus, OrderStatus
} from '../lib/types'

import {
  mockUsers, mockCategories, mockGamesList, mockGames, mockTopRatedGames,
  mockCafes, mockCafesList, mockAddresses, mockPackages, mockReviews,
  STORAGE_KEYS
} from './data'

// ══════════════════════════ Helper Functions ══════════════════════════

const delay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms))

function getFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultValue
  } catch {
    return defaultValue
  }
}

function setInStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    console.error('Failed to save to localStorage:', e)
  }
}

// ══════════════════════════ Auth API ══════════════════════════

export const mockAuthApi = {
  me: async (): Promise<User | null> => {
    await delay()
    const user = getFromStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null)
    return user
  },

  login: async (email: string, password: string): Promise<User> => {
    await delay(500)
    // بحث عن المستخدم
    const user = mockUsers.find(u => u.email === email)
    if (!user || password !== 'password') {
      throw new Error('الإيميل أو كلمة السر غلط.')
    }
    setInStorage(STORAGE_KEYS.CURRENT_USER, user)
    setInStorage(STORAGE_KEYS.AUTH_TOKEN, 'mock-token-' + user.id)
    return user
  },

  register: async (input: RegisterInput): Promise<Pick<User, 'id' | 'name' | 'role'> | null> => {
    await delay(500)
    // تحقق إذا الإيميل مسجل
    if (mockUsers.some(u => u.email === input.email)) {
      throw new Error('هالإيميل مسجّل من قبل.')
    }
    // في الواقع، يرجع null ويطلب OTP - هنا مباشرة نسجل
    const newUser: User = {
      id: mockUsers.length + 1,
      name: input.name,
      email: input.email,
      phone: input.phone,
      role: 'CUSTOMER'
    }
    mockUsers.push(newUser)
    return { id: newUser.id, name: newUser.name, role: newUser.role }
  },

  verifyOtp: async (email: string, otp: string): Promise<null> => {
    await delay()
    if (otp !== '123456') throw new Error('كود التأكيد غلط أو انتهت صلاحيته.')
    return null
  },

  resendOtp: async (email: string): Promise<null> => {
    await delay()
    return null
  },

  logout: async (): Promise<null> => {
    await delay()
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER)
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN)
    return null
  }
}

// ══════════════════════════ Games API ══════════════════════════

export const mockGamesApi = {
  list: async (): Promise<GameListItem[]> => {
    await delay()
    return [...mockGamesList]
  },

  topRated: async (): Promise<TopRatedGame[]> => {
    await delay()
    return [...mockTopRatedGames]
  },

  get: async (id: number | string): Promise<GameDetail> => {
    await delay()
    const game = mockGames.find(g => g.id === Number(id))
    if (!game) throw new Error('اللعبة غير موجودة.')
    return { ...game }
  },

  adminGet: async (id: number | string): Promise<AdminGameResponse> => {
    await delay()
    const game = mockGames.find(g => g.id === Number(id))
    if (!game) throw new Error('اللعبة غير موجودة.')
    return {
      id: game.id,
      name: game.name,
      description: game.description,
      category_id: game.category_id,
      purchase_price: game.purchase_price,
      rental_price_per_day: game.rental_price_per_day,
      stock_quantity: game.stock_quantity!,
      rented_quantity: game.rented_quantity!,
      available_quantity: game.available_quantity,
      status: game.status,
      min_age: game.min_age,
      level_game: game.level_game,
      min_players: game.min_players,
      max_players: game.max_players,
      play_duration_minutes: game.play_duration_minutes,
      subscription_tier: game.subscription_tier!,
      updated_at: game.updated_at,
      media: [...game.media]
    }
  },

  create: async (input: GameInput, files: File[], primaryIndex: number): Promise<AdminGameResponse> => {
    await delay(800)
    // إنشاء لعبة جديدة
    const newGame: GameDetail = {
      id: mockGames.length + 1,
      ...input,
      available_quantity: input.stock_quantity,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      stock_quantity: input.stock_quantity,
      rented_quantity: 0,
      media: files.map((f, i) => ({
        id: Date.now() + i,
        url: URL.createObjectURL(f),
        media_type: 'IMAGE',
        is_primary: i === primaryIndex
      }))
    }
    mockGames.push(newGame)
    return mockGamesApi.adminGet(newGame.id) as Promise<AdminGameResponse>
  },

  update: async (id: number, input: Partial<GameInput>): Promise<AdminGameResponse> => {
    await delay()
    const game = mockGames.find(g => g.id === id)
    if (!game) throw new Error('اللعبة غير موجودة.')
    Object.assign(game, input, { updated_at: new Date().toISOString() })
    return mockGamesApi.adminGet(id) as Promise<AdminGameResponse>
  },

  remove: async (id: number): Promise<{ id: number; deleted: true }> => {
    await delay()
    const game = mockGames.find(g => g.id === id)
    if (!game) throw new Error('اللعبة غير موجودة.')
    game.status = 'INACTIVE'
    return { id, deleted: true }
  },

  restore: async (id: number): Promise<AdminGameResponse> => {
    await delay()
    const game = mockGames.find(g => g.id === id)
    if (!game) throw new Error('اللعبة غير موجودة.')
    game.status = 'INACTIVE'
    return mockGamesApi.adminGet(id) as Promise<AdminGameResponse>
  },

  addMedia: async (id: number, files: File[], primaryIndex?: number) => {
    await delay(500)
    const game = mockGames.find(g => g.id === id)
    if (!game) throw new Error('اللعبة غير موجودة.')
    
    const newMedia = files.map((f, i) => ({
      id: Date.now() + i,
      url: URL.createObjectURL(f),
      media_type: 'IMAGE' as const,
      is_primary: false
    }))
    
    if (primaryIndex !== undefined && newMedia[primaryIndex]) {
      game.media.forEach(m => m.is_primary = false)
      newMedia[primaryIndex].is_primary = true
    }
    
    game.media.push(...newMedia)
    return { saved: newMedia, failed: [] }
  },

  removeMedia: async (id: number, mediaId: number) => {
    await delay()
    const game = mockGames.find(g => g.id === id)
    if (!game) throw new Error('اللعبة غير موجودة.')
    game.media = game.media.filter(m => m.id !== mediaId)
    return { id: mediaId, deleted: true }
  }
}

// ══════════════════════════ Categories API ══════════════════════════

export const mockCategoriesApi = {
  list: async (): Promise<Category[]> => {
    await delay()
    return [...mockCategories]
  },

  create: async (input: { name: string; description?: string | null }): Promise<Category> => {
    await delay()
    const newCat: Category = {
      id: mockCategories.length + 1,
      name: input.name,
      description: input.description || null
    }
    mockCategories.push(newCat)
    return newCat
  },

  update: async (id: number, input: { name?: string; description?: string | null }): Promise<Category> => {
    await delay()
    const cat = mockCategories.find(c => c.id === id)
    if (!cat) throw new Error('الفئة غير موجودة.')
    Object.assign(cat, input)
    return cat
  },

  remove: async (id: number): Promise<null> => {
    await delay()
    const idx = mockCategories.findIndex(c => c.id === id)
    if (idx === -1) throw new Error('الفئة غير موجودة.')
    mockCategories.splice(idx, 1)
    return null
  }
}

// ══════════════════════════ Cafes API ══════════════════════════

export const mockCafesApi = {
  list: async (): Promise<CafeListItem[]> => {
    await delay()
    return [...mockCafesList]
  },

  get: async (id: number | string): Promise<CafeDetail> => {
    await delay()
    const cafe = mockCafes.find(c => c.id === Number(id))
    if (!cafe) throw new Error('المقهى غير موجود.')
    return { ...cafe }
  }
}

export const mockAdminCafesApi = {
  list: async (): Promise<CafeListItem[]> => {
    await delay()
    return [...mockCafesList]
  },

  get: async (id: number | string): Promise<CafeAdminResponse> => {
    await delay()
    const cafe = mockCafes.find(c => c.id === Number(id))
    if (!cafe) throw new Error('المقهى غير موجود.')
    return {
      id: cafe.id,
      name: cafe.name,
      description: cafe.description,
      opens_at: cafe.opens_at,
      closes_at: cafe.closes_at,
      address: cafe.address,
      phone: cafe.phone,
      status: cafe.status,
      media: [...cafe.media]
    }
  },

  create: async (input: Omit<CafeInput, 'status'> & { status?: CafeInput['status'] }, files: File[], primaryIndex?: number): Promise<CafeAdminResponse> => {
    await delay(800)
    const newCafe: CafeDetail = {
      id: mockCafes.length + 1,
      name: input.name,
      description: input.description,
      opens_at: input.opens_at,
      closes_at: input.closes_at,
      address: input.address,
      phone: input.phone,
      status: input.status || 'ACTIVE',
      media: files.map((f, i) => ({
        id: Date.now() + i,
        url: URL.createObjectURL(f),
        media_type: 'IMAGE',
        is_primary: i === (primaryIndex || 0)
      })),
      games: []
    }
    mockCafes.push(newCafe)
    return mockAdminCafesApi.get(newCafe.id) as Promise<CafeAdminResponse>
  },

  update: async (id: number, input: Partial<CafeInput>): Promise<CafeAdminResponse> => {
    await delay()
    const cafe = mockCafes.find(c => c.id === id)
    if (!cafe) throw new Error('المقهى غير موجود.')
    Object.assign(cafe, input)
    return mockAdminCafesApi.get(id) as Promise<CafeAdminResponse>
  },

  remove: async (id: number) => {
    await delay()
    const idx = mockCafes.findIndex(c => c.id === id)
    if (idx === -1) throw new Error('المقهى غير موجود.')
    mockCafes.splice(idx, 1)
    return { id, deleted: true }
  },

  addMedia: async (id: number, files: File[], primaryIndex?: number) => {
    await delay(500)
    const cafe = mockCafes.find(c => c.id === id)
    if (!cafe) throw new Error('المقهى غير موجود.')
    
    const newMedia = files.map((f, i) => ({
      id: Date.now() + i,
      url: URL.createObjectURL(f),
      media_type: 'IMAGE' as const,
      is_primary: false
    }))
    
    if (primaryIndex !== undefined && newMedia[primaryIndex]) {
      cafe.media.forEach(m => m.is_primary = false)
      newMedia[primaryIndex].is_primary = true
    }
    
    cafe.media.push(...newMedia)
    return cafe
  },

  removeMedia: async (id: number, mediaId: number) => {
    await delay()
    const cafe = mockCafes.find(c => c.id === id)
    if (!cafe) throw new Error('المقهى غير موجود.')
    cafe.media = cafe.media.filter(m => m.id !== mediaId)
    return { id: mediaId, deleted: true }
  },

  setGames: async (id: number, gameIds: number[]) => {
    await delay()
    const cafe = mockCafes.find(c => c.id === id)
    if (!cafe) throw new Error('المقهى غير موجود.')
    cafe.games = mockGamesList.filter(g => gameIds.includes(g.id))
    return { cafe_id: id, game_ids: gameIds }
  }
}

// ══════════════════════════ Addresses API ══════════════════════════

export const mockAddressesApi = {
  list: async (): Promise<Address[]> => {
    await delay()
    const addresses = getFromStorage<Address[]>(STORAGE_KEYS.CURRENT_USER + '_addresses', [...mockAddresses])
    return addresses
  },

  create: async (input: AddressInput): Promise<Address> => {
    await delay()
    const addresses = getFromStorage<Address[]>(STORAGE_KEYS.CURRENT_USER + '_addresses', [...mockAddresses])
    const newAddress: Address = { id: addresses.length + 1, ...input }
    addresses.push(newAddress)
    setInStorage(STORAGE_KEYS.CURRENT_USER + '_addresses', addresses)
    return newAddress
  },

  update: async (id: number, input: Partial<AddressInput>): Promise<Address> => {
    await delay()
    const addresses = getFromStorage<Address[]>(STORAGE_KEYS.CURRENT_USER + '_addresses', [...mockAddresses])
    const address = addresses.find(a => a.id === id)
    if (!address) throw new Error('العنوان غير موجود.')
    Object.assign(address, input)
    setInStorage(STORAGE_KEYS.CURRENT_USER + '_addresses', addresses)
    return address
  },

  remove: async (id: number): Promise<null> => {
    await delay()
    const addresses = getFromStorage<Address[]>(STORAGE_KEYS.CURRENT_USER + '_addresses', [...mockAddresses])
    const idx = addresses.findIndex(a => a.id === id)
    if (idx === -1) throw new Error('العنوان غير موجود.')
    addresses.splice(idx, 1)
    setInStorage(STORAGE_KEYS.CURRENT_USER + '_addresses', addresses)
    return null
  }
}

// ══════════════════════════ Orders API ══════════════════════════

export const mockOrdersApi = {
  create: async (input: CreateOrderInput): Promise<Order> => {
    await delay(800)
    const orders = getFromStorage<Order[]>(STORAGE_KEYS.ORDERS, [])
    const newOrder: Order = {
      id: orders.length + 1,
      user_id: 1,
      address_id: null,
      address_snapshot: input.address,
      user_coupon_id: null,
      order_type: input.order_type,
      status: 'PENDING',
      discount_amount: 0,
      total_amount: input.items.reduce((sum, item) => {
        const game = mockGames.find(g => g.id === item.game_id)
        const price = input.order_type === 'RENTAL' 
          ? parseFloat(game?.rental_price_per_day || '0') * (item.rental_duration || 1)
          : parseFloat(game?.purchase_price || '0')
        return sum + (price * item.quantity)
      }, 0),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      items: input.items.map((item, idx) => {
        const game = mockGames.find(g => g.id === item.game_id)
        const unitPrice = input.order_type === 'RENTAL'
          ? parseFloat(game?.rental_price_per_day || '0')
          : parseFloat(game?.purchase_price || '0')
        return {
          id: idx + 1,
          game_id: item.game_id,
          game_name: game?.name || null,
          quantity: item.quantity,
          item_type: input.order_type,
          unit_price: unitPrice,
          rental_duration: item.rental_duration || null,
          subtotal: unitPrice * item.quantity * (input.order_type === 'RENTAL' ? (item.rental_duration || 1) : 1),
          status: 'PENDING',
          rental: input.order_type === 'RENTAL' ? {
            id: idx + 1,
            order_item_id: idx + 1,
            start_date: item.requested_start_date || new Date().toISOString().split('T')[0],
            due_date: item.requested_end_date || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            actual_return_date: null,
            created_at: new Date().toISOString()
          } : null
        }
      })
    }
    orders.push(newOrder)
    setInStorage(STORAGE_KEYS.ORDERS, orders)
    
    // Clear cart after order
    setInStorage(STORAGE_KEYS.CART, [])
    
    return newOrder
  },

  list: async (query: OrderQuery): Promise<Page<OrderSummary>> => {
    await delay()
    const orders = getFromStorage<Order[]>(STORAGE_KEYS.ORDERS, [])
    let filtered = [...orders]
    
    if (query.order_type) filtered = filtered.filter(o => o.order_type === query.order_type)
    if (query.status) filtered = filtered.filter(o => o.status === query.status)
    
    const page = query.page || 1
    const limit = query.limit || 10
    const start = (page - 1) * limit
    const items = filtered.slice(start, start + limit).map(o => ({
      id: o.id,
      user_id: o.user_id,
      order_type: o.order_type,
      status: o.status,
      total_amount: o.total_amount,
      created_at: o.created_at
    }))
    
    return { items, total: filtered.length, page, limit }
  },

  get: async (id: number | string): Promise<Order> => {
    await delay()
    const orders = getFromStorage<Order[]>(STORAGE_KEYS.ORDERS, [])
    const order = orders.find(o => o.id === Number(id))
    if (!order) throw new Error('الطلب غير موجود.')
    return order
  }
}

export const mockAdminOrdersApi = {
  list: mockOrdersApi.list,
  get: mockOrdersApi.get,
  
  updateItemStatus: async (orderId: number, itemId: number, status: OrderItemStatus) => {
    await delay()
    const orders = getFromStorage<Order[]>(STORAGE_KEYS.ORDERS, [])
    const order = orders.find(o => o.id === orderId)
    if (!order) throw new Error('الطلب غير موجود.')
    
    const item = order.items.find(i => i.id === itemId)
    if (!item) throw new Error('العنصر غير موجود.')
    
    item.status = status
    
    // Update order status based on items
    const allCompleted = order.items.every(i => i.status === 'COMPLETED')
    const anyDelivered = order.items.some(i => i.status === 'DELIVERED')
    
    if (allCompleted) order.status = 'COMPLETED'
    else if (anyDelivered) order.status = 'DELIVERED'
    
    setInStorage(STORAGE_KEYS.ORDERS, orders)
    
    return { id: itemId, status, order_status: order.status }
  }
}

// ══════════════════════════ Favorites API ══════════════════════════

export const mockFavoritesApi = {
  list: async (): Promise<number[]> => {
    await delay()
    return getFromStorage<number[]>(STORAGE_KEYS.FAVORITES, [])
  },

  add: async (gameId: number) => {
    await delay()
    const favorites = getFromStorage<number[]>(STORAGE_KEYS.FAVORITES, [])
    if (!favorites.includes(gameId)) {
      favorites.push(gameId)
      setInStorage(STORAGE_KEYS.FAVORITES, favorites)
    }
    return { game_id: gameId, is_favorite: true }
  },

  remove: async (gameId: number) => {
    await delay()
    const favorites = getFromStorage<number[]>(STORAGE_KEYS.FAVORITES, [])
    const idx = favorites.indexOf(gameId)
    if (idx > -1) {
      favorites.splice(idx, 1)
      setInStorage(STORAGE_KEYS.FAVORITES, favorites)
    }
    return { game_id: gameId, is_favorite: false }
  }
}

// ══════════════════════════ Reviews API ══════════════════════════

export const mockReviewsApi = {
  list: async (gameId: number | string): Promise<ReviewsPage> => {
    await delay()
    const reviews = mockReviews[Number(gameId)] || []
    const total = reviews.length
    const rating_sum = reviews.reduce((sum, r) => sum + r.rating, 0)
    
    return {
      items: reviews,
      total,
      reviews_count: total,
      average_rating: total > 0 ? rating_sum / total : null,
      page: 1,
      limit: 20
    }
  },

  create: async (gameId: number | string, input: CreateReviewInput): Promise<Review> => {
    await delay()
    const user = getFromStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null)
    if (!user) throw new Error('لازم تسجّل دخول أولاً.')
    
    const gid = Number(gameId)
    if (!mockReviews[gid]) mockReviews[gid] = []
    
    const newReview: Review = {
      id: Date.now(),
      game_id: gid,
      user_name: user.name,
      rating: input.rating,
      comment: input.comment || null,
      created_at: new Date().toISOString()
    }
    
    mockReviews[gid].push(newReview)
    return newReview
  },

  update: async (reviewId: number, input: CreateReviewInput): Promise<Review> => {
    await delay()
    for (const reviews of Object.values(mockReviews)) {
      const review = reviews.find(r => r.id === reviewId)
      if (review) {
        review.rating = input.rating
        review.comment = input.comment || null
        return review
      }
    }
    throw new Error('التعليق غير موجود.')
  },

  remove: async (reviewId: number): Promise<null> => {
    await delay()
    for (const [gameId, reviews] of Object.entries(mockReviews)) {
      const idx = reviews.findIndex(r => r.id === reviewId)
      if (idx > -1) {
        reviews.splice(idx, 1)
        return null
      }
    }
    throw new Error('التعليق غير موجود.')
  }
}

export const mockAdminReviewsApi = {
  remove: mockReviewsApi.remove
}

// ══════════════════════════ Packages API ══════════════════════════

export const mockPackagesApi = {
  list: async (kind?: 'B2C' | 'B2B'): Promise<Package[]> => {
    await delay()
    if (kind) return mockPackages.filter(p => p.kind === kind)
    return [...mockPackages]
  }
}

// ══════════════════════════ Subscriptions API ══════════════════════════

export const mockSubscriptionsApi = {
  me: async (): Promise<Subscription[]> => {
    await delay()
    return getFromStorage<Subscription[]>(STORAGE_KEYS.SUBSCRIPTIONS, [])
  },

  create: async (packageId: number): Promise<SubscriptionCreated> => {
    await delay()
    const pkg = mockPackages.find(p => p.id === packageId)
    if (!pkg) throw new Error('الباقة غير موجودة.')
    
    const subscriptions = getFromStorage<Subscription[]>(STORAGE_KEYS.SUBSCRIPTIONS, [])
    const newSub: SubscriptionCreated = {
      id: subscriptions.length + 1,
      user_id: 1,
      package_id: packageId,
      cafe_id: null,
      status: 'PENDING',
      package_price_snapshot: pkg.monthly_price,
      created_at: new Date().toISOString()
    }
    
    subscriptions.push(newSub as any)
    setInStorage(STORAGE_KEYS.SUBSCRIPTIONS, subscriptions)
    return newSub
  },

  createForCafe: async (packageId: number): Promise<SubscriptionCreated> => {
    return mockSubscriptionsApi.create(packageId)
  },

  cancel: async (id: number): Promise<CancelSubscriptionResult> => {
    await delay()
    const subscriptions = getFromStorage<Subscription[]>(STORAGE_KEYS.SUBSCRIPTIONS, [])
    const sub = subscriptions.find(s => s.id === id)
    if (!sub) throw new Error('الاشتراك غير موجود.')
    
    sub.status = 'CANCELLED'
    sub.cancelled_at = new Date().toISOString()
    sub.refund_status = 'PENDING'
    sub.refund_amount = sub.package_price_snapshot
    sub.refund_reason = 'CUSTOMER_CANCELLATION'
    
    setInStorage(STORAGE_KEYS.SUBSCRIPTIONS, subscriptions)
    
    return {
      subscription_id: id,
      status: 'CANCELLED',
      cancelled_at: sub.cancelled_at,
      refund_status: sub.refund_status,
      refund_amount: sub.refund_amount,
      refund_reason: sub.refund_reason
    }
  },

  catalog: async (): Promise<SubscriptionCatalog> => {
    await delay()
    const A = mockGamesList.filter(g => g.subscription_tier === 'A').map(g => ({
      ...g,
      subscription_tier: 'A' as const
    }))
    const B = mockGamesList.filter(g => g.subscription_tier === 'B').map(g => ({
      ...g,
      subscription_tier: 'B' as const
    }))
    const C = mockGamesList.filter(g => g.subscription_tier === 'C').map(g => ({
      ...g,
      subscription_tier: 'C' as const
    }))
    
    return { A, B, C }
  },

  selections: async (id: number): Promise<SubscriptionSelections> => {
    await delay()
    return {
      subscription_id: id,
      status: 'ACTIVE',
      first_delivery_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      weeks: []
    }
  },

  finalize: async (id: number, input: FinalizeSelectionsInput): Promise<FinalizeResult> => {
    await delay()
    return {
      id,
      status: 'ACTIVE',
      games_finalized_at: new Date().toISOString(),
      first_delivery_at: input.first_delivery_at,
      weekly_orders_created: 4
    }
  },

  updateWeek: async (id: number, week: number, games: { game_id: number; quantity: number }[]) => {
    await delay()
    return { subscription_id: id, week, games }
  }
}

// ══════════════════════════ Cafe Applications API ══════════════════════════

export const mockCafeApplicationsApi = {
  submit: async (input: CafeApplicationInput, image?: File): Promise<CafeApplication> => {
    await delay(800)
    const user = getFromStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null)
    if (!user) throw new Error('لازم تسجّل دخول أولاً.')
    
    const newApp: CafeApplication = {
      id: Date.now(),
      user_id: user.id,
      name: input.name,
      description: input.description || null,
      opens_at: input.opens_at,
      closes_at: input.closes_at,
      address: input.address,
      phone: input.phone,
      status: 'PENDING',
      cafe_id: null,
      rejection_reason: null,
      created_at: new Date().toISOString(),
      media: image ? [{
        id: Date.now(),
        url: URL.createObjectURL(image),
        media_type: 'IMAGE',
        is_primary: true
      }] : []
    }
    
    return newApp
  },

  listMine: async (): Promise<CafeApplication[]> => {
    await delay()
    return []
  }
}
