import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { GameListItem, OrderType } from '../lib/types'

// السلة والمفضلة محفوظين بـ localStorage (ما في API للسلة أو المفضلة بالباك إند).
// عند الدفع بتنقسم السلة لطلبين حسب النوع، لأن الطلب الواحد بالسيرفر إما RENTAL أو PURCHASE.

export interface CartItem {
  key: string
  gameId: number
  mode: OrderType
  quantity: number
  /** أيام الإيجار (1..365)، بتنتجاهل للشراء */
  days: number
  name: string
  image: string | null
  rentPrice: string
  buyPrice: string
}

export type CartGame = Pick<GameListItem, 'id' | 'name' | 'primary_image_url' | 'rental_price_per_day' | 'purchase_price'>

interface CartValue {
  items: CartItem[]
  count: number
  add: (game: CartGame, mode: OrderType) => void
  update: (key: string, patch: Partial<Pick<CartItem, 'quantity' | 'days'>>) => void
  remove: (key: string) => void
  clearMode: (mode: OrderType) => void
  favorites: number[]
  isFavorite: (gameId: number) => boolean
  toggleFavorite: (gameId: number) => void
}

const CART_KEY = 'kart-cart'
const FAV_KEY = 'kart-favorites'

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export const MAX_RENTAL_DAYS = 365
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(n) || min))

const CartContext = createContext<CartValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => readJson<CartItem[]>(CART_KEY, []))
  const [favorites, setFavorites] = useState<number[]>(() => readJson<number[]>(FAV_KEY, []))

  useEffect(() => localStorage.setItem(CART_KEY, JSON.stringify(items)), [items])
  useEffect(() => localStorage.setItem(FAV_KEY, JSON.stringify(favorites)), [favorites])

  const add = useCallback((game: CartGame, mode: OrderType) => {
    const key = `${mode}-${game.id}`
    setItems((cur) => {
      const existing = cur.find((i) => i.key === key)
      if (existing) return cur.map((i) => (i.key === key ? { ...i, quantity: i.quantity + 1 } : i))
      return [
        ...cur,
        {
          key,
          gameId: game.id,
          mode,
          quantity: 1,
          days: 1,
          name: game.name,
          image: game.primary_image_url,
          rentPrice: game.rental_price_per_day,
          buyPrice: game.purchase_price,
        },
      ]
    })
  }, [])

  const update = useCallback((key: string, patch: Partial<Pick<CartItem, 'quantity' | 'days'>>) => {
    setItems((cur) =>
      cur.map((i) =>
        i.key !== key
          ? i
          : {
              ...i,
              ...(patch.quantity !== undefined ? { quantity: clamp(patch.quantity, 1, 99) } : {}),
              ...(patch.days !== undefined ? { days: clamp(patch.days, 1, MAX_RENTAL_DAYS) } : {}),
            },
      ),
    )
  }, [])

  const remove = useCallback((key: string) => setItems((cur) => cur.filter((i) => i.key !== key)), [])
  const clearMode = useCallback((mode: OrderType) => setItems((cur) => cur.filter((i) => i.mode !== mode)), [])

  const toggleFavorite = useCallback(
    (gameId: number) =>
      setFavorites((cur) => (cur.includes(gameId) ? cur.filter((x) => x !== gameId) : [...cur, gameId])),
    [],
  )

  const value = useMemo<CartValue>(
    () => ({
      items,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      add,
      update,
      remove,
      clearMode,
      favorites,
      isFavorite: (id) => favorites.includes(id),
      toggleFavorite,
    }),
    [items, favorites, add, update, remove, clearMode, toggleFavorite],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const value = useContext(CartContext)
  if (!value) throw new Error('useCart must be used inside CartProvider')
  return value
}
