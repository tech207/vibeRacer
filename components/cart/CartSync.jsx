'use client'

import { useEffect } from 'react'
import { useCartStore } from '@/lib/stores/cartStore'

/**
 * 登入後從 /api/cart 取得 DB 購物車，合併到 Zustand store。
 * 合併策略：DB 有的項目，更新 qty；DB 沒有的本地項目保留。
 */
export default function CartSync() {
  const addItem    = useCartStore((s) => s.addItem)
  const updateQty  = useCartStore((s) => s.updateQty)
  const setCartItemId = useCartStore((s) => s.setCartItemId)

  useEffect(() => {
    fetch('/api/cart')
      .then((r) => (r.ok ? r.json() : null))
      .then(async (data) => {
        if (!data?.items) return

        const localItems = useCartStore.getState().items
        const dbKeys = new Set()
        data.items.forEach((dbItem) => {
          const entity   = dbItem.product ?? dbItem.course
          const isProduct = !!dbItem.product
          const localId  = isProduct ? dbItem.productId : dbItem.courseId
          dbKeys.add(localId)

          // If already in Zustand, sync qty; otherwise add with DB info
          const existing = localItems.find((i) => i.id === localId)
          if (existing) {
            updateQty(localId, dbItem.qty)
            setCartItemId(localId, dbItem.id)
          } else {
            const images = entity?.images
            const image  = Array.isArray(images) ? images[0] : null
            addItem(
              {
                id:        localId,
                name:      entity?.name ?? '未知商品',
                price:     entity?.price ?? 0,
                image,
                category:  dbItem.product?.category,
                type:      isProduct ? 'product' : 'course',
                productId: dbItem.productId ?? undefined,
                courseId:  dbItem.courseId  ?? undefined,
                cartItemId: dbItem.id,
              },
              dbItem.qty,
              { sync: false }
            )
          }
        })

        await Promise.all(localItems
          .filter((item) => !dbKeys.has(item.id) && !item.cartItemId)
          .map(async (item) => {
            const res = await fetch('/api/cart', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                productId: item.productId,
                courseId: item.courseId,
                qty: item.qty,
              }),
            })
            if (!res.ok) return

            const result = await res.json()
            if (result?.item?.id) setCartItemId(item.id, result.item.id)
          }))
      })
      .catch(() => {/* 未登入或網路錯誤，靜默忽略 */})
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return null
}
