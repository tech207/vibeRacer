import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import ProductGallery from '@/components/shop/ProductGallery'
import ProductActions from '@/components/shop/ProductActions'
import ProductDescription from '@/components/shop/ProductDescription'
import ProductCard from '@/components/shop/ProductCard'

// ── SEO ──────────────────────────────────────────────────────────────────────
export async function generateMetadata({ params }) {
  const product = await getProduct(params.id)
  if (!product) return {}
  const images = Array.isArray(product.images) ? product.images : []
  return {
    title: product.name,
    description: product.description.slice(0, 120),
    openGraph: {
      images: images[0] ? [{ url: images[0], alt: product.name }] : [],
    },
    twitter: {
      card: 'summary_large_image',
    },
  }
}

// ── Data ──────────────────────────────────────────────────────────────────────
async function getProduct(id) {
  return prisma.product.findFirst({
    where: {
      OR: [{ id }, { slug: id }],
      isActive: true,
    },
    include: {
      course: {
        select: { id: true, name: true, slug: true, level: true, duration: true, type: true },
      },
    },
  })
}

async function getRelated(category, excludeId) {
  return prisma.product.findMany({
    where: { category, isActive: true, NOT: { id: excludeId } },
    take: 4,
    orderBy: { createdAt: 'desc' },
  })
}

const CATEGORY_LABELS = {
  CAR: '遙控賽車', DRIFT: '漂移車', CRAWLER: '攀爬車',
  ACCESSORY: '配件', BUNDLE: '課程套組',
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default async function ProductPage({ params }) {
  const product = await getProduct(params.id)
  if (!product) notFound()

  const related = await getRelated(product.category, product.id)
  const images = Array.isArray(product.images) ? product.images : []

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">

      {/* ── Main grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">

        {/* Left: gallery */}
        <ProductGallery images={images} name={product.name} />

        {/* Right: info */}
        <div className="flex flex-col gap-5">

          {/* Category + brand */}
          <div className="flex items-center gap-3">
            <span className="font-space text-[10px] text-neon/70 uppercase tracking-widest
                             bg-neon/10 px-2 py-0.5 rounded">
              {CATEGORY_LABELS[product.category] ?? product.category}
            </span>
            <span className="text-xs text-[#E8E8F0]/30">{product.brand}</span>
          </div>

          {/* Name */}
          <h1 className="font-bebas text-5xl tracking-wider leading-none text-[#E8E8F0]">
            {product.name}
          </h1>

          {/* Price */}
          <div className="flex items-end gap-3">
            <span className="font-space text-3xl font-bold text-neon">
              NT${product.price.toLocaleString()}
            </span>
            {product.oldPrice && (
              <span className="font-space text-base text-[#E8E8F0]/30 line-through mb-0.5">
                NT${product.oldPrice.toLocaleString()}
              </span>
            )}
            {product.oldPrice && (
              <span className="text-xs bg-neon2/20 text-neon2 px-2 py-0.5 rounded font-space mb-0.5">
                省 NT${(product.oldPrice - product.price).toLocaleString()}
              </span>
            )}
          </div>

          {/* Stock */}
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${product.stock > 0 ? 'bg-neon' : 'bg-neon2'}`} />
            <span className="font-space text-xs text-[#E8E8F0]/50">
              {product.stock > 0 ? `庫存 ${product.stock} 件` : '補貨中'}
            </span>
          </div>

          <div className="h-px bg-white/5" />

          {/* Quantity + buttons */}
          <ProductActions product={{
            id: product.id,
            name: product.name,
            price: product.price,
            image: images[0] ?? null,
            slug: product.slug,
            category: product.category,
            type: 'product',
            productId: product.id,
            stock: product.stock,
          }} />

          {/* Description accordion */}
          <ProductDescription text={product.description} />

          {/* Course unlock block */}
          {product.course && (
            <div className="border border-yellow/30 bg-yellow/5 rounded-xl p-5">
              <p className="font-space text-[10px] text-yellow uppercase tracking-widest mb-3">
                🎓 購買此套組可解鎖課程
              </p>
              <p className="font-semibold text-[#E8E8F0] mb-2">{product.course.name}</p>
              <div className="flex items-center gap-4 text-xs text-[#E8E8F0]/50 font-space">
                <span>{product.course.duration}</span>
                <span>·</span>
                <span>{product.course.level}</span>
                <span>·</span>
                <span>{product.course.type}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Related products ── */}
      {related.length > 0 && (
        <section>
          <h2 className="font-bebas text-3xl tracking-widest mb-6 text-[#E8E8F0]">
            同類商品
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
