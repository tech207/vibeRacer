import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import CoursesClient from '@/components/admin/CoursesClient'

export const dynamic = 'force-dynamic'
export const metadata = { title: '課程管理 | Admin' }

export default async function AdminCoursesPage() {
  const courses = await prisma.course.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count:   { select: { access: true } },
      products: { select: { id: true } },
    },
  })

  const serialized = courses.map((c) => ({
    ...c,
    createdAt: c.createdAt.toISOString(),
  }))

  const total  = courses.length
  const active = courses.filter((c) => c.isActive).length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-bebas text-4xl tracking-widest text-[#E8E8F0]">課程管理</h1>
          <p className="font-space text-xs text-[#E8E8F0]/30 mt-1">
            共 {total} 門課程 · {active} 門上架中
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/courses/access"
            className="px-4 py-2.5 font-space text-xs border border-white/10 text-[#E8E8F0]/50 hover:border-neon/30 hover:text-neon rounded-xl transition-colors"
          >
            解鎖紀錄
          </Link>
          <Link
            href="/admin/courses/new"
            className="px-5 py-2.5 bg-neon text-dark font-space text-xs font-bold tracking-wider rounded-xl hover:bg-neon/90 transition-colors"
          >
            + 新增課程
          </Link>
        </div>
      </div>

      <CoursesClient initialCourses={serialized} />
    </div>
  )
}
