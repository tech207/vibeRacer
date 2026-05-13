import { prisma } from '@/lib/prisma'
import OrdersClient from '@/components/admin/OrdersClient'

export const dynamic = 'force-dynamic'
export const metadata = { title: '訂單管理 | Admin' }

const ORDER_INCLUDE = {
  user:  { select: { name: true, email: true } },
  items: {
    include: {
      product: { select: { name: true, images: true } },
      course:  { select: { name: true } },
    },
  },
}

function buildWhere({ q, status, dateFrom, dateTo }) {
  const where = {}
  if (status) where.status = status
  if (q) {
    where.OR = [
      { id:   { contains: q, mode: 'insensitive' } },
      { user: { email: { contains: q, mode: 'insensitive' } } },
    ]
  }
  if (dateFrom || dateTo) {
    where.createdAt = {}
    if (dateFrom) where.createdAt.gte = new Date(dateFrom)
    if (dateTo)   where.createdAt.lte = new Date(dateTo + 'T23:59:59')
  }
  return where
}

export default async function AdminOrdersPage({ searchParams }) {
  const { q = '', status = '', dateFrom = '', dateTo = '' } = await searchParams

  const [orders, statusGroups] = await Promise.all([
    prisma.order.findMany({
      where:   buildWhere({ q, status, dateFrom, dateTo }),
      orderBy: { createdAt: 'desc' },
      include: ORDER_INCLUDE,
    }),
    prisma.order.groupBy({ by: ['status'], _count: { status: true } }),
  ])

  const ALL_STATUSES = ['PENDING', 'PAID', 'SHIPPING', 'DONE', 'CANCELLED']
  const stats = ALL_STATUSES.map((s) => ({
    status: s,
    count: statusGroups.find((g) => g.status === s)?._count.status ?? 0,
  }))

  const serialized = orders.map((o) => ({
    ...o,
    createdAt: o.createdAt.toISOString(),
    paidAt:    o.paidAt?.toISOString() ?? null,
    items:     o.items.map((item) => ({
      ...item,
      product: item.product
        ? { ...item.product, images: Array.isArray(item.product.images) ? item.product.images : [] }
        : null,
    })),
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-bebas text-4xl tracking-widest text-[#E8E8F0]">訂單管理</h1>
          <p className="font-space text-xs text-[#E8E8F0]/30 mt-1">共 {orders.length} 筆訂單</p>
        </div>
      </div>

      <OrdersClient
        initialOrders={serialized}
        stats={stats}
        filters={{ q, status, dateFrom, dateTo }}
      />
    </div>
  )
}
