'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'

const PAGE_SIZE = 15

const CAT_LABEL = {
  CAR: '競速車', DRIFT: '漂移車', CRAWLER: '越野車', ACCESSORY: '配件', BUNDLE: '套組',
}

function getStatus(p) {
  if (!p.isActive) return { label: '已停用', cls: 'bg-white/5 text-[#E8E8F0]/30' }
  if (p.stock === 0)  return { label: '無庫存', cls: 'bg-red-500/15 text-red-400' }
  if (p.stock <= 5)   return { label: '低庫存', cls: 'bg-yellow/15 text-yellow' }
  return { label: '上架中', cls: 'bg-neon/15 text-neon' }
}

function ConfirmModal({ product, onConfirm, onCancel, loading }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-dark/80 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative z-10 bg-dark2 border border-neon/20 rounded-2xl p-8 max-w-md w-full shadow-2xl">
        <h3 className="font-bebas text-2xl tracking-widest text-[#E8E8F0] mb-2">確認停用商品</h3>
        <p className="font-space text-sm text-[#E8E8F0]/50 mb-6 leading-relaxed">
          確定要停用「<span className="text-[#E8E8F0]/80">{product.name}</span>」嗎？<br />
          停用後商品將不再顯示於商城，訂單記錄不受影響。
        </p>
        <div className="flex items-center gap-3 justify-end">
          <button
            onClick={onCancel}
            className="px-5 py-2 font-space text-xs text-[#E8E8F0]/40 border border-white/10 rounded-xl hover:border-white/20 hover:text-[#E8E8F0]/70 transition-colors"
          >
            取消
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-5 py-2 font-space text-xs bg-red-500/15 text-red-400 border border-red-500/30 rounded-xl hover:bg-red-500/25 disabled:opacity-50 transition-colors flex items-center gap-2"
          >
            {loading && <span className="w-3 h-3 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />}
            確認停用
          </button>
        </div>
      </div>
    </div>
  )
}

const selectCls = 'bg-dark3 border border-white/10 rounded-xl px-3 py-2 text-xs font-space text-[#E8E8F0]/60 focus:outline-none focus:border-neon/30 transition-colors'

