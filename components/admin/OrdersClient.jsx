'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'

// ── Config ────────────────────────────────────────────────────────────────────

const STATUS_CFG = {
  PENDING:   { label: '待付款', text: 'text-[#E8E8F0]/40', badge: 'bg-white/5 text-[#E8E8F0]/40',      ring: 'border-white/10 hover:border-white/25' },
  PAID:      { label: '已付款', text: 'text-yellow',        badge: 'bg-yellow/15 text-yellow',           ring: 'border-yellow/20 hover:border-yellow/50' },
  SHIPPING:  { label: '配送中', text: 'text-blue-400',      badge: 'bg-blue-500/15 text-blue-400',       ring: 'border-blue-500/20 hover:border-blue-400/50' },
  DONE:      { label: '已完成', text: 'text-neon',          badge: 'bg-neon/15 text-neon',               ring: 'border-neon/20 hover:border-neon/50' },
  CANCELLED: { label: '已取消', text: 'text-neon2',         badge: 'bg-red-500/15 text-red-400',         ring: 'border-neon2/20 hover:border-neon2/50' },
}

const CARRIERS = ['黑貓宅急便', '7-11 交貨便', '全家便利超商', '中華郵政', '其他']

// ── Modals ────────────────────────────────────────────────────────────────────

function Backdrop({ onClick }) {
  return <div className="absolute inset-0 bg-dark/80 backdrop-blur-sm" onClick={onClick} />
}

function CancelModal({ order, onConfirm, onCancel, loading }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <Backdrop onClick={onCancel} />
      <div className="relative z-10 bg-dark2 border border-neon/20 rounded-2xl p-8 max-w-md w-full shadow-2xl">
        <h3 className="font-bebas text-2xl tracking-widest text-[#E8E8F0] mb-2">確認取消訂單</h3>
        <p className="font-space text-sm text-[#E8E8F0]/50 mb-1 leading-relaxed">
          訂單 <span className="text-[#E8E8F0]/80 font-bold">#{order.id.slice(-10).toUpperCase()}</span>
        </p>
        <p className="font-space text-xs text-[#E8E8F0]/30 mb-6">
          取消後狀態將變更為「已取消」，此操作無法復原。
        </p>
        <div className="flex gap-3 justify-end">
          <button onClick={onCancel}
            className="px-5 py-2 font-space text-xs text-[#E8E8F0]/40 border border-white/10 rounded-xl hover:border-white/20 hover:text-[#E8E8F0]/70 transition-colors">
            保留訂單
          </button>
          <button onClick={onConfirm} disabled={loading}
            className="px-5 py-2 font-space text-xs bg-red-500/15 text-red-400 border border-red-500/30 rounded-xl hover:bg-red-500/25 disabled:opacity-50 transition-colors flex items-center gap-2">
            {loading && <span className="w-3 h-3 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />}
            確認取消
          </button>
        </div>
      </div>
    </div>
  )
}

