import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart, maxQtyOf, type CartGame, type CartItem } from '../context/CartContext'
import { useConfirm } from '../context/ConfirmContext'
import { useToast } from '../context/ToastContext'
import { usePreferences } from '../context/PreferencesContext'
import type { OrderType } from './types'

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
  const { t } = usePreferences()
  const { add, remove, clearMode, isFavorite, toggleFavorite, items } = cart

  const modeLabel = (mode: OrderType) =>
    mode === 'RENTAL' ? t('إيجار', 'rental') : t('شراء', 'purchase')

  const addToCart = useCallback(
    (game: CartGame, mode: OrderType, opts?: { quantity?: number; days?: number }) => {
      const stock = game.available_quantity && game.available_quantity > 0 ? Math.min(99, game.available_quantity) : undefined
      const inCart = items.find((i) => i.key === `${mode}-${game.id}`)?.quantity ?? 0
      const wanted = inCart + (opts?.quantity ?? 1)
      add(game, mode, opts)
      if (stock !== undefined && wanted > stock) {
        notify(
          t(`المتوفر من «${game.name}» ${stock} فقط، عدّلنا الكمية`, `Only ${stock} of "${game.name}" available, quantity adjusted`),
          'info',
          { action: { label: t('عرض السلة', 'View cart'), onClick: () => navigate('/cart') } },
        )
        return
      }
      notify(
        t(`انضافت «${game.name}» للسلة (${modeLabel(mode)})`, `Added "${game.name}" to your cart (${modeLabel(mode)})`),
        'success',
        { action: { label: t('عرض السلة', 'View cart'), onClick: () => navigate('/cart') } },
      )
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [add, items, notify, navigate, t],
  )

  const toggleFavoriteWithToast = useCallback(
    (gameId: number, name: string) => {
      const wasFavorite = isFavorite(gameId)
      toggleFavorite(gameId)
      if (wasFavorite) {
        notify(
          t(`انشالت «${name}» من المفضلة`, `Removed "${name}" from favorites`),
          'removed',
          { action: { label: t('تراجع', 'Undo'), onClick: () => toggleFavorite(gameId) } },
        )
      } else {
        notify(t(`انضافت «${name}» للمفضلة ❤️`, `Added "${name}" to favorites ❤️`))
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isFavorite, toggleFavorite, notify, t],
  )

  const removeFromCart = useCallback(
    async (item: CartItem) => {
      const ok = await confirm({
        title: t('إزالة اللعبة من السلة؟', 'Remove this game from your cart?'),
        message: t(
          `رح تنشال «${item.name}» (${modeLabel(item.mode)}) من سلتك.`,
          `"${item.name}" (${modeLabel(item.mode)}) will be removed from your cart.`,
        ),
        confirmLabel: t('إزالة', 'Remove'),
        cancelLabel: t('خليها', 'Keep it'),
        tone: 'danger',
      })
      if (!ok) return
      remove(item.key)
      notify(t(`انشالت «${item.name}» من السلة`, `Removed "${item.name}" from your cart`), 'removed')
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [confirm, remove, notify, t],
  )

  const clearCartMode = useCallback(
    async (mode: OrderType) => {
      const ok = await confirm({
        title: t(`تفريغ سلة ال${modeLabel(mode)}؟`, `Empty your ${modeLabel(mode)} cart?`),
        message: t(
          `رح تنشال كل ألعاب ال${modeLabel(mode)} من سلتك.`,
          `All ${modeLabel(mode)} games will be removed from your cart.`,
        ),
        confirmLabel: t('تفريغ', 'Empty'),
        cancelLabel: t('إلغاء', 'Cancel'),
        tone: 'danger',
      })
      if (!ok) return
      clearMode(mode)
      notify(t(`تفرّغت سلة ال${modeLabel(mode)}`, `Your ${modeLabel(mode)} cart is now empty`), 'removed')
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [confirm, clearMode, notify, t],
  )

  return { ...cart, addToCart, toggleFavoriteWithToast, removeFromCart, clearCartMode }
}
