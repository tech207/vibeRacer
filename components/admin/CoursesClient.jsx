'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

const PAGE_SIZE = 15

const LEVEL_LABEL = {
  BEGINNER: '入門', INTERMEDIATE: '進階', ADVANCED: '高級',
}

const LEVEL_CLS = {
  BEGINNER:     'bg-neon/10 text-neon',
  INTERMEDIATE: 'bg-neon2/10 text-neon2',
  ADVANCED:     'bg-yellow/10 text-yellow',
}

const TYPE_LABEL = {
  VIDEO: '錄播', LIVE: '直播', HYBRID: '混合',
}

function ToggleModal({ course, nextActive, onConfirm, onCancel, loading }) {
  const isDisabling = !nextActive
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-dark/80 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative z-10 bg-dark2 border border-neon/20 rounded-2xl p-8 max-w-md w-full shadow-2xl">
        <h3 className="font-bebas text-2xl tracking-widest text-[#E8E8F0] mb-2">
          {isDisabling ? '確認下架課程' : '確認上架課程'}
        </h3>
        <p className="font-space text-sm text-[#E8E8F0]/50 mb-6 leading-relaxed">
          確定要{isDisabling ? '下架' : '上架'}「<span className="text-[#E8E8F0]/80">{course.name}</span>」嗎？<br />
          {isDisabling
            ? '下架後課程將不再顯示於前台，已解鎖的學員不受影響。'
            : '上架後課程將立即在前台顯示。'
          }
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

export default function CoursesClient({ initialCourses }) {
  const router = useRouter()
  const [search, setSearch]         = useState('')
  const [statusFilter, setStatus]   = useState('')
  const [page, setPage]             = useState(1)
  const [toggleTarget, setToggle]   = useState(null)
  const [toggling, setToggling]     = useState(false)

  const filtered = useMemo(() => {
    return initialCourses.filter((c) => {
      if (search) {
        const q = search.toLowerCase()
        if (!c.name.toLowerCase().includes(q) && !c.slug.includes(q)) return false
      }
      if (statusFilter === 'active'   && !c.isActive) return false
      if (statusFilter === 'inactive' &&  c.isActive) return false
      return true
    })
  }, [initialCourses, search, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage   = Math.min(page, totalPages)
  const paginated  = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
  const resetPage  = (setter) => (val) => { setter(val); setPage(1) }

  const handleToggle = async () => {
    if (!toggleTarget) return
    setToggling(true)
    try {
      await fetch(`/api/admin/courses/${toggleTarget.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !toggleTarget.isActive }),
      })
      router.refresh()
    } finally {
      setToggling(false)
      setToggle(null)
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
          onChange={(e) => resetPage(setSearch)(e.target.value)}
          placeholder="搜尋課程名稱或 slug..."
          className="flex-1 min-w-[200px] bg-dark3 border border-white/10 rounded-xl px-4 py-2 text-sm text-[#E8E8F0] placeholder-[#E8E8F0]/20 focus:outline-none focus:border-neon/30 transition-colors"
        />
        <select value={statusFilter} onChange={(e) => resetPage(setStatus)(e.target.value)} className={selectCls}>
          <option value="">全部狀態</option>
          <option value="active">上架中</option>
          <option value="inactive">已下架</option>
        </select>
        {(search || statusFilter) && (
          <span className="font-space text-[10px] text-[#E8E8F0]/30">{filtered.length} 筆結果</span>
        )}
      </div>

      {/* ── Table ───────────────────────────────────────── */}
      <div className="rounded-2xl border border-neon/20 bg-dark2 overflow-x-auto">
        <table className="w-full min-w-[820px]">
          <thead>
            <tr className="border-b border-white/5">
              {['課程名稱', '等級', '類型', '售價', '解鎖人數', '狀態', '建立日', '操作'].map((h) => (
                <th key={h} className="text-left font-space text-[10px] text-[#E8E8F0]/30 uppercase tracking-wider px-4 py-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginated.map((c) => (
              <tr
                key={c.id}
                className={`border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors ${!c.isActive ? 'opacity-50' : ''}`}
              >
                <td className="px-4 py-3 max-w-[220px]">
                  <p className="text-sm text-[#E8E8F0]/80 font-medium truncate">{c.name}</p>
                  <p className="font-space text-[10px] text-[#E8E8F0]/25 mt-0.5 truncate">{c.slug}</p>
                </td>

                <td className="px-4 py-3">
                  <span className={`font-space text-[9px] px-2 py-0.5 rounded-md uppercase ${LEVEL_CLS[c.level] ?? 'bg-white/5 text-[#E8E8F0]/40'}`}>
                    {LEVEL_LABEL[c.level] ?? c.level}
                  </span>
                </td>

                <td className="px-4 py-3">
                  <span className="font-space text-[10px] px-2 py-0.5 rounded bg-white/5 text-[#E8E8F0]/40">
                    {TYPE_LABEL[c.type] ?? c.type}
                  </span>
                </td>

                <td className="px-4 py-3 whitespace-nowrap">
                  <span className="font-space text-xs text-neon2">
                    NT${(c.price ?? 0).toLocaleString()}
                  </span>
                </td>

                <td className="px-4 py-3">
                  <span className="font-space text-xs text-[#E8E8F0]/50">
                    {c._count?.access ?? 0} 人
                  </span>
                </td>

                <td className="px-4 py-3">
                  <span className={`font-space text-[9px] px-2 py-0.5 rounded-md uppercase ${
                    c.isActive ? 'bg-neon/15 text-neon' : 'bg-white/5 text-[#E8E8F0]/30'
                  }`}>
                    {c.isActive ? '上架中' : '已下架'}
                  </span>
                </td>

                <td className="px-4 py-3 font-space text-[10px] text-[#E8E8F0]/25 whitespace-nowrap">
                  {new Date(c.createdAt).toLocaleDateString('zh-TW')}
                </td>

                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/admin/courses/${c.id}/edit`}
                      className="font-space text-[10px] px-3 py-1.5 rounded-lg border border-white/10 text-[#E8E8F0]/40 hover:border-neon/30 hover:text-neon transition-colors whitespace-nowrap"
                    >
                      編輯
                    </Link>
                    <button
                      onClick={() => setToggle(c)}
                      className={`font-space text-[10px] px-3 py-1.5 rounded-lg border transition-colors whitespace-nowrap ${
                        c.isActive
                          ? 'border-neon2/20 text-neon2/60 hover:border-neon2/50 hover:text-neon2'
                          : 'border-neon/20 text-neon/50 hover:border-neon/40 hover:text-neon'
                      }`}
                    >
                      {c.isActive ? '下架' : '上架'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!paginated.length && (
              <tr>
                <td colSpan={8} className="px-4 py-16 text-center font-space text-xs text-[#E8E8F0]/25">
                  沒有符合條件的課程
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
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              className="px-3 py-1.5 font-space text-xs border border-white/10 rounded-lg text-[#E8E8F0]/40 hover:border-neon/30 hover:text-neon disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >←</button>
            {pageNums.map((n) => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`w-8 h-8 font-space text-xs rounded-lg border transition-colors ${
                  n === safePage
                    ? 'border-neon/30 bg-neon/10 text-neon'
                    : 'border-white/10 text-[#E8E8F0]/40 hover:border-neon/20 hover:text-[#E8E8F0]/70'
                }`}
              >{n}</button>
            ))}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              className="px-3 py-1.5 font-space text-xs border border-white/10 rounded-lg text-[#E8E8F0]/40 hover:border-neon/30 hover:text-neon disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >→</button>
          </div>
        </div>
      )}

      {toggleTarget && (
        <ToggleModal
          course={toggleTarget}
          nextActive={!toggleTarget.isActive}
          onConfirm={handleToggle}
          onCancel={() => setToggle(null)}
          loading={toggling}
        />
      )}
    </>
  )
}
