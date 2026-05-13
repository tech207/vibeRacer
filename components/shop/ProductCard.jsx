'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { useCartStore } from '@/lib/store/cart'

const BADGE_STYLES = {
  NEW:  'bg-neon text-dark',
  HOT:  'bg-neon2 text-white',
  SALE: 'bg-yellow text-dark',
}

const CATEGORY_LABELS = {
  CAR:       '遙控賽車',
  DRIFT:     '漂移車',
  CRAWLER:   '攀爬車',
  ACCESSORY: '配件',
  BUNDLE:    '課程套組',
}

export default function ProductCard({ product }) {
  const addItem = useCartStore((s) => s.addItem)
  const [added, setAdded] = useState(false)

  const imageUrl = Array.isArray(product.images) ? product.images[0] : product.images?.[0]

  const handleAdd = (e) => {
    e.preventDefault()
    addItem({
      id:        product.id,
      name:      product.name,
      price:     product.price,
      image:     imageUrl,
      slug:      product.slug,
      category:  product.category,
      type:      'product',
      productId: product.id,
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <Link
      href={`/shop/${product.slug}`}
      className="group relative flex flex-col bg-dark2 rounded-xl border border-white/5
                 hover:border-neon/20 transition-all duration-300 overflow-hidden"
    >
      {/* Badge */}
      {product.badge && (
        <span
          className={`absolute top-3 left-3 z-10 font-space text-[10px] font-bold
                      px-2 py-0.5 rounded ${BADGE_STYLES[product.badge] ?? 'bg-white/20 text-white'}`}
        >
          {product.badge}
        </span>
      )}

      {/* Image */}
      <div className="relative aspect-[4/3] bg-dark3 overflow-hidden">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white/10 text-4xl">
            🏎
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 p-4 gap-2">
        {/* Category */}
        <span className="font-space text-[10px] text-neon/70 uppercase tracking-widest">
          {CATEGORY_LABELS[product.category] ?? product.category}
        </span>

        {/* Name */}
        <h3 className="text-sm font-semibold leading-snug line-clamp-2 group-hover:text-neon transition-colors">
          {product.name}
        </h3>

        {/* Price */}
        <div className="mt-auto pt-2 flex items-end justify-between">
          <div>
            <span className="font-space text-base font-bold text-[#E8E8F0]">
              NT${product.price.toLocaleString()}
            </span>
            {product.oldPrice && (
              <span className="ml-2 font-space text-xs text-[#E8E8F0]/30 line-through">
                NT${product.oldPrice.toLocaleString()}
              </span>
            )}
          </div>

          {/* Stock indicator */}
          {product.stock === 0 && (
            <span className="text-[10px] text-neon2/70 font-space">缺貨</span>
          )}
        </div>
      </div>

      {/* Add to cart */}
      <button
        onClick={handleAdd}
        disabled={product.stock === 0}
        className={`mx-4 mb-4 py-2 rounded-lg text-xs font-space font-bold tracking-wider
                    transition-all duration-200
                    ${added
                      ? 'bg-neon/20 text-neon border border-neon/30'
                      : product.stock === 0
                      ? 'bg-white/5 text-white/20 cursor-not-allowed'
                      : 'bg-dark3 text-[#E8E8F0]/70 hover:bg-neon hover:text-dark border border-white/10 hover:border-neon'
                    }`}
      >
        {added ? '✓ 已加入' : product.stock === 0 ? '暫時缺貨' : '加入購物車'}
      </button>
    </Link>
  )
}
