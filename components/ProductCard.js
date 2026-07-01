import Link from 'next/link'
import { useCart } from '../lib/cart'

export default function ProductCard({ product }) {
  const { addItem } = useCart()

  const handleQuickAdd = (e) => {
    // Button is now OUTSIDE Link, no event conflict
    addItem(product, 1)
  }

  return (
    <div className="group bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-200">
      {/* Clickable image links to detail */}
      <Link href={`/products/${product.id}`}>
        <div className="aspect-[4/5] bg-gray-50 overflow-hidden cursor-pointer">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        </div>
      </Link>

      {/* Product info */}
      <div className="p-3">
        <Link href={`/products/${product.id}`}>
          <span className="text-[10px] uppercase tracking-wider text-gray-400">
            {product.category}
          </span>
          <h3 className="text-sm font-medium text-gray-900 mt-0.5 line-clamp-1 hover:text-brand-600 transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* Price */}
        <div className="flex items-center gap-1.5 mt-1.5">
          <span className="text-sm font-bold text-brand-600">
            RM {product.price}
          </span>
          {product.originalPrice && (
            <span className="text-xs text-gray-400 line-through">
              RM {product.originalPrice}
            </span>
          )}
        </div>

        {/* Quick add button — OUTSIDE Link, no conflict */}
        <button
          onClick={handleQuickAdd}
          className="mt-2 w-full py-2 rounded-lg text-xs font-medium border border-brand-200 text-brand-700 hover:bg-brand-50 active:bg-brand-100 transition-colors"
        >
          + 加入购物车
        </button>
      </div>
    </div>
  )
}
