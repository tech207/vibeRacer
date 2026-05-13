'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

const PAGE_SIZE = 20

const TYPE_LABEL = { SOFTWARE: '軟體',   PDF: '教材 PDF', MANUAL: '手冊' }
const TYPE_CLS   = {
  SOFTWARE: 'bg-blue-500/10 text-blue-400',
  PDF:      'bg-neon2/10 text-neon2',
  MANUAL:   'bg-white/5 text-[#E8E8F0]/40',
}

const PERM_LABEL = { FREE: '免費', MEMBER: '會員', COURSE_UNLOCK: '課程解鎖' }
const PERM_CLS   = {
  FREE:          'bg-neon/10 text-neon',
  MEMBER:        'bg-yellow/10 text-yellow',
  COURSE_UNLOCK: 'bg-neon2/10 text-neon2',
}

function ToggleModal({ item, onConfirm, onCancel, loading }) {
  const isDisabling = item.isActive
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-dark/80 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative z-10 bg-dark2 border border-neon/20 rounded-2xl p-8 max-w-md w-full shadow-2xl">
        <h3 className="font-bebas text-2xl tracking-widest text-[#E8E8F0] mb-2">
          {isDisabling ? '確認下架資源' : '確認上架資源'}
        </h3>
        <p className="font-space text-sm text-[#E8E8F0]/50 mb-6 leading-relaxed">
          確定要{isDisabling ? '下架' : '上架'}「<span className="text-[#E8E8F0]/80">{item.name}</span>」嗎？
        </p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            className="px-5 py-2 font-space text-xs text-[#E8E8F0]/40 border border-white/10 rounded-xl hover:border-white/20 hover:text-[#E8E8F0]/70 transition-colors"
          >
            取消
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`px-5 py-2 font-space text-xs border rounded-xl disabled:opacity-50 transition-colors flex items-center gap-2 ${
              isDisabling
                ? 'bg-red-500/15 text-red-400 border-red-500/30 hover:bg-red-500/25'
                : 'bg-neon/10 text-neon border-neon/30 hover:bg-neon/20'
            }`}
          >
            {loading && <span className="w-3 h-3 border-2 border-current/30 border-t-current rounded-full animate-spin" />}
            {isDisabling ? '確認下架' : '確認上架'}
          </button>
        </div>
      </div>
    </div>
  )
}

const selectCls = 'bg-dark3 border border-white/10 rounded-xl px-3 py-2 text-xs font-space text-[#E8E8F0]/60 focus:outline-none focus:border-neon/30 transition-colors'

