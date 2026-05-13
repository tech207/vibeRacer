'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCartStore } from '@/lib/store/cart'

export default function ProductActions({ product }) {
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [adding, setAdding] = useState(false)
  const addItem = useCartStore((s) => s.addItem)
  const router = useRouter()

  const disabled = product.stock === 0

  const handleAdd = async () => {
    setAdding(true)
    try {
      await addItem(product, qty)
      setAdded(true)
      setTimeout(() => setAdded(false), 2000)
    } finally {
      setAdding(false)
    }
  }

  const handleBuyNow = async () => {
    setAdding(true)
    try {
      await addItem(product, qty)
      router.push('/cart')
    } finally {
      setAdding(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Qty selector */}
      <div className="flex items-center gap-4">
        <span className="font-space text-xs text-[#E8E8F0]/40 uppercase tracking-widest">
          數量
        </span>
        <div className="flex items-center gap-0 bg-dark3 border border-white/10 rounded-xl overflow-hidden">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={qty <= 1}
            className="w-10 h-10 flex items-center justify-center text-[#E8E8F0]/50
                       hover:text-[#E8E8F0] hover:bg-white/5 transition-colors
                       disabled:opacity-30 disabled:cursor-not-allowed"
          >
            −
          </button>
          <span className="w-10 text-center font-space text-sm font-bold">{qty}</span>
          <button
            onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}
            disabled={qty >= (product.stock || 99)}
            className="w-10 h-10 flex items-center justify-center text-[#E8E8F0]/50
                       hover:text-[#E8E8F0] hover:bg-white/5 transition-colors
                       disabled:opacity-30 disabled:cursor-not-allowed"
          >
            ＋
          </button>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-3">
        <button
          onClick={handleAdd}
          disabled={disabled || adding}
          className={`flex-1 py-3 rounded-xl font-space text-sm font-bold tracking-wider
                      transition-all duration-200
                      ${added
                        ? 'bg-neon/20 text-neon border border-neon/40'
                        : disabled
                        ? 'bg-white/5 text-white/20 cursor-not-allowed'
                        : 'bg-dark3 border border-white/10 text-[#E8E8F0]/70 hover:border-neon/40 hover:text-neon'
                      }`}
        >
          {added ? '✓ 已加入購物車' : '加入購物車'}
        </button>

        <button
          onClick={handleBuyNow}
          disabled={disabled || adding}
          className={`flex-1 py-3 rounded-xl font-space text-sm font-bold tracking-wider
                      transition-all duration-200
                      ${disabled
                        ? 'bg-white/5 text-white/20 cursor-not-allowed'
                        : 'bg-neon text-dark hover:bg-neon/90'
                      }`}
        >
          {disabled ? '補貨中' : '立即購買'}
        </button>
      </div>
    </div>
  )
}
