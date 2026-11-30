// أنواع البيانات كما يرجعها الباك إند (NestJS) — الحقول بصيغة snake_case متل الـ API تماماً.

export type Role = 'CUSTOMER' | 'ADMIN'

export interface User {
  id: number
  name: string
  role: Role | string
  email: string
  phone: string
}

export type GameStatus = 'ACTIVE' | 'INACTIVE'
export type GameLevel = 'EASY' | 'MEDIUM' | 'HARD'
export type GameTier = 'A' | 'B' | 'C'

interface GameBase {
  id: number
  name: string
  description: string
  category_id: number
  /** رقم عشري كنص، مثال "35.00" */
  purchase_price: string
  rental_price_per_day: string
  available_quantity: number
  status: GameStatus
  min_age: number
  level_game: GameLevel
  /** ما عاد يرجع بقائمة الألعاب (اختياري) */
  subscription_tier?: GameTier
  min_players: number
  max_players: number
  play_duration_minutes: number
}

export interface GameListItem extends GameBase {
  primary_image_url: string | null
}

export interface TopRatedGame extends GameListItem {
  rating_avg: string
  rating_count: number
}

export type MediaType = 'IMAGE' | 'VIDEO' | 'PDF'

export interface Media {
  id: number
  url: string
  media_type: MediaType
  is_primary: boolean
}

export interface GameDetail extends GameBase {
  created_at: string
  updated_at: string
  media: Media[]
}

/** جسم إنشاء/تعديل لعبة: مطابق لـ CreateGameDto بالسيرفر (الأسعار نص عشري "19.99") */
export interface GameInput {
  name: string
  description: string
  category_id: number
  purchase_price: string
  rental_price_per_day: string
  stock_quantity: number
  status: GameStatus
  min_age: number
  level_game: GameLevel
  min_players: number
  max_players: number
  play_duration_minutes: number
  subscription_tier: GameTier
}

export interface Category {
  id: number
  name: string
  description: string | null
}

export interface Cafe {
  id: number
  name: string
  description: string
  opens_at: string
  closes_at: string
  address: string
  phone: string
  status: 'ACTIVE' | 'INACTIVE'
}

export interface CafeListItem extends Cafe {
  primary_image_url: string | null
}

export interface CafeDetail extends Cafe {
  media: Media[]
  games: GameListItem[]
}

export interface AddressLocation {
  latitude: number
  longitude: number
}

export interface Address {
  id: number
  address: string
  city: string
  location: AddressLocation
  notes: string | null
}

export type AddressInput = Omit<Address, 'id'>

export type OrderType = 'RENTAL' | 'PURCHASE'
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'DELIVERING' | 'DELIVERED' | 'COMPLETED'
export type OrderItemStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'DELIVERING' | 'DELIVERED' | 'COMPLETED'

export interface OrderSummary {
  id: number
  user_id?: number
  order_type: OrderType
  status: OrderStatus
  total_amount: number
  created_at: string
}

export interface Rental {
  id: number
  order_item_id: number
  start_date: string
  due_date: string
  actual_return_date: string | null
  created_at: string
}

export interface OrderItem {
  id: number
  game_id: number
  game_name: string | null
  quantity: number
  item_type: OrderType
  unit_price: number
  rental_duration?: number | null
  subtotal: number
  status: OrderItemStatus
  rental?: Rental | null
}

export interface Order {
  id: number
  user_id: number
  address_id: number | null
  address_snapshot: string
  user_coupon_id: number | null
  order_type: OrderType
  status: OrderStatus
  discount_amount: number
  total_amount: number
  created_at: string
  updated_at: string
  items: OrderItem[]
}

export interface Page<T> {
  items: T[]
  total: number
  page: number
  limit: number
}

export interface OrderQuery {
  page?: number
  limit?: number
  order_type?: OrderType
  status?: OrderStatus
}

export interface CreateOrderInput {
  order_type: OrderType
  address: string
  coupon_code?: string
  items: { game_id: number; quantity: number; rental_duration?: number }[]
}

export interface RegisterInput {
  name: string
  email: string
  password: string
  phone: string
}
