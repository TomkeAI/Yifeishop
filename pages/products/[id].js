import { useRouter } from 'next/router'
import Link from 'next/link'
import products from '../../data/products'
import { useCart } from '../../lib/cart'

export default function ProductDetail() {
  const router = useRouter()
  const { addItem, cart } = useCart()
  const { id, cat } = router.query

  // 关键：等 router.query 就绪后再找 product，避免 SSR 时因 query 未就绪导致 hydration 不匹配
  const product = router.isReady ? products.find(p => p.id === id) : null

  if (!router.isReady) {
    return (
      <div className="page-container text-center py-16">
        <div className="animate-pulse space-y-4">
          <div className="w-full aspect-[4/5] bg-gray-100 rounded-2xl max-w-md mx-auto" />
          <div className="h-4 bg-gray-100 rounded w-1/3 mx-auto" />
          <div className="h-6 bg-gray-100 rounded w-1/4 mx-auto" />
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="page-container text-center py-16">
        <p className="text-gray-400 mb-4">商品未找到</p>
        <Link href="/" className="text-sm text-brand-600 hover:underline">
          &larr; 返回首页
        </Link>
      </div>
    )
  }

  const cartItem = cart.find(item => item.id === product.id)
  const currentQty = cartItem ? cartItem.quantity : 0

  // Build WhatsApp quick order link (single product)
  const quickOrderMessage = encodeURIComponent(
    `Hi, 我想购买:\n${product.name} × 1 - RM${product.price}\n\n请确认库存和运费。`
  )
  const quickOrderUrl = `https://wa.me/60123456789?text=${quickOrderMessage}`

  return (
    <div className="page-container">
      {/* Back */}
      <Link
        href={cat ? `/?cat=${encodeURIComponent(cat)}` : '/'}
        className="inline-flex items-center text-xs text-gray-400 hover:text-gray-600 mb-4"
      >
        &larr; 返回
      </Link>

      <div className="md:flex md:gap-8 md:items-start">
        {/* Image */}
        <div className="md:w-1/2 mb-6 md:mb-0">
          <div className="aspect-[4/5] bg-gray-50 rounded-2xl overflow-hidden">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Info */}
        <div className="md:w-1/2 md:sticky md:top-20">
          <span className="text-xs uppercase tracking-wider text-gray-400">
            {product.category}
          </span>
          <h1 className="text-xl font-bold text-gray-900 mt-1 mb-2">
            {product.name}
          </h1>

          {/* Price */}
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl font-bold text-brand-600">
              RM {product.price}
            </span>
            {product.originalPrice && (
              <>
                <span className="text-sm text-gray-400 line-through">
                  RM {product.originalPrice}
                </span>
                <span className="text-xs text-red-500 font-medium bg-red-50 px-2 py-0.5 rounded-full">
                  -{Math.round((1 - product.price / product.originalPrice) * 100)}%
                </span>
              </>
            )}
          </div>

          {/* Description */}
          <p className="text-sm text-gray-600 leading-relaxed mb-6">
            {product.description}
          </p>

          {/* Current cart status */}
          {currentQty > 0 && (
            <p className="text-xs text-brand-600 mb-3">
              购物车中有 {currentQty} 件
            </p>
          )}

          {/* Actions */}
          <div className="flex flex-col gap-2">
            <button
              onClick={() => addItem(product, 1)}
              className="btn-primary"
            >
              + 加入购物车
            </button>

            <a
              href={quickOrderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline text-center text-sm"
            >
              直接 WhatsApp 询价
            </a>
          </div>

          {/* Extra info */}
          <div className="mt-8 pt-6 border-t border-gray-100">
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
                全马配送
              </span>
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                手工制作
              </span>
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                WhatsApp 下单
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
