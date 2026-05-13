import ProductSkeleton from '@/components/shop/ProductSkeleton'

export default function ShopLoading() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-10 flex gap-8">
      {/* Sidebar skeleton */}
      <aside className="w-64 shrink-0 space-y-6 animate-pulse">
        <div className="h-3 w-16 bg-white/10 rounded" />
        {Array(6).fill(0).map((_, i) => (
          <div key={i} className="h-8 bg-white/5 rounded-lg" />
        ))}
        <div className="h-3 w-20 bg-white/10 rounded mt-6" />
        <div className="h-4 bg-white/5 rounded" />
      </aside>

      {/* Grid skeleton */}
      <div className="flex-1">
        <div className="flex justify-between mb-6">
          <div className="h-4 w-24 bg-white/10 rounded animate-pulse" />
          <div className="h-7 w-32 bg-white/5 rounded-lg animate-pulse" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array(6).fill(0).map((_, i) => (
            <ProductSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  )
}
