import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = session.user.id

  const [user, orders, courseAccesses] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, image: true, points: true, createdAt: true, role: true },
    }),
    prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 3,
      include: {
        items: {
          include: {
            product: { select: { name: true, images: true } },
            course: { select: { name: true } },
          },
        },
      },
    }),
    prisma.courseAccess.findMany({
      where: { userId },
      orderBy: { lastWatchAt: 'desc' },
      take: 2,
      include: {
        course: { select: { id: true, name: true, slug: true, thumbnail: true, duration: true, type: true } },
      },
    }),
  ])

  // Compute total spending for member tier
  const totalSpending = await prisma.order
    .aggregate({
      where: { userId, status: { in: ['PAID', 'SHIPPING', 'DONE'] } },
      _sum: { total: true },
    })
    .then((r) => r._sum.total ?? 0)

  const tier =
    totalSpending >= 50000
      ? 'Gold'
      : totalSpending >= 20000
      ? 'Silver'
      : 'Bronze'

  const totalCourses = await prisma.courseAccess.count({ where: { userId } })
  const totalOrders = await prisma.order.count({ where: { userId } })
  const avgProgress =
    totalCourses > 0
      ? Math.round(
          (await prisma.courseAccess.aggregate({
            where: { userId },
            _avg: { progress: true },
          }).then((r) => r._avg.progress ?? 0))
        )
      : 0

  return NextResponse.json({
    user: { ...user, tier },
    stats: { totalCourses, totalOrders, avgProgress, points: user.points },
    recentOrders: orders,
    activeCourses: courseAccesses,
  })
}
