'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

const STATUS_STYLES = {
  PENDING:   'bg-white/5 text-[#E8E8F0]/40',
  PAID:      'bg-yellow/15 text-yellow',
  SHIPPING:  'bg-blue-500/15 text-blue-400',
  DONE:      'bg-neon/15 text-neon',
  CANCELLED: 'bg-red-500/15 text-red-400',
}
const STATUS_LABEL = {
  PENDING: '待付款', PAID: '已付款', SHIPPING: '配送中', DONE: '已完成', CANCELLED: '已取消',
}

function OrderRow({ order }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="rounded-2xl border border-white/5 bg-dark2 overflow-hidden">
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center gap-4 p-5 text-left hover:bg-white/[0.02] transition-colors"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap mb-1">
            <span className="font-space text-[10px] text-[#E8E8F0]/30">
              #{order.id.slice(-10).toUpperCase()}
            </span>
            <span className={`font-space text-[9px] px-2 py-0.5 rounded uppercase ${STATUS_STYLES[order.status]}`}>
              {STATUS_LABEL[order.status]}
            </span>
          </div>
          <p className="text-sm text-[#E8E8F0]/60">
            {order.items
              .map((i) => i.product?.name ?? i.course?.name ?? '—')
              .filter(Boolean)
              .join('、')
              .slice(0, 60)}
            {order.items.length > 2 ? ` 等 ${order.items.length} 項` : ''}
          </p>
          <p className="font-space text-[10px] text-[#E8E8F0]/25 mt-1">
            {new Date(order.createdAt).toLocaleString('zh-TW')}
          </p>
        </div>
        <div className="text-right shrink-0">
          <p className="font-bebas text-xl tracking-widest text-neon2">
            NT${order.total.toLocaleString()}
          </p>
          <svg
            className={`w-4 h-4 text-[#E8E8F0]/20 ml-auto mt-1 transition-transform ${expanded ? 'rotate-180' : ''}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-white/5 px-5 pb-5 pt-4 space-y-2">
          {order.items.map((item) => {
            const name = item.product?.name ?? item.course?.name ?? '—'
            const img = Array.isArray(item.product?.images) ? item.product.images[0] : null
            return (
              <div key={item.id} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
                <div className="w-8 h-8 rounded bg-dark3 flex items-center justify-center shrink-0 overflow-hidden">
                  {img
                    ? <img src={img} alt={name} className="w-full h-full object-cover" />
                    : <span className="text-sm">{item.course ? '🎓' : '📦'}</span>
                  }
                </div>
                <p className="flex-1 text-xs text-[#E8E8F0]/60 min-w-0 truncate">{name}</p>
                <p className="font-space text-[10px] text-[#E8E8F0]/30 shrink-0">
                  x{item.qty}
                </p>
                <p className="font-space text-[10px] text-neon/60 shrink-0">
                  NT${(item.price * item.qty).toLocaleString()}
                </p>
              </div>
            )
          })}
          {order.address && (
            <div className="pt-3">
              <p className="font-space text-[9px] text-[#E8E8F0]/20 mb-1 uppercase tracking-wider">配送地址</p>
              <p className="font-space text-[10px] text-[#E8E8F0]/40">
                {order.address.city}{order.address.district}{order.address.address}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function MemberOrdersPage() {
  const [orders, setOrders] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/member/orders')
      .then((r) => r.json())
      .then(setOrders)
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <nav className="flex items-center gap-2 font-space text-[11px] text-[#E8E8F0]/30 mb-8">
        <Link href="/member" className="hover:text-[#E8E8F0]/60 transition-colors">會員中心</Link>
        <span>/</span>
        <span className="text-[#E8E8F0]/60">訂單記錄</span>
      </nav>
      <h1 className="font-bebas text-4xl tracking-widest text-[#E8E8F0] mb-8">訂單記錄</h1>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-6 h-6 border-2 border-neon border-t-transparent rounded-full animate-spin" />
        </div>
      ) : !orders?.length ? (
        <div className="rounded-2xl border border-white/5 bg-dark2 py-20 text-center">
          <p className="text-4xl mb-3">📦</p>
          <p className="font-space text-sm text-[#E8E8F0]/30 mb-6">尚無訂單記錄</p>
          <Link href="/shop"
            className="px-6 py-2.5 bg-neon text-dark font-space text-xs font-bold rounded-xl hover:bg-neon/90 transition-colors">
            前往購物
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => <OrderRow key={order.id} order={order} />)}
        </div>
      )}
    </div>
  )
}
