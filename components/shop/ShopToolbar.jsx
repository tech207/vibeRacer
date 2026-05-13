'use client'

import { useRouter, useSearchParams } from 'next/navigation'

const SORT_OPTIONS = [
  { value: 'newest',     label: '最新上架' },
  { value: 'price_asc',  label: '價格：低到高' },
  { value: 'price_desc', label: '價格：高到低' },
]

export default function ShopToolbar({ total }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const currentSort = searchParams.get('sort') ?? 'newest'

  const handleSort = (val) => {
    const params = new URLSearchParams(searchParams.toString())
    if (val === 'newest') params.delete('sort')
    else params.set('sort', val)
    router.replace(`/shop?${params.toString()}`, { scroll: false })
  }

  return (
    <div className="flex items-center justify-between mb-6">
      <p className="text-sm text-[#E8E8F0]/40">
        共{' '}
        <span className="font-space text-[#E8E8F0]">{total}</span>
        {' '}件商品
      </p>

      <div className="relative">
        <select
          value={currentSort}
          onChange={(e) => handleSort(e.target.value)}
          className="appearance-none bg-dark3 border border-white/10 rounded-lg
                     pl-3 pr-8 py-1.5 text-xs text-[#E8E8F0]/70 cursor-pointer
                     hover:border-white/20 focus:outline-none focus:border-neon/40
                     transition-colors"
        >
          {SORT_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <svg
          className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-[#E8E8F0]/30 pointer-events-none"
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="m19 9-7 7-7-7" />
        </svg>
      </div>
    </div>
  )
}
