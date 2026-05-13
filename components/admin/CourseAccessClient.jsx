'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'

const SOURCE_LABEL = { PURCHASE: '購買解鎖', MANUAL: '手動解鎖' }
const SOURCE_CLS   = {
  PURCHASE: 'bg-neon2/10 text-neon2',
  MANUAL:   'bg-yellow/10 text-yellow',
}

/* ── User autocomplete hook ──────────────────────────────── */
function useUserSearch(query) {
  const [results, setResults]   = useState([])
  const [loading, setLoading]   = useState(false)
  const abortRef                = useRef(null)

  useEffect(() => {
    if (!query || query.length < 2) { setResults([]); return }
    abortRef.current?.abort()
    const ctrl = new AbortController()
    abortRef.current = ctrl
    setLoading(true)
    fetch(`/api/admin/users?q=${encodeURIComponent(query)}`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((data) => { setResults(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => setLoading(false))
    return () => ctrl.abort()
  }, [query])

  return { results, loading }
}

/* ── Manual Unlock Modal ─────────────────────────────────── */
function UnlockModal({ courses, onSuccess, onClose }) {
  const router = useRouter()
  const [emailQuery, setEmailQuery] = useState('')
  const [selectedUser, setSelectedUser] = useState(null)
  const [courseId, setCourseId]     = useState('')
  const [note, setNote]             = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError]           = useState('')
  const [dropOpen, setDropOpen]     = useState(false)
  const dropRef                     = useRef(null)

  const { results: userResults, loading: userLoading } = useUserSearch(emailQuery)

  useEffect(() => {
    function handleClick(e) {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const selectUser = (u) => {
    setSelectedUser(u)
    setEmailQuery(u.email)
    setDropOpen(false)
  }

  const handleSubmit = async () => {
    if (!selectedUser) { setError('請選擇用戶'); return }
    if (!courseId)      { setError('請選擇課程'); return }
    setError('')
    setSubmitting(true)
    try {
      const res = await fetch('/api/admin/courses/access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: selectedUser.id, courseId, note: note || null }),
      })
      const json = await res.json()
      if (!res.ok) { setError(json.error ?? '操作失敗'); return }
      onSuccess()
      router.refresh()
    } finally {
      setSubmitting(false)
    }
  }

  const input = 'w-full bg-dark3 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-[#E8E8F0] placeholder-[#E8E8F0]/20 focus:outline-none focus:border-neon/30 transition-colors'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-dark/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-dark2 border border-neon/20 rounded-2xl p-8 max-w-md w-full shadow-2xl space-y-5">
        <h3 className="font-bebas text-2xl tracking-widest text-[#E8E8F0]">手動解鎖課程</h3>

        {/* User autocomplete */}
        <div>
          <label className="block font-space text-[10px] text-[#E8E8F0]/40 uppercase tracking-wider mb-1.5">
            用戶 Email *
          </label>
          <div className="relative" ref={dropRef}>
            <input
              value={emailQuery}
              onChange={(e) => {
                setEmailQuery(e.target.value)
                setSelectedUser(null)
                setDropOpen(true)
              }}
              onFocus={() => emailQuery.length >= 2 && setDropOpen(true)}
              placeholder="輸入 email 搜尋..."
              className={input}
              autoComplete="off"
            />
            {dropOpen && (emailQuery.length >= 2) && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-dark2 border border-white/10 rounded-xl overflow-hidden shadow-2xl z-10">
                {userLoading && (
                  <p className="font-space text-xs text-[#E8E8F0]/30 px-4 py-3">搜尋中...</p>
                )}
                {!userLoading && userResults.length === 0 && (
                  <p className="font-space text-xs text-[#E8E8F0]/30 px-4 py-3">無符合用戶</p>
                )}
                {userResults.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => selectUser(u)}
                    className="w-full text-left px-4 py-2.5 hover:bg-white/[0.04] transition-colors border-b border-white/5 last:border-0"
                  >
                    <p className="text-sm text-[#E8E8F0]/80">{u.email}</p>
                    {u.name && <p className="font-space text-[10px] text-[#E8E8F0]/30">{u.name}</p>}
                  </button>
                ))}
              </div>
            )}
          </div>
          {selectedUser && (
            <p className="font-space text-[10px] text-neon mt-1">✓ {selectedUser.name ?? selectedUser.email}</p>
          )}
        </div>

        {/* Course select */}
        <div>
          <label className="block font-space text-[10px] text-[#E8E8F0]/40 uppercase tracking-wider mb-1.5">
            課程 *
          </label>
          <select
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className={input}
          >
            <option value="">— 選擇課程 —</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Note */}
        <div>
          <label className="block font-space text-[10px] text-[#E8E8F0]/40 uppercase tracking-wider mb-1.5">
            備註（選填）
          </label>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. 活動贈送、客服補發..."
            className={input}
          />
        </div>

        {error && <p className="font-space text-xs text-red-400">{error}</p>}

        <div className="flex gap-3 justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 font-space text-xs text-[#E8E8F0]/40 border border-white/10 rounded-xl hover:border-white/20 hover:text-[#E8E8F0]/70 transition-colors"
          >
            取消
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="px-5 py-2 font-space text-xs bg-neon text-dark font-bold tracking-wider rounded-xl hover:bg-neon/90 disabled:opacity-50 transition-colors flex items-center gap-2"
          >
            {submitting && <span className="w-3 h-3 border-2 border-dark/30 border-t-dark rounded-full animate-spin" />}
            確認解鎖
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Revoke Confirm Modal ────────────────────────────────── */
function RevokeModal({ record, onConfirm, onCancel, loading }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-dark/80 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative z-10 bg-dark2 border border-neon/20 rounded-2xl p-8 max-w-md w-full shadow-2xl">
        <h3 className="font-bebas text-2xl tracking-widest text-[#E8E8F0] mb-2">確認撤銷解鎖</h3>
        <p className="font-space text-sm text-[#E8E8F0]/50 mb-6 leading-relaxed">
          確定要撤銷「<span className="text-[#E8E8F0]/80">{record.user?.email}</span>」<br />
          對課程「<span className="text-[#E8E8F0]/80">{record.course?.name}</span>」的存取權限嗎？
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
            className="px-5 py-2 font-space text-xs bg-red-500/15 text-red-400 border border-red-500/30 rounded-xl hover:bg-red-500/25 disabled:opacity-50 transition-colors flex items-center gap-2"
          >
            {loading && <span className="w-3 h-3 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />}
            確認撤銷
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Main Component ──────────────────────────────────────── */
const selectCls = 'bg-dark3 border border-white/10 rounded-xl px-3 py-2 text-xs font-space text-[#E8E8F0]/60 focus:outline-none focus:border-neon/30 transition-colors'

export default function CourseAccessClient({ initialRecords, courses }) {
  const router = useRouter()

  const [search, setSearch]         = useState('')
  const [courseFilter, setCourse]   = useState('')
  const [dateFrom, setDateFrom]     = useState('')
  const [dateTo, setDateTo]         = useState('')
  const [records, setRecords]       = useState(initialRecords)
  const [fetching, setFetching]     = useState(false)

  const [showUnlock, setShowUnlock] = useState(false)
  const [revokeTarget, setRevoke]   = useState(null)
  const [revoking, setRevoking]     = useState(false)

  const fetchRecords = useCallback(async (q, cId, from, to) => {
    setFetching(true)
    const params = new URLSearchParams()
    if (q)    params.set('q', q)
    if (cId)  params.set('courseId', cId)
    if (from) params.set('dateFrom', from)
    if (to)   params.set('dateTo', to)
    try {
      const res  = await fetch(`/api/admin/courses/access?${params}`)
      const data = await res.json()
      setRecords(Array.isArray(data) ? data : [])
    } finally {
      setFetching(false)
    }
  }, [])

  const applyFilters = () => fetchRecords(search, courseFilter, dateFrom, dateTo)

  const clearFilters = () => {
    setSearch(''); setCourse(''); setDateFrom(''); setDateTo('')
    fetchRecords('', '', '', '')
  }

  const handleRevoke = async () => {
    if (!revokeTarget) return
    setRevoking(true)
    try {
      await fetch(`/api/admin/courses/access/${revokeTarget.id}`, { method: 'DELETE' })
      setRecords((prev) => prev.filter((r) => r.id !== revokeTarget.id))
      router.refresh()
    } finally {
      setRevoking(false)
      setRevoke(null)
    }
  }

  const hasFilters = search || courseFilter || dateFrom || dateTo

  return (
    <>
      {/* ── Filter bar ──────────────────────────────────── */}
      <div className="rounded-2xl border border-white/5 bg-dark2 p-4">
        <div className="flex flex-wrap gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
            placeholder="搜尋 Email..."
            className="flex-1 min-w-[160px] bg-dark3 border border-white/10 rounded-xl px-4 py-2 text-sm text-[#E8E8F0] placeholder-[#E8E8F0]/20 focus:outline-none focus:border-neon/30 transition-colors"
          />

          <select value={courseFilter} onChange={(e) => setCourse(e.target.value)} className={selectCls}>
            <option value="">全部課程</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className={`${selectCls} w-36`}
            title="解鎖日期起"
          />
          <span className="self-center font-space text-[10px] text-[#E8E8F0]/30">—</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className={`${selectCls} w-36`}
            title="解鎖日期迄"
          />

          <button
            onClick={applyFilters}
            disabled={fetching}
            className="px-4 py-2 font-space text-xs bg-neon/10 text-neon border border-neon/20 rounded-xl hover:bg-neon/20 disabled:opacity-50 transition-colors"
          >
            {fetching ? '搜尋中...' : '搜尋'}
          </button>

          {hasFilters && (
            <button
              onClick={clearFilters}
              className="px-4 py-2 font-space text-xs text-[#E8E8F0]/30 border border-white/10 rounded-xl hover:border-white/20 hover:text-[#E8E8F0]/50 transition-colors"
            >
              清除
            </button>
          )}
        </div>
        <p className="font-space text-[10px] text-[#E8E8F0]/25 mt-2">共 {records.length} 筆解鎖紀錄</p>
      </div>

      {/* ── Table ───────────────────────────────────────── */}
      <div className="rounded-2xl border border-neon/20 bg-dark2 overflow-x-auto">
        <table className="w-full min-w-[760px]">
          <thead>
            <tr className="border-b border-white/5">
              {['用戶', '課程', '來源', '解鎖日期', '進度', '備註', '操作'].map((h) => (
                <th key={h} className="text-left font-space text-[10px] text-[#E8E8F0]/30 uppercase tracking-wider px-4 py-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors">
                <td className="px-4 py-3 max-w-[180px]">
                  <p className="text-sm text-[#E8E8F0]/80 truncate">{r.user?.email}</p>
                  {r.user?.name && (
                    <p className="font-space text-[10px] text-[#E8E8F0]/25 truncate">{r.user.name}</p>
                  )}
                </td>

                <td className="px-4 py-3 max-w-[180px]">
                  <p className="text-sm text-[#E8E8F0]/70 truncate">{r.course?.name}</p>
                </td>

                <td className="px-4 py-3">
                  <span className={`font-space text-[9px] px-2 py-0.5 rounded-md uppercase ${SOURCE_CLS[r.source] ?? 'bg-white/5 text-[#E8E8F0]/30'}`}>
                    {SOURCE_LABEL[r.source] ?? r.source}
                  </span>
                </td>

                <td className="px-4 py-3 font-space text-[10px] text-[#E8E8F0]/40 whitespace-nowrap">
                  {new Date(r.unlockedAt).toLocaleDateString('zh-TW')}
                </td>

                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-16 h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-neon rounded-full transition-all"
                        style={{ width: `${r.progress ?? 0}%` }}
                      />
                    </div>
                    <span className="font-space text-[10px] text-[#E8E8F0]/30">{r.progress ?? 0}%</span>
                  </div>
                </td>

                <td className="px-4 py-3 max-w-[140px]">
                  <p className="font-space text-[10px] text-[#E8E8F0]/35 truncate">{r.note ?? '—'}</p>
                </td>

                <td className="px-4 py-3">
                  <button
                    onClick={() => setRevoke(r)}
                    className="font-space text-[10px] px-3 py-1.5 rounded-lg border border-red-500/20 text-red-400/50 hover:border-red-500/40 hover:text-red-400 transition-colors whitespace-nowrap"
                  >
                    撤銷
                  </button>
                </td>
              </tr>
            ))}
            {records.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-16 text-center font-space text-xs text-[#E8E8F0]/25">
                  {fetching ? '載入中...' : '沒有符合條件的解鎖紀錄'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ── Modals ──────────────────────────────────────── */}
      {showUnlock && (
        <UnlockModal
          courses={courses}
          onSuccess={() => { setShowUnlock(false); fetchRecords(search, courseFilter, dateFrom, dateTo) }}
          onClose={() => setShowUnlock(false)}
        />
      )}

      {revokeTarget && (
        <RevokeModal
          record={revokeTarget}
          onConfirm={handleRevoke}
          onCancel={() => setRevoke(null)}
          loading={revoking}
        />
      )}

      {/* Floating unlock button */}
      <div className="fixed bottom-8 right-8 z-40">
        <button
          onClick={() => setShowUnlock(true)}
          className="flex items-center gap-2 px-5 py-3 bg-neon text-dark font-space text-xs font-bold tracking-wider rounded-2xl shadow-[0_0_20px_rgba(57,255,20,0.3)] hover:bg-neon/90 transition-all hover:shadow-[0_0_30px_rgba(57,255,20,0.4)]"
        >
          <span className="text-base leading-none">＋</span>
          手動解鎖
        </button>
      </div>
    </>
  )
}
