import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import RevenueChart from '@/components/admin/RevenueChart'
import OrderStatusPie from '@/components/admin/OrderStatusPie'

export const dynamic = 'force-dynamic'

// ── Helpers ───────────────────────────────────────────────────────────────────

function monthBounds(offset = 0) {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth() + offset, 1)
  const end   = new Date(now.getFullYear(), now.getMonth() + offset + 1, 1)
  return { start, end }
}

function pct(cur, prev) {
  if (prev === 0) return cur > 0 ? 100 : 0
  return Math.round(((cur - prev) / prev) * 100)
}

// ── Status config ─────────────────────────────────────────────────────────────

const STATUS_LABEL = {
  PENDING: '待付款', PAID: '已付款', SHIPPING: '配送中', DONE: '已完成', CANCELLED: '已取消',
}
const STATUS_STYLE = {
  PENDING:   'bg-white/5 text-[#E8E8F0]/40',
  PAID:      'bg-yellow/15 text-yellow',
  SHIPPING:  'bg-blue-500/15 text-blue-400',
  DONE:      'bg-neon/15 text-neon',
  CANCELLED: 'bg-red-500/15 text-red-400',
}
const PIE_COLOR = {
  PENDING: '#6B7280', PAID: '#FFE600', SHIPPING: '#60A5FA', DONE: '#00FFB2', CANCELLED: '#EF4444',
}

// ── Sub-components ────────────────────────────────────────────────────────────

