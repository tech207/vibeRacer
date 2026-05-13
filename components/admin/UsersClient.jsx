'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'

const PAGE_SIZE = 20

function getLevel(spending) {
  if (spending >= 30000) return { label: '金牌', cls: 'bg-yellow/15 text-yellow',        key: 'GOLD'   }
  if (spending >= 10000) return { label: '銀牌', cls: 'bg-white/10 text-[#E8E8F0]/60',  key: 'SILVER' }
  return                         { label: '銅牌', cls: 'bg-orange-500/15 text-orange-400', key: 'BRONZE' }
}

const selectCls = 'bg-dark3 border border-white/10 rounded-xl px-3 py-2 text-xs font-space text-[#E8E8F0]/60 focus:outline-none focus:border-neon/30 transition-colors'

export default function UsersClient({ initialUsers }) {
  const [search, setSearch]     = useState('')
  const [levelFilter, setLevel] = useState('')
  const [page, setPage]         = useState(1)

  const filtered = useMemo(() => {
    return initialUsers.filter((u) => {
      if (search) {
        const q = search.toLowerCase()
        const matchEmail = u.email.toLowerCase().includes(q)
        const matchName  = u.name?.toLowerCase().includes(q)
        if (!matchEmail && !matchName) return false
      }
      if (levelFilter) {
        const lv = getLevel(u.totalSpending)
        if (lv.key !== levelFilter) return false
      }
      return true
    })
  }, [initialUsers, search, levelFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage   = Math.min(page, totalPages)
  const paginated  = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
  const resetPage  = (setter) => (val) => { setter(val); setPage(1) }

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
          placeholder="搜尋 Email 或姓名..."
          className="flex-1 min-w-[200px] bg-dark3 border border-white/10 rounded-xl px-4 py-2 text-sm text-[#E8E8F0] placeholder-[#E8E8F0]/20 focus:outline-none focus:border-neon/30 transition-colors"
        />
        <select value={levelFilter} onChange={(e) => resetPage(setLevel)(e.target.value)} className={selectCls}>
          <option value="">全部等級</option>
          <option value="GOLD">金牌</option>
          <option value="SILVER">銀牌</option>
          <option value="BRONZE">銅牌</option>
        </select>
        {(search || levelFilter) && (
          <span className="font-space text-[10px] text-[#E8E8F0]/30">{filtered.length} 筆結果</span>
        )}
      </div>

      {/* ── Table ───────────────────────────────────────── */}
      <div className="rounded-2xl border border-neon/20 bg-dark2 overflow-x-auto">
        <table className="w-full min-w-[780px]">
          <thead>
            <tr className="border-b border-white/5">
              {['Email', '姓名', '等級', '訂單數', '累積消費', '點數', '狀態', '加入時間', '操作'].map((h) => (
                <th key={h} className="text-left font-space text-[10px] text-[#E8E8F0]/30 uppercase tracking-wider px-4 py-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginated.map((u) => {
              const lv = getLevel(u.totalSpending)
              return (
                <tr
                  key={u.id}
                  className={`border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors ${!u.isActive ? 'opacity-50' : ''}`}
                >
                  <td className="px-4 py-3 max-w-[200px]">
                    <p className="font-space text-xs text-[#E8E8F0]/70 truncate">{u.email}</p>
                  </td>

                  <td className="px-4 py-3 max-w-[120px]">
                    <p className="text-sm text-[#E8E8F0]/60 truncate">{u.name ?? '—'}</p>
                  </td>

                  <td className="px-4 py-3">
                    <span className={`font-space text-[9px] px-2 py-0.5 rounded-md uppercase ${lv.cls}`}>
                      {lv.label}
                    </span>
                  </td>

                  <td className="px-4 py-3 font-space text-xs text-[#E8E8F0]/50">
                    {u._count?.orders ?? 0}
                  </td>

                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="font-space text-xs text-neon2">
                      NT${u.totalSpending.toLocaleString()}
                    </span>
                  </td>

                  <td className="px-4 py-3 font-space text-xs text-[#E8E8F0]/40">
                    {u.points.toLocaleString()}
                  </td>

                  <td className="px-4 py-3">
                    <span className={`font-space text-[9px] px-2 py-0.5 rounded-md uppercase ${
                      u.isActive ? 'bg-neon/15 text-neon' : 'bg-red-500/15 text-red-400'
                    }`}>
                      {u.isActive ? '正常' : '已停用'}
                    </span>
                  </td>

                  <td className="px-4 py-3 font-space text-[10px] text-[#E8E8F0]/25 whitespace-nowrap">
                    {new Date(u.createdAt).toLocaleDateString('zh-TW')}
                  </td>

                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/users/${u.id}`}
                      className="font-space text-[10px] px-3 py-1.5 rounded-lg border border-white/10 text-[#E8E8F0]/40 hover:border-neon/30 hover:text-neon transition-colors whitespace-nowrap"
                    >
                      查看
                    </Link>
                  </td>
                </tr>
              )
            })}
            {!paginated.length && (
              <tr>
                <td colSpan={9} className="px-4 py-16 text-center font-space text-xs text-[#E8E8F0]/25">
                  沒有符合條件的用戶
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
    </>
  )
}
