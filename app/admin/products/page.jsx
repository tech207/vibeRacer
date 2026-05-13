import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import ProductsClient from '@/components/admin/ProductsClient'

export const dynamic = 'force-dynamic'
export const metadata = { title: '商品管理 | Admin' }

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: 'desc' },
  })

  const serialized = products.map((p) => ({
    ...p,
    images: Array.isArray(p.images) ? p.images : [],
    createdAt: p.createdAt.toISOString(),
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-bebas text-4xl tracking-widest text-[#E8E8F0]">商品管理</h1>
          <p className="font-space text-xs text-[#E8E8F0]/30 mt-1">共 {products.length} 筆商品</p>
        </div>
        <Link
          href="/admin/products/new"
          className="px-5 py-2.5 bg-neon text-dark font-space text-xs font-bold tracking-wider rounded-xl hover:bg-neon/90 transition-colors"
        >
          + 新增商品
        </Link>
      </div>

      <ProductsClient initialProducts={serialized} />
    </div>
  )
}