export default function DownloadsClient({ initialDownloads }) {
  const router = useRouter()
  const [search, setSearch]   = useState('')
  const [typeF, setType]      = useState('')
  const [permF, setPerm]      = useState('')
  const [page, setPage]       = useState(1)
  const [toggleTarget, setTg] = useState(null)
  const [toggling, setTog]    = useState(false)

  const filtered = useMemo(() => {
    return initialDownloads.filter((d) => {
      if (search && !d.name.toLowerCase().includes(search.toLowerCase())) return false
      if (typeF && d.type !== typeF) return false
      if (permF && d.permission !== permF) return false
      return true
    })
  }, [initialDownloads, search, typeF, permF])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage   = Math.min(page, totalPages)
  const paginated  = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
  const reset      = (fn) => (v) => { fn(v); setPage(1) }

  const handleToggle = async () => {
    if (!toggleTarget) return
    setTog(true)
    try {
      await fetch(`/api/admin/downloads/${toggleTarget.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !toggleTarget.isActive }),
      })
      router.refresh()
    } finally {
      setTog(false)
      setTg(null)
    }
  }

  const pageNums = useMemo(() => {
    const start = Math.max(1, safePage - 2)
    const end   = Math.min(totalPages, start + 4)
    return Array.from({ length: end - start + 1 }, (_, i) => start + i)
  }, [safePage, totalPages])

  return (
    <>
      {/* ── Filters ─────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          value={search}
          onChange={(e) => reset(setSearch)(e.target.value)}
          placeholder="搜尋資源名稱..."
          className="flex-1 min-w-[200px] bg-dark3 border border-white/10 rounded-xl px-4 py-2 text-sm text-[#E8E8F0] placeholder-[#E8E8F0]/20 focus:outline-none focus:border-neon/30 transition-colors"
        />
        <select value={typeF} onChange={(e) => reset(setType)(e.target.value)} className={selectCls}>
          <option value="">全部類型</option>
          {Object.entries(TYPE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select value={permF} onChange={(e) => reset(setPerm)(e.target.value)} className={selectCls}>
          <option value="">全部權限</option>
          {Object.entries(PERM_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        {(search || typeF || permF) && (
          <span className="font-space text-[10px] text-[#E8E8F0]/30">{filtered.length} 筆結果</span>
        )}
      </div>

      {/* ── Table ───────────────────────────────────────── */}
      <div className="rounded-2xl border border-neon/20 bg-dark2 overflow-x-auto">
        <table className="w-full min-w-[860px]">
          <thead>
            <tr className="border-b border-white/5">
              {['資源名稱', '類型', '大小', '下載權限', '關聯課程', '狀態', '下載次數', '操作'].map((h) => (
                <th key={h} className="text-left font-space text-[10px] text-[#E8E8F0]/30 uppercase tracking-wider px-4 py-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginated.map((d) => (
              <tr
                key={d.id}
                className={`border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors ${!d.isActive ? 'opacity-50' : ''}`}
              >
                <td className="px-4 py-3 max-w-[220px]">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl shrink-0">{d.icon ?? '📄'}</span>
                    <div className="min-w-0">
                      <p className="text-sm text-[#E8E8F0]/80 truncate">{d.name}</p>
                      <p className="font-space text-[10px] text-[#E8E8F0]/25 truncate mt-0.5">{d.description}</p>
                    </div>
                  </div>
                </td>

                <td className="px-4 py-3">
                  <span className={`font-space text-[9px] px-2 py-0.5 rounded-md uppercase ${TYPE_CLS[d.type] ?? 'bg-white/5 text-[#E8E8F0]/30'}`}>
                    {TYPE_LABEL[d.type] ?? d.type}
                  </span>
                </td>

                <td className="px-4 py-3 font-space text-[10px] text-[#E8E8F0]/35 whitespace-nowrap">
                  {d.fileSize ?? '—'}
                </td>

                <td className="px-4 py-3">
                  <span className={`font-space text-[9px] px-2 py-0.5 rounded-md uppercase ${PERM_CLS[d.permission] ?? 'bg-white/5 text-[#E8E8F0]/30'}`}>
                    {PERM_LABEL[d.permission] ?? d.permission}
                  </span>
                </td>

                <td className="px-4 py-3 max-w-[140px]">
                  <p className="font-space text-[10px] text-[#E8E8F0]/35 truncate">
                    {d.course?.name ?? '—'}
                  </p>
                </td>

                <td className="px-4 py-3">
                  <span className={`font-space text-[9px] px-2 py-0.5 rounded-md uppercase ${
                    d.isActive ? 'bg-neon/15 text-neon' : 'bg-white/5 text-[#E8E8F0]/30'
                  }`}>
                    {d.isActive ? '上架' : '下架'}
                  </span>
                </td>

                <td className="px-4 py-3 font-space text-xs text-[#E8E8F0]/40">
                  {(d.downloadCount ?? 0).toLocaleString()}
                </td>

                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/admin/downloads/${d.id}/edit`}
                      className="font-space text-[10px] px-3 py-1.5 rounded-lg border border-white/10 text-[#E8E8F0]/40 hover:border-neon/30 hover:text-neon transition-colors whitespace-nowrap"
                    >
                      編輯
                    </Link>
                    <button
                      onClick={() => setTg(d)}
                      className={`font-space text-[10px] px-3 py-1.5 rounded-lg border transition-colors whitespace-nowrap ${
                        d.isActive
                          ? 'border-neon2/20 text-neon2/60 hover:border-neon2/50 hover:text-neon2'
                          : 'border-neon/20 text-neon/50 hover:border-neon/40 hover:text-neon'
                      }`}
                    >
                      {d.isActive ? '下架' : '上架'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!paginated.length && (
              <tr>
                <td colSpan={8} className="px-4 py-16 text-center font-space text-xs text-[#E8E8F0]/25">
                  沒有符合條件的資源
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ── Pagination ──────────────────────────────────── */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="font-space text-xs text-[#E8E8F0]/30">
            第 {safePage} / {totalPages} 頁，共 {filtered.length} 筆
          </span>
          <div className="flex items-center gap-1.5">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={safePage === 1}
              className="px-3 py-1.5 font-space text-xs border border-white/10 rounded-lg text-[#E8E8F0]/40 hover:border-neon/30 hover:text-neon disabled:opacity-30 disabled:cursor-not-allowed transition-colors">←</button>
            {pageNums.map((n) => (
              <button key={n} onClick={() => setPage(n)}
                className={`w-8 h-8 font-space text-xs rounded-lg border transition-colors ${
                  n === safePage ? 'border-neon/30 bg-neon/10 text-neon' : 'border-white/10 text-[#E8E8F0]/40 hover:border-neon/20 hover:text-[#E8E8F0]/70'
                }`}>{n}</button>
            ))}
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={safePage === totalPages}
              className="px-3 py-1.5 font-space text-xs border border-white/10 rounded-lg text-[#E8E8F0]/40 hover:border-neon/30 hover:text-neon disabled:opacity-30 disabled:cursor-not-allowed transition-colors">→</button>
          </div>
        </div>
      )}

      {toggleTarget && (
        <ToggleModal
          item={toggleTarget}
          onConfirm={handleToggle}
          onCancel={() => setTg(null)}
          loading={toggling}
        />
      )}
    </>
  )
}
