'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

/* ── Shared helpers ─────────────────────────────────────────── */
const inp = (err) =>
  `w-full bg-dark3 border rounded-xl px-4 py-2.5 text-sm text-[#E8E8F0] placeholder-[#E8E8F0]/20 focus:outline-none transition-colors ${
    err ? 'border-red-500/50 focus:border-red-500/80' : 'border-white/10 focus:border-neon/40'
  }`
const lbl  = 'block font-space text-[10px] text-[#E8E8F0]/40 uppercase tracking-wider mb-1.5'
const errC = 'font-space text-[10px] text-red-400 mt-1'

function Toast({ toast }) {
  if (!toast) return null
  return (
    <div className={`fixed bottom-6 right-6 z-50 px-5 py-3 rounded-xl font-space text-xs shadow-2xl border pointer-events-none ${
      toast.type === 'error'
        ? 'bg-red-500/20 border-red-500/30 text-red-400'
        : 'bg-neon/10 border-neon/20 text-neon'
    }`}>
      {toast.msg}
    </div>
  )
}

function Toggle({ checked, onChange, label, hint }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex items-start gap-4 group w-full text-left">
      <div className={`w-11 h-6 rounded-full transition-colors duration-200 relative shrink-0 mt-0.5 ${checked ? 'bg-neon' : 'bg-white/10'}`}>
        <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-dark shadow-md transition-all duration-200 ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </div>
      <div>
        <p className={`font-space text-sm transition-colors ${checked ? 'text-[#E8E8F0]/80' : 'text-[#E8E8F0]/40'}`}>{label}</p>
        {hint && <p className="font-space text-[10px] text-[#E8E8F0]/25 mt-0.5">{hint}</p>}
      </div>
    </button>
  )
}

/* ── Tab 1: 網站設定 ────────────────────────────────────────── */
function SiteTab({ config }) {
  const [freeShipping, setFreeShipping] = useState(config.freeShippingThreshold ?? 3000)
  const [shippingFee,  setShippingFee]  = useState(config.shippingFee           ?? 120)
  const [marquee,      setMarquee]      = useState(config.marqueeText            ?? '')
  const [saving,       setSaving]       = useState(false)
  const [toast,        setToast]        = useState(null)

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const save = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          freeShippingThreshold: Number(freeShipping),
          shippingFee:           Number(shippingFee),
          marqueeText:           marquee,
        }),
      })
      const json = await res.json()
      if (!res.ok) { showToast(json.error ?? '儲存失敗', 'error'); return }
      showToast('設定已儲存')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5 max-w-2xl">
      <section className="rounded-2xl border border-white/5 bg-dark2 p-6 space-y-5">
        <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0]">物流費用</h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={lbl}>免運門檻</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-space text-[10px] text-[#E8E8F0]/25 pointer-events-none">NT$</span>
              <input
                type="number" min={0}
                value={freeShipping}
                onChange={(e) => setFreeShipping(e.target.value)}
                className={`${inp(false)} pl-10`}
                placeholder="3000"
              />
            </div>
            <p className="font-space text-[10px] text-[#E8E8F0]/25 mt-1">消費達此金額免收運費，0 = 永不免運</p>
          </div>

          <div>
            <label className={lbl}>運費金額</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-space text-[10px] text-[#E8E8F0]/25 pointer-events-none">NT$</span>
              <input
                type="number" min={0}
                value={shippingFee}
                onChange={(e) => setShippingFee(e.target.value)}
                className={`${inp(false)} pl-10`}
                placeholder="120"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-white/5 bg-dark2 p-6 space-y-4">
        <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0]">跑馬燈</h2>
        <div>
          <label className={lbl}>跑馬燈文字</label>
          <textarea
            value={marquee}
            onChange={(e) => setMarquee(e.target.value)}
            className={`${inp(false)} resize-none`}
            rows={4}
            placeholder="FREE SHIPPING OVER NT$3000,NEW ARRIVAL: X1 PRO,JOIN VIBE RACER COMMUNITY"
          />
          <p className="font-space text-[10px] text-[#E8E8F0]/25 mt-1.5">
            用逗號分隔每個項目。留空則不顯示跑馬燈。
          </p>
        </div>
        {marquee && (
          <div className="rounded-xl border border-white/5 bg-dark3 px-4 py-3 overflow-hidden">
            <p className="font-space text-[10px] text-[#E8E8F0]/30 uppercase tracking-wider mb-2">預覽</p>
            <div className="flex gap-8 text-xs text-[#E8E8F0]/50 font-space overflow-hidden">
              {marquee.split(',').filter(Boolean).map((item, i) => (
                <span key={i} className="whitespace-nowrap">{item.trim()}</span>
              ))}
            </div>
          </div>
        )}
      </section>

      <div className="flex justify-end">
        <button
          onClick={save}
          disabled={saving}
          className="px-6 py-2.5 font-space text-xs bg-neon text-dark font-bold tracking-wider rounded-xl hover:bg-neon/90 disabled:opacity-50 transition-colors flex items-center gap-2"
        >
          {saving && <span className="w-3.5 h-3.5 border-2 border-dark/30 border-t-dark rounded-full animate-spin" />}
          儲存設定
        </button>
      </div>

      <Toast toast={toast} />
    </div>
  )
}