function StatCard({ label, value, change }) {
  const up = change >= 0
  return (
    <div className="rounded-2xl border border-neon/20 bg-dark2 p-5 lg:p-6">
      <p className="font-space text-[10px] text-[#E8E8F0]/30 uppercase tracking-wider mb-3">{label}</p>
      <p className="font-bebas text-4xl tracking-widest text-neon leading-none">{value}</p>
      <div className={`flex items-center gap-1 mt-2 font-space text-[10px] ${up ? 'text-green-400' : 'text-red-400'}`}>
        <span>{up ? '↑' : '↓'}</span>
        <span>{Math.abs(change)}%&nbsp;較上月</span>
      </div>
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function AdminDashboardPage() {
  const { start: thisStart, end: thisEnd } = monthBounds(0)
  const { start: lastStart, end: lastEnd } = monthBounds(-1)

  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29)
  thirtyDaysAgo.setHours(0, 0, 0, 0)

  const [
    thisOrders,    lastOrders,
    thisRevAgg,    lastRevAgg,
    thisUsers,     lastUsers,
    thisUnlocks,   lastUnlocks,
    statusGroups,
    recentOrders,
    topRaw,
    trendOrders,
  ] = await Promise.all([
    prisma.order.count({ where: { createdAt: { gte: thisStart, lt: thisEnd }, status: { not: 'CANCELLED' } } }),
    prisma.order.count({ where: { createdAt: { gte: lastStart, lt: lastEnd }, status: { not: 'CANCELLED' } } }),

    prisma.order.aggregate({ _sum: { total: true }, where: { createdAt: { gte: thisStart, lt: thisEnd }, status: { in: ['PAID', 'SHIPPING', 'DONE'] } } }),
    prisma.order.aggregate({ _sum: { total: true }, where: { createdAt: { gte: lastStart, lt: lastEnd }, status: { in: ['PAID', 'SHIPPING', 'DONE'] } } }),

    prisma.user.count({ where: { createdAt: { gte: thisStart, lt: thisEnd } } }),
    prisma.user.count({ where: { createdAt: { gte: lastStart, lt: lastEnd } } }),

    prisma.courseAccess.count({ where: { unlockedAt: { gte: thisStart, lt: thisEnd } } }),
    prisma.courseAccess.count({ where: { unlockedAt: { gte: lastStart, lt: lastEnd } } }),

    prisma.order.groupBy({ by: ['status'], _count: { status: true } }),

    prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: {
        id: true, total: true, status: true, createdAt: true,
        user: { select: { email: true, name: true } },
      },
    }),

    prisma.orderItem.groupBy({
      by: ['productId'],
      where: { productId: { not: null } },
      _sum: { qty: true },
      orderBy: { _sum: { qty: 'desc' } },
      take: 5,
    }),

    prisma.order.findMany({
      where: { createdAt: { gte: thirtyDaysAgo }, status: { in: ['PAID', 'SHIPPING', 'DONE'] } },
      select: { createdAt: true, total: true },
    }),
  ])

  // ── Revenue trend (30 days) ────────────────────────────────────────────────
  const revenueMap = {}
  for (let i = 0; i < 30; i++) {
    const d = new Date(thirtyDaysAgo)
    d.setDate(d.getDate() + i)
    revenueMap[d.toISOString().slice(0, 10)] = 0
  }
  for (const o of trendOrders) {
    const key = o.createdAt.toISOString().slice(0, 10)
    if (key in revenueMap) revenueMap[key] += o.total
  }
  const revenueData = Object.entries(revenueMap).map(([date, revenue]) => ({
    date: date.slice(5).replace('-', '/'),
    revenue,
  }))

  // ── Pie data ───────────────────────────────────────────────────────────────
  const statusData = statusGroups.map((g) => ({
    name: STATUS_LABEL[g.status],
    value: g._count.status,
    color: PIE_COLOR[g.status],
  }))

  // ── Top products ───────────────────────────────────────────────────────────
  const ids = topRaw.map((r) => r.productId).filter(Boolean)
  const products = ids.length
    ? await prisma.product.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } })
    : []
  const nameOf = Object.fromEntries(products.map((p) => [p.id, p.name]))
  const maxQty = Math.max(...topRaw.map((r) => r._sum.qty ?? 0), 1)
  const topProducts = topRaw.map((r) => ({
    name: nameOf[r.productId] ?? '已刪除商品',
    qty:  r._sum.qty ?? 0,
    pct:  Math.round(((r._sum.qty ?? 0) / maxQty) * 100),
  }))

  // ── Derived stats ──────────────────────────────────────────────────────────
  const thisRev = thisRevAgg._sum.total ?? 0
  const lastRev = lastRevAgg._sum.total ?? 0

  return (
    <div className="space-y-8">

      {/* Header */}
      <div>
        <h1 className="font-bebas text-4xl tracking-widest text-[#E8E8F0]">儀表板</h1>
        <p className="font-space text-xs text-[#E8E8F0]/30 mt-1">
          {new Date().toLocaleDateString('zh-TW', { year: 'numeric', month: 'long' })} 數據總覽
        </p>
      </div>

      {/* ── Stat Cards ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="本月訂單數"  value={thisOrders}                          change={pct(thisOrders, lastOrders)} />
        <StatCard label="本月營收"    value={`NT$${thisRev.toLocaleString()}`}     change={pct(thisRev, lastRev)} />
        <StatCard label="新增用戶數"  value={thisUsers}                            change={pct(thisUsers, lastUsers)} />
        <StatCard label="課程解鎖數"  value={thisUnlocks}                          change={pct(thisUnlocks, lastUnlocks)} />
      </div>

      {/* ── Charts Row ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue trend */}
        <div className="lg:col-span-2 rounded-2xl border border-neon/20 bg-dark2 p-6">
          <p className="font-space text-[10px] text-[#E8E8F0]/30 uppercase tracking-wider mb-4">
            過去 30 天營收趨勢
          </p>
          <RevenueChart data={revenueData} />
        </div>

        {/* Order status pie */}
        <div className="rounded-2xl border border-neon/20 bg-dark2 p-6">
          <p className="font-space text-[10px] text-[#E8E8F0]/30 uppercase tracking-wider mb-4">
            訂單狀態分布
          </p>
          <OrderStatusPie data={statusData} />
        </div>
      </div>

      {/* ── Bottom Row ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Recent orders table */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bebas text-2xl tracking-widest text-[#E8E8F0]">最近訂單</h2>
            <Link href="/admin/orders" className="font-space text-xs text-neon/60 hover:text-neon transition-colors">
              查看全部 →
            </Link>
          </div>

          <div className="rounded-2xl border border-neon/20 bg-dark2 overflow-x-auto">
            <table className="w-full min-w-[560px]">
              <thead>
                <tr className="border-b border-white/5">
                  {['訂單編號', '用戶 Email', '金額', '狀態', '時間', ''].map((h) => (
                    <th
                      key={h}
                      className="text-left font-space text-[10px] text-[#E8E8F0]/30 uppercase tracking-wider px-4 py-3"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors">
                    <td className="px-4 py-3 font-space text-[10px] text-[#E8E8F0]/40 whitespace-nowrap">
                      #{o.id.slice(-8).toUpperCase()}
                    </td>
                    <td className="px-4 py-3 font-space text-xs text-[#E8E8F0]/60 max-w-[160px] truncate">
                      {o.user?.email ?? '—'}
                    </td>
                    <td className="px-4 py-3 font-bebas text-base tracking-wider text-neon2 whitespace-nowrap">
                      NT${o.total.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`font-space text-[9px] px-2 py-0.5 rounded uppercase ${STATUS_STYLE[o.status]}`}>
                        {STATUS_LABEL[o.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-space text-[10px] text-[#E8E8F0]/25 whitespace-nowrap">
                      {o.createdAt.toLocaleDateString('zh-TW')}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href="/admin/orders"
                        className="font-space text-[10px] text-neon/40 hover:text-neon transition-colors"
                      >
                        查看
                      </Link>
                    </td>
                  </tr>
                ))}
                {!recentOrders.length && (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center font-space text-xs text-[#E8E8F0]/25">
                      尚無訂單資料
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top 5 products */}
        <div>
          <h2 className="font-bebas text-2xl tracking-widest text-[#E8E8F0] mb-4">熱門商品 Top 5</h2>
          <div className="rounded-2xl border border-neon/20 bg-dark2 p-6 space-y-5">
            {topProducts.length === 0 && (
              <p className="font-space text-xs text-[#E8E8F0]/25 text-center py-4">暫無銷售資料</p>
            )}
            {topProducts.map((p, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-space text-xs text-[#E8E8F0]/70 truncate max-w-[75%] leading-tight">
                    {p.name}
                  </span>
                  <span className="font-bebas text-lg tracking-widest text-neon leading-none">{p.qty}</span>
                </div>
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-neon rounded-full"
                    style={{ width: `${p.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
