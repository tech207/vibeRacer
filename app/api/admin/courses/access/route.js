import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

async function adminGuard() {
  const session = await auth()
  if (session?.user?.role !== 'ADMIN') return null
  return session
}

const ACCESS_INCLUDE = {
  user:   { select: { id: true, name: true, email: true } },
  course: { select: { id: true, name: true, level: true } },
}

export async function GET(req) {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { searchParams } = new URL(req.url)
  const q        = searchParams.get('q')?.trim()
  const courseId = searchParams.get('courseId')
  const dateFrom = searchParams.get('dateFrom')
  const dateTo   = searchParams.get('dateTo')

  const where = {}
  if (courseId) where.courseId = courseId
  if (q)        where.user = { email: { contains: q, mode: 'insensitive' } }
  if (dateFrom || dateTo) {
    where.unlockedAt = {}
    if (dateFrom) where.unlockedAt.gte = new Date(dateFrom)
    if (dateTo)   where.unlockedAt.lte = new Date(dateTo + 'T23:59:59')
  }

  const records = await prisma.courseAccess.findMany({
    where,
    orderBy: { unlockedAt: 'desc' },
    include: ACCESS_INCLUDE,
  })
  return NextResponse.json(records)
}

export async function POST(req) {
  if (!await adminGuard()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { userId, courseId, note } = await req.json()
  if (!userId || !courseId) {
    return NextResponse.json({ error: '需要 userId 與 courseId' }, { status: 400 })
  }

  // Verify user and course exist
  const [user, course] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { id: true, email: true } }),
    prisma.course.findUnique({ where: { id: courseId }, select: { id: true, name: true } }),
  ])
  if (!user)   return NextResponse.json({ error: '用戶不存在' }, { status: 404 })
  if (!course) return NextResponse.json({ error: '課程不存在' }, { status: 404 })

  try {
    const access = await prisma.courseAccess.create({
      data: { userId, courseId, source: 'MANUAL', note: note || null },
      include: ACCESS_INCLUDE,
    })
    return NextResponse.json(access, { status: 201 })
  } catch (e) {
    if (e.code === 'P2002') {
      return NextResponse.json({ error: '此用戶已解鎖該課程' }, { status: 409 })
    }
    throw e
  }
}
