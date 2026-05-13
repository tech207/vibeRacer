import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import CourseAccessClient from '@/components/admin/CourseAccessClient'

export const dynamic = 'force-dynamic'
export const metadata = { title: '課程解鎖紀錄 | Admin' }

export default async function CourseAccessPage() {
  const [records, courses] = await Promise.all([
    prisma.courseAccess.findMany({
      orderBy: { unlockedAt: 'desc' },
      include: {
        user:   { select: { id: true, name: true, email: true } },
        course: { select: { id: true, name: true } },
      },
    }),
    prisma.course.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
  ])

  const serialized = records.map((r) => ({
    ...r,
    unlockedAt:  r.unlockedAt.toISOString(),
    lastWatchAt: r.lastWatchAt?.toISOString() ?? null,
  }))

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <nav className="flex items-center gap-2 font-space text-[10px] text-[#E8E8F0]/30 mb-3">
            <Link href="/admin/courses" className="hover:text-[#E8E8F0]/60 transition-colors">課程管理</Link>
            <span>/</span>
            <span className="text-[#E8E8F0]/60">解鎖紀錄</span>
          </nav>
          <h1 className="font-bebas text-4xl tracking-widest text-[#E8E8F0]">課程解鎖紀錄</h1>
        </div>
      </div>

      <CourseAccessClient initialRecords={serialized} courses={courses} />
    </div>
  )
}
