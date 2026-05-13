'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCartStore } from '@/lib/stores/cartStore'
import { useShippingConfig } from '@/lib/hooks/useShippingConfig'

const CATEGORY_LABELS = {
  CAR: '遙控賽車', DRIFT: '漂移車', CRAWLER: '攀爬車',
  ACCESSORY: '配件', BUNDLE: '課程套組',
}

// ── DB CartItem ID map ────────────────────────────────────────────────────────
function useDbCartIds() {
  const [dbIds, setDbIds] = useState({}) // { [productId|courseId]: cartItemDbId }

  useEffect(() => {
    fetch('/api/cart')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.items) return
        const map = {}
        data.items.forEach((item) => {
          const key = item.productId ?? item.courseId
          if (key) map[key] = item.id
        })
        setDbIds(map)
      })
      .catch(() => {})
  }, [])

  return dbIds
}

// ── CartItem Row ──────────────────────────────────────────────────────────────
function CartItemRow({ item, dbId, onUpdateQty, onRemove }) {
  const [loading, setLoading] = useState(false)

  const change = async (newQty) => {
    setLoading(true)
    await onUpdateQty(item, newQty, dbId)
    setLoading(false)
  }

  return (
    <div className="flex items-center gap-4 py-5 border-b border-white/5 last:border-0">
      {/* Image */}
      <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-dark3 shrink-0">
        {item.image ? (
          <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-2xl">
            {item.type === 'course' ? '🎓' : '🏎'}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm truncate">{item.name}</p>
        <p className="font-space text-[10px] text-neon/60 uppercase tracking-wider mt-0.5">
          {item.type === 'course' ? '線上課程' : (CATEGORY_LABELS[item.category] ?? '商品')}
        </p>
        <p className="font-space text-xs text-[#E8E8F0]/50 mt-1">
          NT${item.price.toLocaleString()} × {item.qty}
        </p>
      </div>

      {/* Qty control */}
      <div className="flex items-center bg-dark3 border border-white/10 rounded-xl overflow-hidden">
        <button
          onClick={() => change(item.qty - 1)}
          disabled={loading || item.qty <= 1}
          className="w-8 h-8 flex items-center justify-center text-[#E8E8F0]/40
                     hover:text-[#E8E8F0] hover:bg-white/5 transition-colors
                     disabled:opacity-30 disabled:cursor-not-allowed text-sm"
        >
          −
        </button>
        <span className="w-8 text-center font-space text-xs font-bold">
          {loading ? '…' : item.qty}
        </span>
        <button
          onClick={() => change(item.qty + 1)}
          disabled={loading}
          className="w-8 h-8 flex items-center justify-center text-[#E8E8F0]/40
                     hover:text-[#E8E8F0] hover:bg-white/5 transition-colors
                     disabled:opacity-30 disabled:cursor-not-allowed text-sm"
        >
          ＋
        </button>
      </div>

      {/* Subtotal */}
      <p className="font-space text-sm font-bold text-[#E8E8F0] w-24 text-right shrink-0">
        NT${(item.price * item.qty).toLocaleString()}
      </p>

      {/* Remove */}
      <button
        onClick={() => onRemove(item, dbId)}
        className="text-[#E8E8F0]/20 hover:text-neon2 transition-colors ml-2 shrink-0"
        aria-label="移除"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round"
            d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
        </svg>
      </button>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function CartPage() {
  const router = useRouter()
  const items      = useCartStore((s) => s.items)
  const removeItem = useCartStore((s) => s.removeItem)
  const updateQty  = useCartStore((s) => s.updateQty)
  const clearCart  = useCartStore((s) => s.clearCart)
  const getTotal   = useCartStore((s) => s.getTotal)

  const dbIds = useDbCartIds()
  const { freeShippingThreshold, shippingFee } = useShippingConfig()

  const subtotal = getTotal()
  const shipping = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : shippingFee
  const total    = subtotal + shipping

  const handleUpdateQty = async (item, newQty, dbId) => {
    if (newQty < 1) return
    updateQty(item.id, newQty)
    if (dbId) {
      await fetch(`/api/cart/${dbId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qty: newQty }),
      }).catch(() => {})
    }
  }

  const handleRemove = async (item, dbId) => {
    removeItem(item.id)
    if (dbId) {
      await fetch(`/api/cart/${dbId}`, { method: 'DELETE' }).catch(() => {})
    }
  }

  const handleClear = async () => {
    clearCart()
    await fetch('/api/cart', { method: 'DELETE' }).catch(() => {})
  }

  // ── Empty state ────────────────────────────────────────────────────────────
  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-16 flex flex-col items-center justify-center gap-6 text-center">
        <div className="text-6xl">🛒</div>
        <h2 className="font-bebas text-3xl tracking-widest text-[#E8E8F0]/60">購物車是空的</h2>
        <p className="text-sm text-[#E8E8F0]/40">快去挑選你喜歡的遙控車或課程吧！</p>
        <Link
          href="/shop"
          className="mt-2 px-8 py-3 bg-neon text-dark font-space text-sm font-bold
                     rounded-xl hover:bg-neon/90 transition-colors tracking-wider"
        >
          去逛逛
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-bebas text-4xl tracking-widest">購物車</h1>
        <button
          onClick={handleClear}
          className="font-space text-xs text-[#E8E8F0]/30 hover:text-neon2 transition-colors"
        >
          清空購物車
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        {/* ── Left: items ── */}
        <div className="flex-1 bg-dark2 rounded-2xl border border-white/5 px-6 py-2">
          {items.map((item) => (
            <CartItemRow
              key={item.id}
              item={item}
              dbId={item.cartItemId ?? dbIds[item.id]}
              onUpdateQty={handleUpdateQty}
              onRemove={handleRemove}
            />
          ))}
        </div>

        {/* ── Right: summary ── */}
        <div className="w-full lg:w-80 shrink-0">
          <div className="bg-dark2 rounded-2xl border border-white/5 p-6 sticky top-[86px]">
            <h2 className="font-space text-xs text-[#E8E8F0]/40 uppercase tracking-widest mb-5">
              訂單摘要
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-[#E8E8F0]/70">
                <span>小計</span>
                <span className="font-space">NT${subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[#E8E8F0]/70">
                <span>運費</span>
                <span className="font-space">
                  {shipping === 0
                    ? <span className="text-neon text-xs">免運</span>
                    : `NT$${shipping}`
                  }
                </span>
              </div>
              {shipping > 0 && (
                <p className="font-space text-[10px] text-[#E8E8F0]/25">
                  再購 NT${(freeShippingThreshold - subtotal).toLocaleString()} 可享免運
                </p>
              )}
            </div>

            <div className="h-px bg-white/5 my-5" />

            <div className="flex justify-between items-end mb-6">
              <span className="text-sm text-[#E8E8F0]/50">總計</span>
              <span className="font-bebas text-4xl tracking-wider text-neon">
                NT${total.toLocaleString()}
              </span>
            </div>

            <button
              onClick={() => router.push('/checkout')}
              className="w-full py-3 bg-neon text-dark font-space text-sm font-bold
                         rounded-xl hover:bg-neon/90 transition-colors tracking-wider"
            >
              前往結帳 →
            </button>

            <Link
              href="/shop"
              className="block mt-3 text-center font-space text-xs text-[#E8E8F0]/30
                         hover:text-[#E8E8F0] transition-colors"
            >
              繼續購物
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
