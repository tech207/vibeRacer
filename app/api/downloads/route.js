import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

const TYPE_SECTION = {
  SOFTWARE: 'software',
  PDF:      'materials',
  MANUAL:   'manuals',
}

const PERM_ACCESS = {
  FREE:           'free',
  MEMBER:         'member',
  COURSE_UNLOCK:  'course',
}

export async function GET() {
  const session    = await auth()
  const userId     = session?.user?.id ?? null

  let hasCourseAccess = false
  let unlockedCourseIds = new Set()

  if (userId) {
    const accesses = await prisma.courseAccess.findMany({
      where: { userId },
      select: { courseId: true },
    })
    accesses.forEach((a) => unlockedCourseIds.add(a.courseId))
    hasCourseAccess = unlockedCourseIds.size > 0
  }

  const downloads = await prisma.download.findMany({
    where: { isActive: true },
    orderBy: { createdAt: 'asc' },
  })

  const list = downloads.map((d) => {
    let canDownload = false
    if (d.permission === 'FREE') {
      canDownload = true
    } else if (d.permission === 'MEMBER') {
      canDownload = !!userId
    } else if (d.permission === 'COURSE_UNLOCK') {
      canDownload = d.courseId
        ? unlockedCourseIds.has(d.courseId)
        : hasCourseAccess
    }

    return {
      id:          d.id,
      section:     TYPE_SECTION[d.type] ?? 'software',
      name:        d.name,
      desc:        d.description,
      size:        d.fileSize ?? '—',
      icon:        d.icon ?? '📄',
      access:      PERM_ACCESS[d.permission] ?? 'free',
      canDownload,
    }
  })

  return NextResponse.json(list)
}
