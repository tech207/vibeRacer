import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET(req, { params }) {
  const { id } = await params

  const course = await prisma.course.findFirst({
    where: { OR: [{ id }, { slug: id }], isActive: true },
    include: {
      products: {
        where: { isActive: true },
        select: { id: true, name: true, slug: true, price: true, images: true },
      },
    },
  })

  if (!course) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const session = await auth()
  const userId = session?.user?.id

  const access = userId
    ? await prisma.courseAccess.findUnique({
        where: { userId_courseId: { userId, courseId: course.id } },
      })
    : null

  // Strip private fields if not unlocked
  const { videoUrl, chapters, ...publicFields } = course
  return NextResponse.json({
    ...publicFields,
    ...(access ? { videoUrl, chapters } : {}),
    access: access
      ? { progress: access.progress, lastWatchAt: access.lastWatchAt, unlockedAt: access.unlockedAt }
      : null,
  })
}
