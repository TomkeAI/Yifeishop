import Link from 'next/link'
import { useCart } from '../lib/cart'
import { useI18n } from '../lib/i18n'
import { formatPrice, calcSubtotal } from '../lib/format'
import StockBadge from './StockBadge'

export default function ProductCard({ product }) {
  const { addItem } = useCart()
  const { t, productName } = useI18n()

  const handleQuickAdd = (e) => {
    e.preventDefault()
    e.stopPropagation()
    // 快速加入：无规格选择，适合无规格或 Free Size 商品
    addItem(product, 1)
  }

  const outOfStock = product.stock === 0

  return (
    <div className="group bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-200">
      {/* Clickable image links to detail */}
      <Link href={`/products/${product.id}`}>
        <div className="aspect-[4/5] bg-gray-50 overflow-hidden cursor-pointer relative">
          <img
            src={product.image}
            alt={productName(product)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          {/* Stock badge on image */}
          <div className="absolute top-2 left-2">
            <StockBadge stock={product.stock} />
          </div>
          {/* Discount badge */}
          {product.originalPrice && (
            <div className="absolute top-2 right-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
              -{Math.round((1 - product.price / product.originalPrice) * 100)}%
            </div>
          )}
        </div>
      </Link>

      {/* Product info */}
      <div className="p-3">
        <Link href={`/products/${product.id}`}>
          <span className="text-[10px] uppercase tracking-wider text-gray-400">
            {t(product.category === '服饰' ? 'nav.fashion' : 'nav.handicraft')}
          </span>
          <h3 className="text-sm font-medium text-gray-900 mt-0.5 line-clamp-1 hover:text-brand-600 transition-colors">
            {productName(product)}
          </h3>
        </Link>

        {/* Price */}
        <div className="flex items-center gap-1.5 mt-1.5">
          <span className="text-sm font-bold text-brand-600">
            {formatPrice(product.price)}
          </span>
          {product.originalPrice && (
            <span className="text-xs text-gray-400 line-through">
              {formatPrice(product.originalPrice)}
            </span>
          )}
        </div>

        {/* Quick add button */}
        <button
          onClick={handleQuickAdd}
          disabled={outOfStock}
          className="mt-2 w-full py-2 rounded-lg text-xs font-medium border border-brand-200 text-brand-700 hover:bg-brand-50 active:bg-brand-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {outOfStock ? t('product.out_of_stock') : t('product.add_to_cart')}
        </button>
      </div>
    </div>
  )
}