/* ── Add Admin Modal ────────────────────────────────────────── */
function AddAdminModal({ onSuccess, onClose }) {
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [name,     setName]     = useState('')
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')

  const submit = async () => {
    if (!email || !password) { setError('Email 與密碼為必填'); return }
    if (password.length < 8) { setError('密碼至少 8 個字元');  return }
    setError('')
    setLoading(true)
    try {
      const res  = await fetch('/api/admin/settings/admins', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email, password, name }),
      })
      const json = await res.json()
      if (!res.ok) { setError(json.error ?? '新增失敗'); return }
      onSuccess(json)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-dark/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-dark2 border border-neon/20 rounded-2xl p-8 max-w-md w-full shadow-2xl space-y-4">
        <h3 className="font-bebas text-2xl tracking-widest text-[#E8E8F0]">新增管理員</h3>
        <p className="font-space text-xs text-[#E8E8F0]/40 -mt-2">
          如果 Email 已有帳號，將直接提升為管理員。
        </p>

        <div>
          <label className={lbl}>Email *</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inp(false)}
            placeholder="admin@example.com"
            autoComplete="off"
          />
        </div>
        <div>
          <label className={lbl}>姓名（選填）</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inp(false)}
            placeholder="管理員姓名"
          />
        </div>
        <div>
          <label className={lbl}>密碼 * （至少 8 碼）</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inp(false)}
            placeholder="••••••••"
            autoComplete="new-password"
          />
        </div>

        {error && <p className={errC}>{error}</p>}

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
            onClick={submit}
            disabled={loading}
            className="px-5 py-2 font-space text-xs bg-neon text-dark font-bold tracking-wider rounded-xl hover:bg-neon/90 disabled:opacity-50 transition-colors flex items-center gap-2"
          >
            {loading && <span className="w-3 h-3 border-2 border-dark/30 border-t-dark rounded-full animate-spin" />}
            新增管理員
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Revoke Confirm Modal ───────────────────────────────────── */
function RevokeModal({ admin, onConfirm, onCancel, loading }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-dark/80 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative z-10 bg-dark2 border border-neon/20 rounded-2xl p-8 max-w-md w-full shadow-2xl">
        <h3 className="font-bebas text-2xl tracking-widest text-[#E8E8F0] mb-2">確認移除管理員</h3>
        <p className="font-space text-sm text-[#E8E8F0]/50 mb-6 leading-relaxed">
          確定要移除「<span className="text-[#E8E8F0]/80">{admin.email}</span>」的管理員權限嗎？<br />
          帳號本身不會被刪除，僅降回一般會員。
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
            確認移除
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Tab 2: 管理員帳號 ──────────────────────────────────────── */
function AdminsTab({ initialAdmins, currentUserId }) {
  const [admins,       setAdmins]  = useState(initialAdmins)
  const [showAdd,      setShowAdd] = useState(false)
  const [revokeTarget, setRevoke]  = useState(null)
  const [revoking,     setRevoking] = useState(false)
  const [toast,        setToast]   = useState(null)

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const handleAdd = (newAdmin) => {
    setAdmins((prev) => {
      if (prev.find((a) => a.id === newAdmin.id)) return prev
      return [...prev, newAdmin]
    })
    setShowAdd(false)
    showToast(`${newAdmin.email} 已設為管理員`)
  }

  const handleRevoke = async () => {
    if (!revokeTarget) return
    setRevoking(true)
    try {
      const res = await fetch(`/api/admin/settings/admins/${revokeTarget.id}`, { method: 'DELETE' })
      const json = await res.json()
      if (!res.ok) { showToast(json.error ?? '操作失敗', 'error'); return }
      setAdmins((prev) => prev.filter((a) => a.id !== revokeTarget.id))
      showToast('已移除管理員權限')
    } finally {
      setRevoking(false)
      setRevoke(null)
    }
  }

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center justify-between">
        <p className="font-space text-xs text-[#E8E8F0]/40">共 {admins.length} 位管理員</p>
        <button
          onClick={() => setShowAdd(true)}
          className="px-4 py-2 font-space text-xs bg-neon text-dark font-bold tracking-wider rounded-xl hover:bg-neon/90 transition-colors"
        >
          + 新增管理員
        </button>
      </div>

      <div className="rounded-2xl border border-neon/20 bg-dark2 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/5">
              {['Email', '姓名', '加入時間', '操作'].map((h) => (
                <th key={h} className="text-left font-space text-[10px] text-[#E8E8F0]/30 uppercase tracking-wider px-5 py-3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {admins.map((a) => {
              const isSelf = a.id === currentUserId
              return (
                <tr key={a.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="font-space text-xs text-[#E8E8F0]/70">{a.email}</span>
                      {isSelf && (
                        <span className="font-space text-[9px] px-1.5 py-0.5 rounded bg-neon/10 text-neon">你</span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-space text-xs text-[#E8E8F0]/40">
                    {a.name ?? '—'}
                  </td>
                  <td className="px-5 py-3.5 font-space text-[10px] text-[#E8E8F0]/25 whitespace-nowrap">
                    {new Date(a.createdAt).toLocaleDateString('zh-TW')}
                  </td>
                  <td className="px-5 py-3.5">
                    {isSelf ? (
                      <span className="font-space text-[10px] text-[#E8E8F0]/15 px-3 py-1.5">—</span>
                    ) : (
                      <button
                        onClick={() => setRevoke(a)}
                        className="font-space text-[10px] px-3 py-1.5 rounded-lg border border-red-500/20 text-red-400/50 hover:border-red-500/40 hover:text-red-400 transition-colors"
                      >
                        移除
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <AddAdminModal
          onSuccess={handleAdd}
          onClose={() => setShowAdd(false)}
        />
      )}
      {revokeTarget && (
        <RevokeModal
          admin={revokeTarget}
          onConfirm={handleRevoke}
          onCancel={() => setRevoke(null)}
          loading={revoking}
        />
      )}
      <Toast toast={toast} />
    </div>
  )
}

/* ── Tab 3: Email 通知 ──────────────────────────────────────── */
function NotifyTab({ config }) {
  const [email,        setEmail]       = useState(config.notificationEmail ?? '')
  const [newOrder,     setNewOrder]    = useState(config.notifyNewOrder    ?? true)
  const [lowStock,     setLowStock]    = useState(config.notifyLowStock    ?? true)
  const [saving,       setSaving]      = useState(false)
  const [toast,        setToast]       = useState(null)

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const save = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notificationEmail: email,
          notifyNewOrder:    newOrder,
          notifyLowStock:    lowStock,
        }),
      })
      const json = await res.json()
      if (!res.ok) { showToast(json.error ?? '儲存失敗', 'error'); return }
      showToast('通知設定已儲存')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5 max-w-2xl">
      <section className="rounded-2xl border border-white/5 bg-dark2 p-6 space-y-4">
        <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0]">收件設定</h2>
        <div>
          <label className={lbl}>通知收件 Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inp(false)}
            placeholder="notify@example.com"
          />
          <p className="font-space text-[10px] text-[#E8E8F0]/25 mt-1">
            所有系統通知將寄送至此 Email。留空則停用通知。
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-white/5 bg-dark2 p-6 space-y-5">
        <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0]">通知項目</h2>

        <Toggle
          checked={newOrder}
          onChange={setNewOrder}
          label="新訂單通知"
          hint="每筆新訂單成立時，發送通知郵件"
        />

        <div className="h-px bg-white/5" />

        <Toggle
          checked={lowStock}
          onChange={setLowStock}
          label="低庫存警示"
          hint="商品庫存 ≤ 5 時，發送警示郵件"
        />
      </section>

      <div className="flex justify-end">
        <button
          onClick={save}
          disabled={saving}
          className="px-6 py-2.5 font-space text-xs bg-neon text-dark font-bold tracking-wider rounded-xl hover:bg-neon/90 disabled:opacity-50 transition-colors flex items-center gap-2"
        >
          {saving && <span className="w-3.5 h-3.5 border-2 border-dark/30 border-t-dark rounded-full animate-spin" />}
          儲存通知設定
        </button>
      </div>

      <Toast toast={toast} />
    </div>
  )
}

/* ── Main Component ─────────────────────────────────────────── */
const TABS = [
  { key: 'site',    label: '網站設定' },
  { key: 'admins',  label: '管理員帳號' },
  { key: 'notify',  label: 'Email 通知' },
]

export default function SettingsClient({ config, admins, currentUserId }) {
  const [active, setActive] = useState('site')

  return (
    <div className="space-y-6">
      {/* ── Tab nav ──────────────────────────────────── */}
      <div className="flex items-center gap-1 border-b border-white/5">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActive(key)}
            className={`px-5 py-3 font-space text-xs tracking-wider transition-colors border-b-2 -mb-px ${
              active === key
                ? 'text-neon border-neon'
                : 'text-[#E8E8F0]/40 border-transparent hover:text-[#E8E8F0]/60'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ── Tab content ──────────────────────────────── */}
      {active === 'site'   && <SiteTab config={config} />}
      {active === 'admins' && <AdminsTab initialAdmins={admins} currentUserId={currentUserId} />}
      {active === 'notify' && <NotifyTab config={config} />}
    </div>
  )
}
