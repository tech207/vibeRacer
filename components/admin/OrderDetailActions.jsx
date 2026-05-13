'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'

const CARRIERS = ['黑貓宅急便', '7-11 交貨便', '全家便利超商', '中華郵政', '其他']

const inp = 'w-full bg-dark3 border border-white/10 rounded-xl px-4 py-2.5 font-space text-xs text-[#E8E8F0] focus:outline-none focus:border-neon/40 transition-colors placeholder-[#E8E8F0]/20'

export default function OrderDetailActions({ order }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const [acting,      setActing]      = useState(false)
  const [showShipModal, setShowShipModal] = useState(false)
  const [carrier,     setCarrier]     = useState(CARRIERS[0])
  const [tracking,    setTracking]    = useState('')

  const [adminNote,   setAdminNote]   = useState(order.adminNote ?? '')
  const [savingNote,  setSavingNote]  = useState(false)
  const [noteSaved,   setNoteSaved]   = useState(false)

  const patch = async (body) => {
    await fetch(`/api/admin/orders/${order.id}`, {
      method:  'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(body),
    })
    startTransition(() => router.refresh())
  }

  const handleShip = async () => {
    if (!tracking.trim()) return
    setActing(true)
    try {
      await patch({ status: 'SHIPPING', shippingCompany: carrier, trackingNumber: tracking.trim() })
      setShowShipModal(false)
    } finally { setActing(false) }
  }

  const handleDone = async () => {
    setActing(true)
    try   { await patch({ status: 'DONE' }) }
    finally { setActing(false) }
  }

  const handleSaveNote = async () => {
    setSavingNote(true)
    try {
      await patch({ adminNote })
      setNoteSaved(true)
      setTimeout(() => setNoteSaved(false), 2000)
    } finally { setSavingNote(false) }
  }

  const busy = acting || isPending

  return (
    <>
      {/* ── Actions card ──────────────────────────────────────────────────── */}
      <div className="rounded-2xl border border-white/5 bg-dark2 p-5 space-y-3 print:hidden">
        <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0]">操作</h2>

        {order.status === 'PENDING' && (
          <p className="font-space text-[10px] text-[#E8E8F0]/25 py-1">等待用戶付款中</p>
        )}

        {order.status === 'PAID' && (
          <button
            disabled={busy}
            onClick={() => setShowShipModal(true)}
            className="w-full py-2.5 bg-blue-500/10 border border-blue-500/30 text-blue-400 font-space text-xs rounded-xl hover:bg-blue-500/20 disabled:opacity-50 transition-colors"
          >
            🚚 標記出貨
          </button>
        )}

        {order.status === 'SHIPPING' && (
          <button
            disabled={busy}
            onClick={handleDone}
            className="w-full py-2.5 bg-neon/10 border border-neon/20 text-neon font-space text-xs rounded-xl hover:bg-neon/20 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
          >
            {busy && <span className="w-3 h-3 border-2 border-neon/30 border-t-neon rounded-full animate-spin" />}
            ✓ 確認已送達
          </button>
        )}

        {(order.status === 'DONE' || order.status === 'CANCELLED') && (
          <p className={`font-space text-[10px] py-1 text-center ${
            order.status === 'DONE' ? 'text-neon/50' : 'text-red-400/50'
          }`}>
            {order.status === 'DONE' ? '此訂單已完成' : '此訂單已取消'}
          </p>
        )}

        <button
          onClick={() => window.print()}
          className="w-full py-2.5 border border-white/10 text-[#E8E8F0]/40 font-space text-xs rounded-xl hover:border-white/20 hover:text-[#E8E8F0]/60 transition-colors"
        >
          🖨️ 列印此訂單
        </button>
      </div>

      {/* ── Admin note ────────────────────────────────────────────────────── */}
      <div className="rounded-2xl border border-white/5 bg-dark2 p-5 print:hidden">
        <h2 className="font-bebas text-xl tracking-widest text-[#E8E8F0] mb-1">內部備註</h2>
        <p className="font-space text-[10px] text-[#E8E8F0]/25 mb-3">僅管理員可見，用戶不會看到</p>
        <textarea
          value={adminNote}
          onChange={(e) => setAdminNote(e.target.value)}
          rows={3}
          placeholder="輸入內部備註..."
          className={`${inp} resize-none`}
        />
        <button
          disabled={savingNote}
          onClick={handleSaveNote}
          className="mt-2 w-full py-2 bg-white/5 border border-white/10 text-[#E8E8F0]/50 font-space text-xs rounded-xl hover:border-white/20 hover:text-[#E8E8F0]/70 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
        >
          {savingNote && <span className="w-3 h-3 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />}
          {noteSaved ? '✓ 已儲存' : '儲存備註'}
        </button>
      </div>

      {/* ── Ship Modal ────────────────────────────────────────────────────── */}
      {showShipModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-dark/80 backdrop-blur-sm" onClick={() => setShowShipModal(false)} />
          <div className="relative z-10 bg-dark2 border border-neon/20 rounded-2xl p-8 max-w-md w-full shadow-2xl">
            <h3 className="font-bebas text-2xl tracking-widest text-[#E8E8F0] mb-1">標記出貨</h3>
            <p className="font-space text-xs text-[#E8E8F0]/30 mb-5">
              訂單 #{order.id.slice(-10).toUpperCase()}
            </p>

            <div className="space-y-4">
              <div>
                <label className="block font-space text-[10px] text-[#E8E8F0]/40 uppercase tracking-wider mb-1.5">物流公司</label>
                <select value={carrier} onChange={(e) => setCarrier(e.target.value)} className={inp}>
                  {CARRIERS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-space text-[10px] text-[#E8E8F0]/40 uppercase tracking-wider mb-1.5">追蹤編號 *</label>
                <input
                  value={tracking}
                  onChange={(e) => setTracking(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && tracking.trim() && handleShip()}
                  placeholder="輸入物流追蹤編號"
                  className={inp}
                  autoFocus
                />
              </div>
            </div>

            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setShowShipModal(false)}
                className="px-5 py-2 font-space text-xs text-[#E8E8F0]/40 border border-white/10 rounded-xl hover:border-white/20 hover:text-[#E8E8F0]/70 transition-colors">
                取消
              </button>
              <button
                onClick={handleShip}
                disabled={acting || !tracking.trim()}
                className="px-5 py-2 font-space text-xs bg-blue-500/15 text-blue-400 border border-blue-500/30 rounded-xl hover:bg-blue-500/25 disabled:opacity-40 transition-colors flex items-center gap-2">
                {acting && <span className="w-3 h-3 border-2 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />}
                確認出貨
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
