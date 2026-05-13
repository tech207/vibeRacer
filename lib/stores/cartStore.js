import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Item shape:
 * { id, name, price, qty, image, type: 'product'|'course', productId?, courseId?, cartItemId? }
 */
export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      async addItem(item, qtyOrOptions = 1, maybeOptions = {}) {
        const qty = typeof qtyOrOptions === 'number'
          ? qtyOrOptions
          : item.qty ?? 1
        const options = typeof qtyOrOptions === 'object'
          ? qtyOrOptions
          : maybeOptions
        const shouldSync = options.sync !== false
        const safeQty = Number.isInteger(qty) && qty > 0 ? qty : 1
        const type = item.type ?? 'product'
        const productId = item.productId ?? (type !== 'course' ? item.id : undefined)
        const courseId = item.courseId ?? (type === 'course' ? item.id : undefined)

        const items = get().items
        const existing = items.find((i) => i.id === item.id)
        if (existing) {
          set({
            items: items.map((i) =>
              i.id === item.id ? { ...i, qty: i.qty + safeQty } : i
            ),
          })
        } else {
          set({
            items: [
              ...items,
              {
                id:        item.id,
                name:      item.name,
                price:     item.price,
                qty:       safeQty,
                image:     item.image ?? null,
                category:  item.category,
                slug:      item.slug,
                type,
                productId,
                courseId,
                cartItemId: item.cartItemId,
              },
            ],
          })
        }

        if (!shouldSync || (!productId && !courseId)) return

        try {
          const res = await fetch('/api/cart', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId, courseId, qty: safeQty }),
          })
          if (!res.ok) return

          const data = await res.json()
          if (!data?.item?.id) return

          set({
            items: get().items.map((i) =>
              i.id === item.id
                ? { ...i, qty: data.item.qty ?? i.qty, cartItemId: data.item.id }
                : i
            ),
          })
        } catch {
          // 未登入或網路錯誤時保留 local cart，登入後仍可從前端結帳。
        }
      },

      removeItem(id) {
        set({ items: get().items.filter((i) => i.id !== id) })
      },

      setCartItemId(id, cartItemId) {
        set({
          items: get().items.map((i) =>
            i.id === id ? { ...i, cartItemId } : i
          ),
        })
      },

      updateQty(id, qty) {
        if (qty < 1) {
          get().removeItem(id)
          return
        }
        set({
          items: get().items.map((i) => (i.id === id ? { ...i, qty } : i)),
        })
      },

      clearCart() {
        set({ items: [] })
      },

      getTotal() {
        return get().items.reduce((sum, i) => sum + i.price * i.qty, 0)
      },

      getItemCount() {
        return get().items.reduce((sum, i) => sum + i.qty, 0)
      },
    }),
    { name: 'vibe-racer-cart' }
  )
)
