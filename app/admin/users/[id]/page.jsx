import { notFound } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import UserDetailClient from '@/components/admin/UserDetailClient'

export async function generateMetadata({ params }) {
  const { id } = await params
  const user = await prisma.user.findUnique({
    where:  { id },
    select: { name: true, email: true },
  })
  if (!user) return { title: '用戶不存在 | Admin' }
  return { title: `${user.name ?? user.email} | Admin` }
}

export default async function UserDetailPage({ params }) {
  const { id } = await params

  const [user, allCourses, spendingAgg] = await Promise.all([
    prisma.user.findUnique({
      where: { id },
      include: {
        orders: {
          orderBy: { createdAt: 'desc' },
          include: {
            items: {
              include: {
                product: { select: { id: true, name: true } },
                course:  { select: { id: true, name: true } },
              },
            },
          },
        },
        courseAccess: {
          orderBy: { unlockedAt: 'desc' },
          include: { course: { select: { id: true, name: true } } },
        },
      },
    }),
    prisma.course.findMany({
      where:   { isActive: true },
      select:  { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
    prisma.order.aggregate({
      where: { userId: id, status: { not: 'CANCELLED' } },
      _sum:  { total: true },
    }),
  ])

  if (!user) notFound()

  const totalSpending = spendingAgg._sum.total ?? 0

  // Serialize dates
  const serialized = {
    ...user,
    createdAt: user.createdAt.toISOString(),
    orders: user.orders.map((o) => ({
      ...o,
      createdAt: o.createdAt.toISOString(),
      paidAt:    o.paidAt?.toISOString() ?? null,
    })),
    courseAccess: user.courseAccess.map((ca) => ({
      ...ca,
      unlockedAt:  ca.unlockedAt.toISOString(),
      lastWatchAt: ca.lastWatchAt?.toISOString() ?? null,
    })),
  }

  return (
    <div className="space-y-6">
      <div>
        <nav className="flex items-center gap-2 font-space text-[10px] text-[#E8E8F0]/30 mb-3">
          <Link href="/admin/users" className="hover:text-[#E8E8F0]/60 transition-colors">用戶管理</Link>
          <span>/</span>
          <span className="text-[#E8E8F0]/60">{user.name ?? user.email}</span>
        </nav>
        <h1 className="font-bebas text-4xl tracking-widest text-[#E8E8F0]">用戶詳情</h1>
      </div>

      <UserDetailClient
        user={serialized}
        orders={serialized.orders}
        courseAccess={serialized.courseAccess}
        allCourses={allCourses}
        totalSpending={totalSpending}
      />
    </div>
  )
}
