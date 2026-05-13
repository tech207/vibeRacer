'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'

/* ── Shared constants ───────────────────────────────────────── */
const STATUS_CFG = {
  PENDING:   { label: '待付款', cls: 'bg-white/5 text-[#E8E8F0]/40' },
  PAID:      { label: '已付款', cls: 'bg-yellow/15 text-yellow' },
  SHIPPING:  { label: '配送中', cls: 'bg-blue-500/15 text-blue-400' },
  DONE:      { label: '已完成', cls: 'bg-neon/15 text-neon' },
  CANCELLED: { label: '已取消', cls: 'bg-red-500/15 text-red-400' },
}

const SOURCE_CFG = {
  PURCHASE: { label: '購買解鎖', cls: 'bg-neon2/10 text-neon2' },
  MANUAL:   { label: '手動解鎖', cls: 'bg-yellow/10 text-yellow' },
}

function getLevel(spending) {
  if (spending >= 30000) return { label: '金牌', cls: 'bg-yellow/15 text-yellow border-yellow/30' }
  if (spending >= 10000) return { label: '銀牌', cls: 'bg-white/10 text-[#E8E8F0]/60 border-white/20' }
  return                         { label: '銅牌', cls: 'bg-orange-500/15 text-orange-400 border-orange-500/30' }
}

const inp = (err) =>
  `w-full bg-dark3 border rounded-xl px-4 py-2.5 text-sm text-[#E8E8F0] placeholder-[#E8E8F0]/20 focus:outline-none transition-colors ${
    err ? 'border-red-500/50 focus:border-red-500/80' : 'border-white/10 focus:border-neon/40'
  }`
const lbl = 'block font-space text-[10px] text-[#E8E8F0]/40 uppercase tracking-wider mb-1.5'

