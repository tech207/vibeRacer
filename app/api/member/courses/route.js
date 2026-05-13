import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const accesses = await prisma.courseAccess.findMany({
    where: { userId: session.user.id },
    orderBy: { lastWatchAt: 'desc' },
    include: {
      course: {
        select: {
          id: true,
          name: true,
          slug: true,
          thumbnail: true,
          duration: true,
          type: true,
          level: true,
        },
      },
    },
  })

  return NextResponse.json(accesses)
}
