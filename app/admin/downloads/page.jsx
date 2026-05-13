import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import DownloadsClient from '@/components/admin/DownloadsClient'

export const dynamic = 'force-dynamic'
export const metadata = { title: '下載資源管理 | Admin' }

export default async function AdminDownloadsPage() {
  const downloads = await prisma.download.findMany({
    orderBy: { createdAt: 'desc' },
    include: { course: { select: { id: true, name: true } } },
  })

  const serialized = downloads.map((d) => ({
    ...d,
    createdAt: d.createdAt.toISOString(),
  }))

  const total  = downloads.length
  const active = downloads.filter((d) => d.isActive).length
  const totalDownloads = downloads.reduce((s, d) => s + (d.downloadCount ?? 0), 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-bebas text-4xl tracking-widest text-[#E8E8F0]">下載資源管理</h1>
          <p className="font-space text-xs text-[#E8E8F0]/30 mt-1">
            共 {total} 筆資源 · {active} 筆上架中 · 累積下載 {totalDownloads.toLocaleString()} 次
          </p>
        </div>
        <Link
          href="/admin/downloads/new"
          className="px-5 py-2.5 bg-neon text-dark font-space text-xs font-bold tracking-wider rounded-xl hover:bg-neon/90 transition-colors"
        >
          + 新增資源
        </Link>
      </div>

      {/* ── Stats row ───────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: '軟體 & 驅動', count: downloads.filter((d) => d.type === 'SOFTWARE').length, cls: 'text-blue-400' },
          { label: '教材 PDF',   count: downloads.filter((d) => d.type === 'PDF').length,      cls: 'text-neon2' },
          { label: '產品手冊',   count: downloads.filter((d) => d.type === 'MANUAL').length,   cls: 'text-[#E8E8F0]/50' },
          { label: '課程解鎖',   count: downloads.filter((d) => d.permission === 'COURSE_UNLOCK').length, cls: 'text-yellow' },
        ].map(({ label, count, cls }) => (
          <div key={label} className="rounded-2xl border border-white/5 bg-dark2 px-5 py-4">
            <p className="font-space text-[10px] text-[#E8E8F0]/30 uppercase tracking-wider mb-1">{label}</p>
            <p className={`font-bebas text-3xl tracking-widest ${cls}`}>{count}</p>
          </div>
        ))}
      </div>

      <DownloadsClient initialDownloads={serialized} />
    </div>
  )
}