function Toast({ toast }) {
  if (!toast) return null
  return (
    <div className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl font-space text-xs shadow-2xl border pointer-events-none ${
      toast.type === 'error'
        ? 'bg-red-500/20 border-red-500/30 text-red-400'
        : 'bg-neon/10 border-neon/20 text-neon'
    }`}>{toast.msg}</div>
  )
}

/* ── Unlock Course Modal ────────────────────────────────────── */
function UnlockModal({ userId, courses, onSuccess, onClose }) {
  const [courseId,   setCourseId]   = useState('')
  const [note,       setNote]       = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error,      setError]      = useState('')

  const submit = async () => {
    if (!courseId) { setError('請選擇課程'); return }
    setError('')
    setSubmitting(true)
    try {
      const res  = await fetch('/api/admin/courses/access', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ userId, courseId, note: note || null }),
      })
      const json = await res.json()
      if (!res.ok) { setError(json.error ?? '操作失敗'); return }
      onSuccess()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-dark/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-dark2 border border-neon/20 rounded-2xl p-8 max-w-md w-full shadow-2xl space-y-4">
        <h3 className="font-bebas text-2xl tracking-widest text-[#E8E8F0]">手動解鎖課程</h3>
        <div>
          <label className={lbl}>課程 *</label>
          <select value={courseId} onChange={(e) => setCourseId(e.target.value)} className={inp(false)}>
            <option value="">— 選擇課程 —</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className={lbl}>備註（選填）</label>
          <input value={note} onChange={(e) => setNote(e.target.value)}
            className={inp(false)} placeholder="e.g. 活動贈送..." />
        </div>
        {error && <p className="font-space text-xs text-red-400">{error}</p>}
        <div className="flex gap-3 justify-end pt-2">
          <button onClick={onClose} className="px-5 py-2 font-space text-xs text-[#E8E8F0]/40 border border-white/10 rounded-xl hover:border-white/20 hover:text-[#E8E8F0]/70 transition-colors">取消</button>
          <button onClick={submit} disabled={submitting}
            className="px-5 py-2 font-space text-xs bg-neon text-dark font-bold tracking-wider rounded-xl hover:bg-neon/90 disabled:opacity-50 transition-colors flex items-center gap-2">
            {submitting && <span className="w-3 h-3 border-2 border-dark/30 border-t-dark rounded-full animate-spin" />}
            確認解鎖
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Adjust Points Modal ────────────────────────────────────── */
function PointsModal({ userId, currentPoints, onSuccess, onClose }) {
  const [delta,   setDelta]   = useState('')
  const [reason,  setReason]  = useState('')
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  const deltaNum  = parseInt(delta, 10) || 0
  const newPoints = currentPoints + deltaNum

  const submit = async () => {
    if (!delta || deltaNum === 0) { setError('請輸入非零整數'); return }
    if (newPoints < 0)            { setError('點數不足，無法扣除'); return }
    setError('')
    setLoading(true)
    try {
      const res  = await fetch(`/api/admin/users/${userId}/points`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ delta: deltaNum, reason }),
      })
      const json = await res.json()
      if (!res.ok) { setError(json.error ?? '操作失敗'); return }
      onSuccess(json.points)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-dark/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-dark2 border border-neon/20 rounded-2xl p-8 max-w-md w-full shadow-2xl space-y-4">
        <h3 className="font-bebas text-2xl tracking-widest text-[#E8E8F0]">調整點數</h3>

        <div className="rounded-xl bg-dark3 border border-white/5 px-4 py-3 flex items-center justify-between">
          <span className="font-space text-xs text-[#E8E8F0]/40">目前點數</span>
          <span className="font-bebas text-2xl tracking-widest text-neon2">{currentPoints.toLocaleString()}</span>
        </div>

        <div>
          <label className={lbl}>調整數量（正數增加、負數扣除）</label>
          <input
            type="number"
            value={delta}
            onChange={(e) => setDelta(e.target.value)}
            className={inp(false)}
            placeholder="e.g. 100 或 -50"
          />
          {deltaNum !== 0 && (
            <p className={`font-space text-[10px] mt-1 ${newPoints < 0 ? 'text-red-400' : 'text-neon'}`}>
              調整後：{newPoints.toLocaleString()} 點
              {deltaNum > 0 ? ` (+${deltaNum})` : ` (${deltaNum})`}
            </p>
          )}
        </div>

        <div>
          <label className={lbl}>原因備註（選填）</label>
          <input value={reason} onChange={(e) => setReason(e.target.value)}
            className={inp(false)} placeholder="e.g. 活動獎勵、客服補發..." />
        </div>

        {error && <p className="font-space text-xs text-red-400">{error}</p>}

        <div className="flex gap-3 justify-end pt-2">
          <button onClick={onClose} className="px-5 py-2 font-space text-xs text-[#E8E8F0]/40 border border-white/10 rounded-xl hover:border-white/20 hover:text-[#E8E8F0]/70 transition-colors">取消</button>
          <button onClick={submit} disabled={loading || newPoints < 0}
            className="px-5 py-2 font-space text-xs bg-neon text-dark font-bold tracking-wider rounded-xl hover:bg-neon/90 disabled:opacity-50 transition-colors flex items-center gap-2">
            {loading && <span className="w-3 h-3 border-2 border-dark/30 border-t-dark rounded-full animate-spin" />}
            確認調整
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Disable Account Modal ──────────────────────────────────── */
function DisableModal({ user, onConfirm, onCancel, loading }) {
  const isDisabling = user.isActive
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-dark/80 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative z-10 bg-dark2 border border-neon/20 rounded-2xl p-8 max-w-md w-full shadow-2xl">
        <h3 className="font-bebas text-2xl tracking-widest text-[#E8E8F0] mb-2">
          {isDisabling ? '確認停用帳號' : '確認啟用帳號'}
        </h3>
        <p className="font-space text-sm text-[#E8E8F0]/50 mb-2 leading-relaxed">
          確定要{isDisabling ? '停用' : '啟用'}「<span className="text-[#E8E8F0]/80">{user.email}</span>」嗎？
        </p>
        {isDisabling && (
          <ul className="font-space text-[10px] text-[#E8E8F0]/30 list-disc list-inside space-y-1 mb-6">
            <li>用戶將無法登入帳號</li>
            <li>訂單與課程記錄不受影響</li>
            <li>可隨時重新啟用</li>
          </ul>
        )}
        <div className="flex gap-3 justify-end mt-6">
          <button onClick={onCancel} className="px-5 py-2 font-space text-xs text-[#E8E8F0]/40 border border-white/10 rounded-xl hover:border-white/20 hover:text-[#E8E8F0]/70 transition-colors">取消</button>
          <button onClick={onConfirm} disabled={loading}
            className={`px-5 py-2 font-space text-xs border rounded-xl disabled:opacity-50 transition-colors flex items-center gap-2 ${
              isDisabling
                ? 'bg-red-500/15 text-red-400 border-red-500/30 hover:bg-red-500/25'
                : 'bg-neon/10 text-neon border-neon/30 hover:bg-neon/20'
            }`}>
            {loading && <span className="w-3 h-3 border-2 border-current/30 border-t-current rounded-full animate-spin" />}
            {isDisabling ? '確認停用' : '確認啟用'}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Orders Tab ─────────────────────────────────────────────── */
function OrdersTab({ orders }) {
  if (!orders.length) return (
    <div className="py-16 text-center">
      <p className="text-3xl mb-2">📦</p>
      <p className="font-space text-xs text-[#E8E8F0]/30">尚無訂單記錄</p>
    </div>
  )

  return (
    <div className="rounded-2xl border border-white/5 bg-dark2 overflow-x-auto">
      <table className="w-full min-w-[600px]">
        <thead>
          <tr className="border-b border-white/5">
            {['訂單編號', '商品', '狀態', '金額', '日期'].map((h) => (
              <th key={h} className="text-left font-space text-[10px] text-[#E8E8F0]/30 uppercase tracking-wider px-5 py-3">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => {
            const cfg   = STATUS_CFG[o.status] ?? STATUS_CFG.PENDING
            const names = o.items.map((i) => i.product?.name ?? i.course?.name ?? '').filter(Boolean)
            return (
              <tr key={o.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors">
                <td className="px-5 py-3.5 font-space text-[10px] text-[#E8E8F0]/40">
                  #{o.id.slice(-8).toUpperCase()}
                </td>
                <td className="px-5 py-3.5 max-w-[180px]">
                  <p className="text-sm text-[#E8E8F0]/70 truncate">{names.join('、') || '—'}</p>
                  <p className="font-space text-[10px] text-[#E8E8F0]/25 mt-0.5">{o.items.length} 項商品</p>
                </td>
                <td className="px-5 py-3.5">
                  <span className={`font-space text-[9px] px-2 py-0.5 rounded-md uppercase ${cfg.cls}`}>{cfg.label}</span>
                </td>
                <td className="px-5 py-3.5 font-space text-xs text-neon2 whitespace-nowrap">
                  NT${o.total.toLocaleString()}
                </td>
                <td className="px-5 py-3.5 font-space text-[10px] text-[#E8E8F0]/25 whitespace-nowrap">
                  {new Date(o.createdAt).toLocaleDateString('zh-TW')}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/* ── Courses Tab ────────────────────────────────────────────── */
function CoursesTab({ courseAccess }) {
  if (!courseAccess.length) return (
    <div className="py-16 text-center">
      <p className="text-3xl mb-2">🎓</p>
      <p className="font-space text-xs text-[#E8E8F0]/30">尚未解鎖任何課程</p>
    </div>
  )

  return (
    <div className="space-y-3">
      {courseAccess.map((ca) => {
        const src = SOURCE_CFG[ca.source] ?? SOURCE_CFG.PURCHASE
        return (
          <div key={ca.id} className="rounded-2xl border border-white/5 bg-dark2 p-5 flex items-center gap-5">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <p className="text-sm text-[#E8E8F0]/80 font-medium truncate">{ca.course?.name ?? '—'}</p>
                <span className={`font-space text-[9px] px-2 py-0.5 rounded-md uppercase shrink-0 ${src.cls}`}>{src.label}</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-neon rounded-full" style={{ width: `${ca.progress ?? 0}%` }} />
                </div>
                <span className="font-space text-[10px] text-neon shrink-0">{ca.progress ?? 0}%</span>
              </div>
              {ca.note && (
                <p className="font-space text-[10px] text-[#E8E8F0]/30 mt-1.5">{ca.note}</p>
              )}
            </div>
            <div className="text-right shrink-0">
              <p className="font-space text-[10px] text-[#E8E8F0]/25">
                {new Date(ca.unlockedAt).toLocaleDateString('zh-TW')}
              </p>
              <p className="font-space text-[9px] text-[#E8E8F0]/15 mt-0.5">解鎖日</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ── Main Component ─────────────────────────────────────────── */
export default function UserDetailClient({ user: initialUser, orders, courseAccess, allCourses, totalSpending }) {
  const router = useRouter()

  const [user,         setUser]        = useState(initialUser)
  const [activeTab,    setActiveTab]   = useState('orders')
  const [showUnlock,   setShowUnlock]  = useState(false)
  const [showPoints,   setShowPoints]  = useState(false)
  const [showDisable,  setShowDisable] = useState(false)
  const [disabling,    setDisabling]   = useState(false)
  const [toast,        setToast]       = useState(null)

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const handleToggleActive = async () => {
    setDisabling(true)
    try {
      const res  = await fetch(`/api/admin/users/${user.id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ isActive: !user.isActive }),
      })
      const json = await res.json()
      if (!res.ok) { showToast(json.error ?? '操作失敗', 'error'); return }
      setUser((u) => ({ ...u, isActive: !u.isActive }))
      showToast(user.isActive ? '帳號已停用' : '帳號已啟用')
      router.refresh()
    } finally {
      setDisabling(false)
      setShowDisable(false)
    }
  }

  const lv = getLevel(totalSpending)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

      {/* ── Left: info + tabs ────────────────────────── */}
      <div className="lg:col-span-2 space-y-6">

        {/* User info card */}
        <div className="rounded-2xl border border-white/5 bg-dark2 p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-full bg-neon2/15 border border-neon2/20 flex items-center justify-center shrink-0">
              <span className="font-bebas text-2xl text-neon2">
                {(user.name || user.email || '?')[0].toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-lg font-semibold text-[#E8E8F0]">{user.name ?? '未設定名稱'}</p>
                <span className={`font-space text-[9px] px-2 py-0.5 rounded-full border ${lv.cls}`}>
                  {lv.label}會員
                </span>
                {!user.isActive && (
                  <span className="font-space text-[9px] px-2 py-0.5 rounded-md bg-red-500/15 text-red-400">已停用</span>
                )}
              </div>
              <p className="font-space text-xs text-[#E8E8F0]/40 mt-0.5">{user.email}</p>
            </div>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: '累積消費',  value: `NT$${totalSpending.toLocaleString()}`, cls: 'text-neon2' },
              { label: '訂單數',    value: orders.length,                          cls: 'text-[#E8E8F0]/70' },
              { label: '點數',      value: user.points.toLocaleString(),           cls: 'text-yellow' },
              { label: '解鎖課程',  value: courseAccess.length,                    cls: 'text-neon' },
            ].map(({ label, value, cls }) => (
              <div key={label} className="rounded-xl bg-dark3 border border-white/5 p-3 text-center">
                <p className={`font-bebas text-2xl tracking-widest ${cls}`}>{value}</p>
                <p className="font-space text-[9px] text-[#E8E8F0]/30 mt-0.5">{label}</p>
              </div>
            ))}
          </dl>

          <div className="mt-4 pt-4 border-t border-white/5 grid grid-cols-2 gap-x-6 gap-y-2">
            <div className="flex justify-between">
              <span className="font-space text-[10px] text-[#E8E8F0]/30">加入時間</span>
              <span className="font-space text-[10px] text-[#E8E8F0]/50">
                {new Date(user.createdAt).toLocaleDateString('zh-TW')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="font-space text-[10px] text-[#E8E8F0]/30">帳號角色</span>
              <span className={`font-space text-[10px] ${user.role === 'ADMIN' ? 'text-neon' : 'text-[#E8E8F0]/50'}`}>
                {user.role === 'ADMIN' ? 'Admin' : '一般會員'}
              </span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="space-y-4">
          <div className="flex items-center gap-1 border-b border-white/5">
            {[
              { key: 'orders',  label: `訂單記錄（${orders.length}）` },
              { key: 'courses', label: `已解鎖課程（${courseAccess.length}）` },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`px-5 py-3 font-space text-xs tracking-wider transition-colors border-b-2 -mb-px ${
                  activeTab === key
                    ? 'text-neon border-neon'
                    : 'text-[#E8E8F0]/40 border-transparent hover:text-[#E8E8F0]/60'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {activeTab === 'orders'  && <OrdersTab  orders={orders} />}
          {activeTab === 'courses' && <CoursesTab courseAccess={courseAccess} />}
        </div>
      </div>

      {/* ── Right: actions ───────────────────────────── */}
      <div className="space-y-3">
        <div className="rounded-2xl border border-white/5 bg-dark2 p-5 space-y-3">
          <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0]">操作</h2>

          <button
            onClick={() => setShowUnlock(true)}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-white/10 text-[#E8E8F0]/60 hover:border-neon/30 hover:text-neon hover:bg-neon/5 transition-all text-left"
          >
            <span className="text-lg">🎓</span>
            <div>
              <p className="font-space text-xs">手動解鎖課程</p>
              <p className="font-space text-[10px] text-[#E8E8F0]/25 mt-0.5">為此用戶解鎖指定課程</p>
            </div>
          </button>

          <button
            onClick={() => setShowPoints(true)}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-white/10 text-[#E8E8F0]/60 hover:border-yellow/30 hover:text-yellow hover:bg-yellow/5 transition-all text-left"
          >
            <span className="text-lg">⭐</span>
            <div>
              <p className="font-space text-xs">調整點數</p>
              <p className="font-space text-[10px] text-[#E8E8F0]/25 mt-0.5">目前 {user.points.toLocaleString()} 點</p>
            </div>
          </button>

          <div className="h-px bg-white/5" />

          <button
            onClick={() => setShowDisable(true)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left ${
              user.isActive
                ? 'border-red-500/20 text-red-400/50 hover:border-red-500/40 hover:text-red-400 hover:bg-red-500/5'
                : 'border-neon/20 text-neon/50 hover:border-neon/40 hover:text-neon hover:bg-neon/5'
            }`}
          >
            <span className="text-lg">{user.isActive ? '🔒' : '🔓'}</span>
            <div>
              <p className="font-space text-xs">{user.isActive ? '停用帳號' : '啟用帳號'}</p>
              <p className="font-space text-[10px] text-[#E8E8F0]/25 mt-0.5">
                {user.isActive ? '用戶將無法登入' : '恢復用戶登入權限'}
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* ── Modals ──────────────────────────────────────────── */}
      {showUnlock && (
        <UnlockModal
          userId={user.id}
          courses={allCourses}
          onSuccess={() => { setShowUnlock(false); showToast('課程已解鎖'); router.refresh() }}
          onClose={() => setShowUnlock(false)}
        />
      )}

      {showPoints && (
        <PointsModal
          userId={user.id}
          currentPoints={user.points}
          onSuccess={(newPoints) => {
            setUser((u) => ({ ...u, points: newPoints }))
            setShowPoints(false)
            showToast('點數已調整')
          }}
          onClose={() => setShowPoints(false)}
        />
      )}

      {showDisable && (
        <DisableModal
          user={user}
          onConfirm={handleToggleActive}
          onCancel={() => setShowDisable(false)}
          loading={disabling}
        />
      )}

      <Toast toast={toast} />
    </div>
  )
}
