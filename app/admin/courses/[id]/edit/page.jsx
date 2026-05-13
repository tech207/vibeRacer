import { notFound } from 'next/navigation'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import CourseForm from '@/components/admin/CourseForm'

export const metadata = { title: '編輯課程 | Admin' }

export default async function EditCoursePage({ params }) {
  const { id } = await params

  const [course, products] = await Promise.all([
    prisma.course.findUnique({
      where: { id },
      include: { products: { select: { id: true, name: true, slug: true, category: true, price: true } } },
    }),
    prisma.product.findMany({
      where: { isActive: true },
      select: { id: true, name: true, slug: true, category: true, price: true },
      orderBy: { name: 'asc' },
    }),
  ])

  if (!course) notFound()

  return (
    <div className="space-y-6">
      <div>
        <nav className="flex items-center gap-2 font-space text-[10px] text-[#E8E8F0]/30 mb-3">
          <Link href="/admin/courses" className="hover:text-[#E8E8F0]/60 transition-colors">課程管理</Link>
          <span>/</span>
          <span className="text-[#E8E8F0]/60">編輯：{course.name}</span>
        </nav>
        <h1 className="font-bebas text-4xl tracking-widest text-[#E8E8F0]">編輯課程</h1>
      </div>
      <CourseForm course={course} products={products} />
    </div>
  )
}
