import { Suspense } from 'react'
import { prisma } from '@/lib/prisma'
import FilterSidebar from '@/components/shop/FilterSidebar'
import ProductCard from '@/components/shop/ProductCard'
import ShopToolbar from '@/components/shop/ShopToolbar'
import ProductSkeleton from '@/components/shop/ProductSkeleton'

export const metadata = { title: '商城 | Vibe Racer' }

const VALID_CATEGORIES = ['CAR', 'DRIFT', 'CRAWLER', 'ACCESSORY', 'BUNDLE']
const PRICE_MAX = 30000

async function getProducts(searchParams) {
  const category = searchParams?.category?.toUpperCase()
  const sort     = searchParams?.sort ?? 'newest'
  const q        = searchParams?.q?.trim()
  const minPrice = Number(searchParams?.minPrice ?? 0)
  const maxPrice = Number(searchParams?.maxPrice ?? PRICE_MAX)

  const where = {
    isActive: true,
    ...(category && VALID_CATEGORIES.includes(category) && { category }),
    ...(q && { name: { contains: q, mode: 'insensitive' } }),
    price: { gte: minPrice, lte: maxPrice },
  }

  const orderBy =
    sort === 'price_asc'  ? { price: 'asc' } :
    sort === 'price_desc' ? { price: 'desc' } :
                            { createdAt: 'desc' }

  return prisma.product.findMany({ where, orderBy })
}

export default async function ShopPage({ searchParams }) {
  const products = await getProducts(searchParams)

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="font-bebas text-4xl tracking-widest text-[#E8E8F0]">商城</h1>
        <p className="text-sm text-[#E8E8F0]/40 mt-1">RC 遙控車、配件與課程套組</p>
      </div>

      <div className="flex gap-10">
        {/* ── 左側 Sidebar ── */}
        <div className="w-60 shrink-0">
          <Suspense>
            <FilterSidebar />
          </Suspense>
        </div>

        {/* ── 右側內容 ── */}
        <div className="flex-1 min-w-0">
          {/* Toolbar */}
          <Suspense>
            <ShopToolbar total={products.length} />
          </Suspense>

          {/* Grid */}
          {products.length === 0 ? (
            <div className="py-24 text-center text-[#E8E8F0]/30">
              <p className="text-4xl mb-3">🔍</p>
              <p className="font-space text-sm">沒有符合的商品</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
