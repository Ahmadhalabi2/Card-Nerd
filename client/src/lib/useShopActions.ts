import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart, type CartGame, type CartItem } from '../context/CartContext'
import { useConfirm } from '../context/ConfirmContext'
import { useToast } from '../context/ToastContext'
import { tr } from './i18n'
import type { OrderType } from './types'

const modeLabel = (mode: OrderType) => (mode === 'RENTAL' ? tr('إيجار', 'rental') : tr('شراء', 'purchase'))

/**
 * عمليات السلة والمفضلة مع الإشعارات والتأكيد، بمكان واحد لكل الصفحات:
 * - إضافة للسلة → إشعار نجاح + زر "عرض السلة"
 * - مفضلة → إشعار إضافة، والإزالة مع زر "تراجع"
 * - حذف من السلة / تفريغها → نافذة تأكيد قبل التنفيذ، وبعدها إشعار
 */
export function useShopActions() {
  const cart = useCart()
  const { notify } = useToast()
  const confirm = useConfirm()
  const navigate = useNavigate()
  const { add, remove, clearMode, isFavorite, toggleFavorite } = cart

  const addToCart = useCallback(
    (game: CartGame, mode: OrderType) => {
      add(game, mode)
      notify(tr(`انضافت «${game.name}» للسلة (${modeLabel(mode)})`, `Added “${game.name}” to your cart (${modeLabel(mode)})`), 'success', {
        action: { label: tr('عرض السلة', 'View cart'), onClick: () => navigate('/cart') },
      })
    },
    [add, notify, navigate],
  )

  const toggleFavoriteWithToast = useCallback(
    (gameId: number, name: string) => {
      const wasFavorite = isFavorite(gameId)
      toggleFavorite(gameId)
      if (wasFavorite) {
        notify(tr(`انشالت «${name}» من المفضلة`, `Removed “${name}” from favorites`), 'removed', {
          action: { label: tr('تراجع', 'Undo'), onClick: () => toggleFavorite(gameId) },
        })
      } else {
        notify(tr(`انضافت «${name}» للمفضلة ❤️`, `Added “${name}” to favorites ❤️`))
      }
    },
    [isFavorite, toggleFavorite, notify],
  )

  const removeFromCart = useCallback(
    async (item: CartItem) => {
      const ok = await confirm({
        title: tr('إزالة اللعبة من السلة؟', 'Remove this game from your cart?'),
        message: tr(
          `رح تنشال «${item.name}» (${modeLabel(item.mode)}) من سلتك.`,
          `“${item.name}” (${modeLabel(item.mode)}) will be removed from your cart.`,
        ),
        confirmLabel: tr('إزالة', 'Remove'),
        cancelLabel: tr('خليها', 'Keep it'),
        tone: 'danger',
      })
      if (!ok) return
      remove(item.key)
      notify(tr(`انشالت «${item.name}» من السلة`, `Removed “${item.name}” from your cart`), 'removed')
    },
    [confirm, remove, notify],
  )

  const clearCartMode = useCallback(
    async (mode: OrderType) => {
      const ok = await confirm({
        title: tr(`تفريغ سلة ال${modeLabel(mode)}؟`, `Empty your ${modeLabel(mode)} cart?`),
        message: tr(
          `رح تنشال كل ألعاب ال${modeLabel(mode)} من سلتك.`,
          `All ${modeLabel(mode)} games will be removed from your cart.`,
        ),
        confirmLabel: tr('تفريغ', 'Empty'),
        cancelLabel: tr('إلغاء', 'Cancel'),
        tone: 'danger',
      })
      if (!ok) return
      clearMode(mode)
      notify(tr(`تفرّغت سلة ال${modeLabel(mode)}`, `Your ${modeLabel(mode)} cart is now empty`), 'removed')
    },
    [confirm, clearMode, notify],
  )

  return { ...cart, addToCart, toggleFavoriteWithToast, removeFromCart, clearCartMode }
}
