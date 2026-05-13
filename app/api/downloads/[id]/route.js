import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function GET(req, { params }) {
  const { id } = await params

  const download = await prisma.download.findUnique({ where: { id } })
  if (!download || !download.isActive) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const session = await auth()
  const userId  = session?.user?.id ?? null

  // ── Permission check ──────────────────────────────────────────
  if (download.permission === 'MEMBER') {
    if (!userId) {
      return NextResponse.json({ error: '請先登入', hint: 'login' }, { status: 401 })
    }
  }

  if (download.permission === 'COURSE_UNLOCK') {
    if (!userId) {
      return NextResponse.json({ error: '請先登入', hint: 'login' }, { status: 401 })
    }
    const where = download.courseId
      ? { userId, courseId: download.courseId }
      : { userId }
    const count = await prisma.courseAccess.count({ where })
    if (count === 0) {
      return NextResponse.json(
        { error: download.courseId ? '需解鎖指定課程才能下載' : '需解鎖課程後才能下載', hint: 'course' },
        { status: 403 }
      )
    }
  }

  // ── Increment download count ──────────────────────────────────
  await prisma.download.update({
    where: { id },
    data:  { downloadCount: { increment: 1 } },
  })

  const url = download.externalUrl || download.fileUrl || null
  return NextResponse.json({ url, name: download.name })
}
