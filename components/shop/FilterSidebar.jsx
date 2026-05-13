'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'

const CATEGORIES = [
  { value: '',          label: '全部' },
  { value: 'CAR',       label: '遙控賽車' },
  { value: 'DRIFT',     label: '漂移車' },
  { value: 'CRAWLER',   label: '攀爬車' },
  { value: 'ACCESSORY', label: '配件' },
  { value: 'BUNDLE',    label: '課程套組' },
]

const PRICE_MAX = 30000
const PRICE_STEP = 500

export default function FilterSidebar() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const currentCategory = searchParams.get('category') ?? ''
  const currentMin = Number(searchParams.get('minPrice') ?? 0)
  const currentMax = Number(searchParams.get('maxPrice') ?? PRICE_MAX)

  const [minVal, setMinVal] = useState(currentMin)
  const [maxVal, setMaxVal] = useState(currentMax)

  // Sync slider state when URL changes externally
  useEffect(() => {
    setMinVal(Number(searchParams.get('minPrice') ?? 0))
    setMaxVal(Number(searchParams.get('maxPrice') ?? PRICE_MAX))
  }, [searchParams])

  const updateUrl = useCallback(
    (newParams) => {
      const params = new URLSearchParams(searchParams.toString())
      Object.entries(newParams).forEach(([k, v]) => {
        if (v === '' || v === null || v === undefined) params.delete(k)
        else params.set(k, String(v))
      })
      router.replace(`/shop?${params.toString()}`, { scroll: false })
    },
    [router, searchParams]
  )

  // Debounce price URL update
  useEffect(() => {
    const t = setTimeout(() => {
      updateUrl({
        minPrice: minVal > 0 ? minVal : '',
        maxPrice: maxVal < PRICE_MAX ? maxVal : '',
      })
    }, 400)
    return () => clearTimeout(t)
  }, [minVal, maxVal]) // eslint-disable-line

  const minPercent = (minVal / PRICE_MAX) * 100
  const maxPercent = (maxVal / PRICE_MAX) * 100

  return (
    <aside className="space-y-8">
      {/* ── 分類 ─────────────────────────── */}
      <div>
        <h3 className="font-space text-[11px] text-[#E8E8F0]/40 uppercase tracking-widest mb-3">
          分類
        </h3>
        <ul className="space-y-1">
          {CATEGORIES.map(({ value, label }) => {
            const active = currentCategory === value
            return (
              <li key={value}>
                <button
                  onClick={() => updateUrl({ category: value, minPrice: '', maxPrice: '' })}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    active
                      ? 'bg-neon/10 text-neon font-medium'
                      : 'text-[#E8E8F0]/60 hover:text-[#E8E8F0] hover:bg-white/5'
                  }`}
                >
                  {active && <span className="mr-2 text-neon">▶</span>}
                  {label}
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      {/* ── 價格範圍 ──────────────────────── */}
      <div>
        <h3 className="font-space text-[11px] text-[#E8E8F0]/40 uppercase tracking-widest mb-3">
          價格範圍
        </h3>

        {/* Current range display */}
        <div className="flex justify-between mb-4">
          <span className="font-space text-xs text-neon">
            NT${minVal.toLocaleString()}
          </span>
          <span className="font-space text-xs text-neon">
            NT${maxVal.toLocaleString()}
          </span>
        </div>

        {/* Dual range slider */}
        <div className="relative h-4 flex items-center">
          {/* Track */}
          <div className="absolute w-full h-1 rounded-full bg-white/10">
            <div
              className="absolute h-full bg-neon rounded-full"
              style={{ left: `${minPercent}%`, right: `${100 - maxPercent}%` }}
            />
          </div>

          {/* Min thumb */}
          <input
            type="range"
            min={0}
            max={PRICE_MAX}
            step={PRICE_STEP}
            value={minVal}
            onChange={(e) => {
              const val = Math.min(Number(e.target.value), maxVal - PRICE_STEP)
              setMinVal(val)
            }}
            className="price-thumb"
            style={{ zIndex: minVal >= PRICE_MAX - PRICE_STEP ? 5 : 3 }}
          />

          {/* Max thumb */}
          <input
            type="range"
            min={0}
            max={PRICE_MAX}
            step={PRICE_STEP}
            value={maxVal}
            onChange={(e) => {
              const val = Math.max(Number(e.target.value), minVal + PRICE_STEP)
              setMaxVal(val)
            }}
            className="price-thumb"
            style={{ zIndex: 4 }}
          />
        </div>

        <div className="flex justify-between mt-3 text-[10px] text-[#E8E8F0]/20 font-space">
          <span>NT$0</span>
          <span>NT$30,000</span>
        </div>
      </div>

      {/* ── 重置 ──────────────────────────── */}
      {(currentCategory || currentMin > 0 || currentMax < PRICE_MAX) && (
        <button
          onClick={() => {
            setMinVal(0)
            setMaxVal(PRICE_MAX)
            router.replace('/shop', { scroll: false })
          }}
          className="w-full py-2 text-xs font-space text-[#E8E8F0]/40 hover:text-neon2
                     border border-white/5 hover:border-neon2/30 rounded-lg transition-colors"
        >
          清除篩選
        </button>
      )}
    </aside>
  )
}
