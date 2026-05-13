import { notFound } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import DownloadForm from '@/components/admin/DownloadForm'

export const metadata = { title: '編輯下載資源 | Admin' }

export default async function EditDownloadPage({ params }) {
  const { id } = await params

  const [download, courses] = await Promise.all([
    prisma.download.findUnique({
      where: { id },
      include: { course: { select: { id: true, name: true } } },
    }),
    prisma.course.findMany({
      where: { isActive: true },
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
  ])

  if (!download) notFound()

  return (
    <div className="space-y-6">
      <div>
        <nav className="flex items-center gap-2 font-space text-[10px] text-[#E8E8F0]/30 mb-3">
          <Link href="/admin/downloads" className="hover:text-[#E8E8F0]/60 transition-colors">下載資源管理</Link>
          <span>/</span>
          <span className="text-[#E8E8F0]/60">編輯：{download.name}</span>
        </nav>
        <h1 className="font-bebas text-4xl tracking-widest text-[#E8E8F0]">編輯下載資源</h1>
      </div>
      <DownloadForm download={download} courses={courses} />
    </div>
  )
}
