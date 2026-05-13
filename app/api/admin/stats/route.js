import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

function monthRange() {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), 1)
  const end   = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)
  return { gte: start, lte: end }
}

export async function GET() {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const range = monthRange()

  const [orderCount, revenueAgg, newUsers, unlocks, recentOrders] = await Promise.all([
    prisma.order.count({ where: { createdAt: range } }),
    prisma.order.aggregate({
      where: { createdAt: range, status: { in: ['PAID', 'SHIPPING', 'DONE'] } },
      _sum: { total: true },
    }),
    prisma.user.count({ where: { createdAt: range } }),
    prisma.courseAccess.count({ where: { unlockedAt: range } }),
    prisma.order.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
        items: {
          include: {
            product: { select: { name: true } },
            course:  { select: { name: true } },
          },
        },
      },
    }),
  ])

  return NextResponse.json({
    orderCount,
    revenue: revenueAgg._sum.total ?? 0,
    newUsers,
    unlocks,
    recentOrders,
  })
}