export default function ProductsClient({ initialProducts }) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [confirmProduct, setConfirmProduct] = useState(null)
  const [disabling, setDisabling] = useState(false)

  const filtered = useMemo(() => {
    return initialProducts.filter((p) => {
      if (search) {
        const q = search.toLowerCase()
        if (!p.name.toLowerCase().includes(q) && !p.slug.includes(q)) return false
      }
      if (catFilter && p.category !== catFilter) return false
      if (statusFilter && getStatus(p).label !== statusFilter) return false
      return true
    })
  }, [initialProducts, search, catFilter, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const resetPage = (setter) => (val) => { setter(val); setPage(1) }

  const handleDisable = async () => {
    if (!confirmProduct) return
    setDisabling(true)
    try {
      await fetch(`/api/admin/products/${confirmProduct.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: false }),
      })
      router.refresh()
    } finally {
      setDisabling(false)
      setConfirmProduct(null)
    }
  }

  // Page number buttons: show up to 5 around current page
  const pageNums = useMemo(() => {
    const start = Math.max(1, safePage - 2)
    const end = Math.min(totalPages, start + 4)
    return Array.from({ length: end - start + 1 }, (_, i) => start + i)
  }, [safePage, totalPages])

  return (
    <>
      {/* ── Filters ─────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          value={search}
          onChange={(e) => resetPage(setSearch)(e.target.value)}
          placeholder="搜尋商品名稱或 slug..."
          className="flex-1 min-w-[200px] bg-dark3 border border-white/10 rounded-xl px-4 py-2 text-sm text-[#E8E8F0] placeholder-[#E8E8F0]/20 focus:outline-none focus:border-neon/30 transition-colors"
        />
        <select value={catFilter} onChange={(e) => resetPage(setCatFilter)(e.target.value)} className={selectCls}>
          <option value="">全部分類</option>
          {Object.entries(CAT_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => resetPage(setStatusFilter)(e.target.value)} className={selectCls}>
          <option value="">全部狀態</option>
          <option value="上架中">上架中</option>
          <option value="低庫存">低庫存</option>
          <option value="無庫存">無庫存</option>
          <option value="已停用">已停用</option>
        </select>
        {(search || catFilter || statusFilter) && (
          <span className="font-space text-[10px] text-[#E8E8F0]/30">
            {filtered.length} 筆結果
          </span>
        )}
      </div>

      {/* ── Table ───────────────────────────────────────────────────────── */}
      <div className="rounded-2xl border border-neon/20 bg-dark2 overflow-x-auto">
        <table className="w-full min-w-[780px]">
          <thead>
            <tr className="border-b border-white/5">
              {['圖片', '商品名稱', '分類', '售價', '庫存', '狀態', '上架日', '操作'].map((h) => (
                <th key={h} className="text-left font-space text-[10px] text-[#E8E8F0]/30 uppercase tracking-wider px-4 py-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginated.map((p) => {
              const img = p.images[0]
              const status = getStatus(p)
              return (
                <tr
                  key={p.id}
                  className={`border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors ${!p.isActive ? 'opacity-50' : ''}`}
                >
                  <td className="px-4 py-3">
                    <div className="w-10 h-10 rounded-lg bg-dark3 overflow-hidden border border-white/5 flex items-center justify-center shrink-0">
                      {img
                        ? <Image src={img} alt={p.name} width={40} height={40} className="object-cover w-full h-full" />
                        : <span className="text-base">📦</span>
                      }
                    </div>
                  </td>

                  <td className="px-4 py-3 max-w-[180px]">
                    <p className="text-sm text-[#E8E8F0]/80 font-medium truncate">{p.name}</p>
                    <p className="font-space text-[10px] text-[#E8E8F0]/25 mt-0.5 truncate">{p.slug}</p>
                  </td>

                  <td className="px-4 py-3">
                    <span className="font-space text-[10px] px-2 py-0.5 rounded bg-white/5 text-[#E8E8F0]/40 whitespace-nowrap">
                      {CAT_LABEL[p.category] ?? p.category}
                    </span>
                  </td>

                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="font-space text-xs text-neon2">NT${p.price.toLocaleString()}</span>
                    {p.oldPrice && (
                      <span className="font-space text-[10px] text-[#E8E8F0]/25 line-through ml-1.5">
                        {p.oldPrice.toLocaleString()}
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-3">
                    <span className={`font-space text-xs ${
                      p.stock === 0 ? 'text-red-400' : p.stock <= 5 ? 'text-yellow' : 'text-[#E8E8F0]/50'
                    }`}>
                      {p.stock}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <span className={`font-space text-[9px] px-2 py-0.5 rounded-md uppercase ${status.cls}`}>
                      {status.label}
                    </span>
                  </td>

                  <td className="px-4 py-3 font-space text-[10px] text-[#E8E8F0]/25 whitespace-nowrap">
                    {new Date(p.createdAt).toLocaleDateString('zh-TW')}
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/products/${p.id}/edit`}
                        className="font-space text-[10px] px-3 py-1.5 rounded-lg border border-white/10 text-[#E8E8F0]/40 hover:border-neon/30 hover:text-neon transition-colors whitespace-nowrap"
                      >
                        編輯
                      </Link>
                      {p.isActive && (
                        <button
                          onClick={() => setConfirmProduct(p)}
                          className="font-space text-[10px] px-3 py-1.5 rounded-lg border border-neon2/20 text-neon2/60 hover:border-neon2/50 hover:text-neon2 transition-colors whitespace-nowrap"
                        >
                          停用
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
            {!paginated.length && (
              <tr>
                <td colSpan={8} className="px-4 py-16 text-center font-space text-xs text-[#E8E8F0]/25">
                  沒有符合條件的商品
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ── Pagination ──────────────────────────────────────────────────── */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="font-space text-xs text-[#E8E8F0]/30">
            第 {safePage} / {totalPages} 頁，共 {filtered.length} 筆
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              className="px-3 py-1.5 font-space text-xs border border-white/10 rounded-lg text-[#E8E8F0]/40 hover:border-neon/30 hover:text-neon disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              ←
            </button>
            {pageNums.map((n) => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`w-8 h-8 font-space text-xs rounded-lg border transition-colors ${
                  n === safePage
                    ? 'border-neon/30 bg-neon/10 text-neon'
                    : 'border-white/10 text-[#E8E8F0]/40 hover:border-neon/20 hover:text-[#E8E8F0]/70'
                }`}
              >
                {n}
              </button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              className="px-3 py-1.5 font-space text-xs border border-white/10 rounded-lg text-[#E8E8F0]/40 hover:border-neon/30 hover:text-neon disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              →
            </button>
          </div>
        </div>
      )}

      {/* ── Confirm Modal ────────────────────────────────────────────────── */}
      {confirmProduct && (
        <ConfirmModal
          product={confirmProduct}
          onConfirm={handleDisable}
          onCancel={() => setConfirmProduct(null)}
          loading={disabling}
        />
      )}
    </>
  )
}
