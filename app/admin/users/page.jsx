import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import UsersClient from '@/components/admin/UsersClient'

export const dynamic = 'force-dynamic'
export const metadata = { title: '用戶管理 | Admin' }

export default async function AdminUsersPage() {
  const [users, spendingAggs] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id:        true,
        name:      true,
        email:     true,
        role:      true,
        points:    true,
        isActive:  true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
    }),
    prisma.order.groupBy({
      by:    ['userId'],
      where: { status: { not: 'CANCELLED' } },
      _sum:  { total: true },
    }),
  ])

  const spendingMap = {}
  spendingAggs.forEach((a) => { spendingMap[a.userId] = a._sum.total ?? 0 })

  const serialized = users.map((u) => ({
    ...u,
    createdAt:     u.createdAt.toISOString(),
    totalSpending: spendingMap[u.id] ?? 0,
  }))

  const total   = users.length
  const active  = users.filter((u) => u.isActive).length
  const admins  = users.filter((u) => u.role === 'ADMIN').length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-bebas text-4xl tracking-widest text-[#E8E8F0]">用戶管理</h1>
          <p className="font-space text-xs text-[#E8E8F0]/30 mt-1">
            共 {total} 位用戶 · {active} 位正常 · {admins} 位管理員
          </p>
        </div>
      </div>

      <UsersClient initialUsers={serialized} />
    </div>
  )
}
