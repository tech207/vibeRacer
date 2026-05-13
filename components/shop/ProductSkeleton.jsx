export default function ProductSkeleton() {
  return (
    <div className="flex flex-col bg-dark2 rounded-xl border border-white/5 overflow-hidden animate-pulse">
      {/* Image */}
      <div className="aspect-[4/3] bg-dark3" />
      {/* Body */}
      <div className="p-4 space-y-3">
        <div className="h-2.5 w-16 bg-white/10 rounded" />
        <div className="h-3.5 w-3/4 bg-white/10 rounded" />
        <div className="h-3.5 w-1/2 bg-white/10 rounded" />
        <div className="h-5 w-24 bg-white/10 rounded mt-2" />
      </div>
      {/* Button */}
      <div className="mx-4 mb-4 h-8 bg-white/5 rounded-lg" />
    </div>
  )
}
