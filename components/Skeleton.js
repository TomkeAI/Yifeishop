/**
 * 骨架屏 —— 商品卡片加载占位
 */
export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden animate-pulse">
      <div className="aspect-[4/5] bg-gray-100" />
      <div className="p-3 space-y-2">
        <div className="h-2 w-12 bg-gray-100 rounded" />
        <div className="h-3 w-full bg-gray-100 rounded" />
        <div className="h-3 w-1/3 bg-gray-100 rounded" />
        <div className="h-7 w-full bg-gray-100 rounded-lg" />
      </div>
    </div>
  )
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="product-grid">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  )
}

export function CartSkeleton() {
  return (
    <div className="page-container max-w-2xl animate-pulse">
      <div className="h-5 w-20 bg-gray-100 rounded mb-1" />
      <div className="h-3 w-24 bg-gray-100 rounded mb-6" />
      <div className="space-y-3 mb-8">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex gap-3 bg-white rounded-xl border border-gray-100 p-3">
            <div className="w-20 h-24 bg-gray-100 rounded-lg shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-3/4 bg-gray-100 rounded" />
              <div className="h-2 w-12 bg-gray-100 rounded" />
              <div className="h-3 w-16 bg-gray-100 rounded" />
              <div className="h-6 w-24 bg-gray-100 rounded" />
            </div>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-xl border border-gray-100 p-4 space-y-3">
        <div className="h-3 w-full bg-gray-100 rounded" />
        <div className="h-3 w-full bg-gray-100 rounded" />
        <div className="h-4 w-full bg-gray-100 rounded" />
        <div className="h-10 w-full bg-gray-100 rounded-lg" />
      </div>
    </div>
  )
}
