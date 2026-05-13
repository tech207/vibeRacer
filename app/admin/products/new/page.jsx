import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import ProductForm from '@/components/admin/ProductForm'

export const metadata = { title: '新增商品 | Admin' }

export default async function NewProductPage() {
  const courses = await prisma.course.findMany({
    where: { isActive: true },
    select: { id: true, name: true, level: true },
    orderBy: { name: 'asc' },
  })

  return (
    <div className="space-y-6">
      <div>
        <nav className="flex items-center gap-2 font-space text-[10px] text-[#E8E8F0]/30 mb-3">
          <Link href="/admin/products" className="hover:text-[#E8E8F0]/60 transition-colors">商品管理</Link>
          <span>/</span>
          <span className="text-[#E8E8F0]/60">新增商品</span>
        </nav>
        <h1 className="font-bebas text-4xl tracking-widest text-[#E8E8F0]">新增商品</h1>
      </div>
      <ProductForm courses={courses} />
    </div>
  )
}