function ShipModal({ order, onConfirm, onCancel, loading }) {
  const [carrier,  setCarrier]  = useState(CARRIERS[0])
  const [tracking, setTracking] = useState('')

  const inp = 'w-full bg-dark3 border border-white/10 rounded-xl px-4 py-2.5 font-space text-xs text-[#E8E8F0] focus:outline-none focus:border-neon/40 transition-colors'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <Backdrop onClick={onCancel} />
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
              onKeyDown={(e) => e.key === 'Enter' && tracking.trim() && onConfirm({ shippingCompany: carrier, trackingNumber: tracking.trim() })}
              placeholder="輸入物流追蹤編號"
              className={inp}
              autoFocus
            />
          </div>
        </div>

        <div className="flex gap-3 justify-end mt-6">
          <button onClick={onCancel}
            className="px-5 py-2 font-space text-xs text-[#E8E8F0]/40 border border-white/10 rounded-xl hover:border-white/20 hover:text-[#E8E8F0]/70 transition-colors">
            取消
          </button>
          <button
            onClick={() => onConfirm({ shippingCompany: carrier, trackingNumber: tracking.trim() })}
            disabled={loading || !tracking.trim()}
            className="px-5 py-2 font-space text-xs bg-blue-500/15 text-blue-400 border border-blue-500/30 rounded-xl hover:bg-blue-500/25 disabled:opacity-40 transition-colors flex items-center gap-2">
            {loading && <span className="w-3 h-3 border-2 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />}
            確認出貨
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Order Row ─────────────────────────────────────────────────────────────────

function OrderRow({ order, onCancelClick, onShipClick, onDoneClick, acting }) {
  const first   = order.items[0]
  const name    = first?.product?.name ?? first?.course?.name ?? '—'
  const extra   = order.items.length - 1
  const summary = extra > 0 ? `${name} +${extra} 件` : name
  const cfg     = STATUS_CFG[order.status]

  return (
    <div className="grid items-center px-5 py-4 border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors"
      style={{ gridTemplateColumns: '160px 1fr 180px 96px 112px 180px' }}>

      {/* Order ID + badge */}
      <div>
        <Link
          href={`/admin/orders/${order.id}`}
          className="font-space text-[10px] text-[#E8E8F0]/50 hover:text-neon transition-colors"
        >
          #{order.id.slice(-10).toUpperCase()}
        </Link>
        <div className="mt-1">
          <span className={`font-space text-[9px] px-2 py-0.5 rounded uppercase ${cfg.badge}`}>
            {cfg.label}
          </span>
        </div>
      </div>

      {/* User */}
      <div className="min-w-0">
        <p className="text-xs text-[#E8E8F0]/60 truncate">{order.user?.name ?? '—'}</p>
        <p className="font-space text-[10px] text-[#E8E8F0]/25 truncate">{order.user?.email}</p>
      </div>

      {/* Summary */}
      <p className="text-xs text-[#E8E8F0]/40 truncate px-2">{summary}</p>

      {/* Amount */}
      <p className="font-space text-xs text-neon2 whitespace-nowrap">
        NT${order.total.toLocaleString()}
      </p>

      {/* Date */}
      <p className="font-space text-[10px] text-[#E8E8F0]/25 whitespace-nowrap">
        {new Date(order.createdAt).toLocaleDateString('zh-TW')}
      </p>

      {/* Actions */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <Link
          href={`/admin/orders/${order.id}`}
          className="font-space text-[10px] px-3 py-1.5 rounded-lg border border-white/10 text-[#E8E8F0]/40 hover:border-neon/30 hover:text-neon transition-colors whitespace-nowrap"
        >
          詳情
        </Link>
        {order.status === 'PENDING' && (
          <button
            disabled={acting}
            onClick={onCancelClick}
            className="font-space text-[10px] px-3 py-1.5 rounded-lg border border-neon2/20 text-neon2/60 hover:border-neon2/40 hover:text-neon2 disabled:opacity-40 transition-colors whitespace-nowrap"
          >
            取消
          </button>
        )}
        {order.status === 'PAID' && (
          <button
            disabled={acting}
            onClick={onShipClick}
            className="font-space text-[10px] px-3 py-1.5 rounded-lg border border-blue-500/20 text-blue-400/60 hover:border-blue-400/40 hover:text-blue-400 disabled:opacity-40 transition-colors whitespace-nowrap"
          >
            出貨
          </button>
        )}
        {order.status === 'SHIPPING' && (
          <button
            disabled={acting}
            onClick={onDoneClick}
            className="font-space text-[10px] px-3 py-1.5 rounded-lg border border-neon/20 text-neon/60 hover:border-neon/40 hover:text-neon disabled:opacity-40 transition-colors whitespace-nowrap"
          >
            確認完成
          </button>
        )}
      </div>
    </div>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function OrdersClient({ initialOrders, stats, filters }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const [q,        setQ]        = useState(filters.q)
  const [status,   setStatus]   = useState(filters.status)
  const [dateFrom, setDateFrom] = useState(filters.dateFrom)
  const [dateTo,   setDateTo]   = useState(filters.dateTo)

  const [cancelOrder, setCancelOrder] = useState(null)
  const [shipOrder,   setShipOrder]   = useState(null)
  const [acting,      setActing]      = useState(false)

  // ── Navigation helpers ──────────────────────────────────────────────────────
  const navigate = (overrides = {}) => {
    const vals   = { q, status, dateFrom, dateTo, ...overrides }
    const params = new URLSearchParams()
    if (vals.q)        params.set('q',        vals.q)
    if (vals.status)   params.set('status',   vals.status)
    if (vals.dateFrom) params.set('dateFrom', vals.dateFrom)
    if (vals.dateTo)   params.set('dateTo',   vals.dateTo)
    startTransition(() => router.push(`/admin/orders?${params}`))
  }

  const setStatusFilter = (s) => { setStatus(s);   navigate({ status: s }) }
  const setFromFilter   = (d) => { setDateFrom(d); navigate({ dateFrom: d }) }
  const setToFilter     = (d) => { setDateTo(d);   navigate({ dateTo: d }) }

  const clearFilters = () => {
    setQ(''); setStatus(''); setDateFrom(''); setDateTo('')
    startTransition(() => router.push('/admin/orders'))
  }

  const handleSearch = () => navigate()

  const handleExport = () => {
    const params = new URLSearchParams()
    if (q)        params.set('q',        q)
    if (status)   params.set('status',   status)
    if (dateFrom) params.set('dateFrom', dateFrom)
    if (dateTo)   params.set('dateTo',   dateTo)
    window.open(`/api/admin/orders/export?${params}`, '_blank')
  }

  // ── PATCH helpers ───────────────────────────────────────────────────────────
  const patch = async (id, body) => {
    await fetch(`/api/admin/orders/${id}`, {
      method:  'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(body),
    })
    startTransition(() => router.refresh())
  }

  const handleCancel = async () => {
    if (!cancelOrder) return
    setActing(true)
    try   { await patch(cancelOrder.id, { status: 'CANCELLED' }) }
    finally { setActing(false); setCancelOrder(null) }
  }

  const handleShip = async ({ shippingCompany, trackingNumber }) => {
    if (!shipOrder) return
    setActing(true)
    try   { await patch(shipOrder.id, { status: 'SHIPPING', shippingCompany, trackingNumber }) }
    finally { setActing(false); setShipOrder(null) }
  }

  const handleDone = async (id) => {
    setActing(true)
    try   { await patch(id, { status: 'DONE' }) }
    finally { setActing(false) }
  }

  // ── Styles ──────────────────────────────────────────────────────────────────
  const inputCls = 'bg-dark3 border border-white/10 rounded-xl px-3 py-2 font-space text-xs text-[#E8E8F0]/60 focus:outline-none focus:border-neon/40 transition-colors placeholder-[#E8E8F0]/20'
  const hasFilter = q || status || dateFrom || dateTo

  return (
    <>
      {/* ── Filter bar ─────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-3 p-4 rounded-2xl border border-white/5 bg-dark2">
        <div className="flex gap-2 flex-1 min-w-[220px]">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="搜尋訂單編號或 Email..."
            className={`flex-1 ${inputCls}`}
          />
          <button
            onClick={handleSearch}
            className="px-4 py-2 bg-neon/10 border border-neon/20 rounded-xl font-space text-[10px] text-neon hover:bg-neon/20 transition-colors whitespace-nowrap"
          >
            搜尋
          </button>
        </div>

        <select value={status} onChange={(e) => setStatusFilter(e.target.value)} className={inputCls}>
          <option value="">全部狀態</option>
          {Object.entries(STATUS_CFG).map(([v, c]) => (
            <option key={v} value={v}>{c.label}</option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <input type="date" value={dateFrom} onChange={(e) => setFromFilter(e.target.value)} className={inputCls} />
          <span className="font-space text-xs text-[#E8E8F0]/20">～</span>
          <input type="date" value={dateTo}   onChange={(e) => setToFilter(e.target.value)}   className={inputCls} />
        </div>

        {hasFilter && (
          <button onClick={clearFilters}
            className="font-space text-[10px] text-[#E8E8F0]/30 hover:text-[#E8E8F0]/60 transition-colors whitespace-nowrap">
            清除篩選 ✕
          </button>
        )}

        <button
          onClick={handleExport}
          className="ml-auto px-4 py-2 border border-white/10 rounded-xl font-space text-[10px] text-[#E8E8F0]/40 hover:border-neon/30 hover:text-neon transition-colors whitespace-nowrap"
        >
          ↓ 匯出 CSV
        </button>
      </div>

      {/* ── Stats row ──────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-5 gap-3">
        {stats.map(({ status: s, count }) => {
          const cfg    = STATUS_CFG[s]
          const active = status === s
          return (
            <button
              key={s}
              onClick={() => setStatusFilter(active ? '' : s)}
              className={`flex flex-col items-center gap-1 py-4 rounded-2xl border bg-dark2 transition-all duration-150 ${
                active ? `${cfg.ring} bg-white/[0.04]` : cfg.ring
              }`}
            >
              <span className={`font-bebas text-2xl tracking-widest leading-none ${cfg.text}`}>{count}</span>
              <span className="font-space text-[10px] text-[#E8E8F0]/30">{cfg.label}</span>
            </button>
          )
        })}
      </div>

      {/* ── Table ──────────────────────────────────────────────────────────── */}
      {isPending ? (
        <div className="flex justify-center py-14">
          <div className="w-6 h-6 border-2 border-neon border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="rounded-2xl border border-white/5 bg-dark2 overflow-hidden overflow-x-auto">
          <div className="grid px-5 py-3 border-b border-white/5 min-w-[820px]"
            style={{ gridTemplateColumns: '160px 1fr 180px 96px 112px 180px' }}>
            {['訂單編號', '用戶', '商品摘要', '金額', '日期', '操作'].map((h) => (
              <span key={h} className="font-space text-[10px] text-[#E8E8F0]/25 uppercase tracking-wider">
                {h}
              </span>
            ))}
          </div>

          <div className="min-w-[820px]">
            {initialOrders.length ? (
              initialOrders.map((order) => (
                <OrderRow
                  key={order.id}
                  order={order}
                  onCancelClick={() => setCancelOrder(order)}
                  onShipClick={()   => setShipOrder(order)}
                  onDoneClick={() => handleDone(order.id)}
                  acting={acting}
                />
              ))
            ) : (
              <div className="py-16 text-center font-space text-xs text-[#E8E8F0]/25">
                沒有符合條件的訂單
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Modals ─────────────────────────────────────────────────────────── */}
      {cancelOrder && (
        <CancelModal
          order={cancelOrder}
          onConfirm={handleCancel}
          onCancel={() => setCancelOrder(null)}
          loading={acting}
        />
      )}
      {shipOrder && (
        <ShipModal
          order={shipOrder}
          onConfirm={handleShip}
          onCancel={() => setShipOrder(null)}
          loading={acting}
        />
      )}
    </>
  )
}
