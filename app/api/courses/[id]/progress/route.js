import { auth } from '@/lib/auth'
import { updateProgress } from '@/lib/course-access'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function PUT(req, { params }) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const { progress } = await req.json()

  if (typeof progress !== 'number' || progress < 0 || progress > 100) {
    return NextResponse.json({ error: 'Invalid progress' }, { status: 400 })
  }

  const course = await prisma.course.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    select: { id: true },
  })
  if (!course) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const access = await prisma.courseAccess.findUnique({
    where: { userId_courseId: { userId: session.user.id, courseId: course.id } },
  })
  if (!access) {
    return NextResponse.json({ error: 'Not unlocked' }, { status: 403 })
  }

  const updated = await updateProgress(session.user.id, course.id, progress)
  return NextResponse.json({ progress: updated.progress })
}
