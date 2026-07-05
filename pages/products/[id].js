import { useState } from 'react'
import Link from 'next/link'
import Head from 'next/head'
import { useCart } from '../../lib/cart'
import { useI18n } from '../../lib/i18n'
import { WHATSAPP_NUMBER, SITE } from '../../lib/config'
import { formatPrice } from '../../lib/format'
import StockBadge from '../../components/StockBadge'
import ProductCard from '../../components/ProductCard'
import staticProducts from '../../data/products'
import { getProductsFromKV, isKVAvailable } from '../../lib/kv'

export async function getServerSideProps({ params }) {
  let products = null
  if (isKVAvailable()) {
    products = await getProductsFromKV()
  }
  if (!products || products.length === 0) {
    products = staticProducts
  }

  const product = products.find(p => p.id === params.id) || null
  if (!product) {
    return { notFound: true }
  }

  const related = products
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 4)

  return { props: { product, related } }
}

export default function ProductDetail({ product, related }) {
  const { addItem, cart } = useCart()
  const { t, lang, productName, productDesc } = useI18n()
  const [selectedSize, setSelectedSize] = useState(null)
  const [selectedColor, setSelectedColor] = useState(null)
  const [showVariantError, setShowVariantError] = useState(false)
  const [added, setAdded] = useState(false)

  if (!product) {
    return (
      <div className="page-container text-center py-16">
        <p className="text-gray-400 mb-4">商品未找到</p>
        <Link href="/" className="text-sm text-brand-600 hover:underline">
          &larr; {t('404.back_home')}
        </Link>
      </div>
    )
  }

  const hasVariants = product.variants && (product.variants.sizes || product.variants.colors)
  const outOfStock = product.stock === 0

  // 当前在购物车中的数量
  const cartCount = cart
    .filter(item => item.id === product.id)
    .reduce((sum, item) => sum + item.quantity, 0)

  const handleAddToCart = () => {
    // 如果有规格但没选，提示
    if (hasVariants) {
      if (product.variants.sizes && product.variants.sizes.length > 1 && !selectedSize) {
        setShowVariantError(true)
        return
      }
    }

    const options = {}
    if (selectedSize) options.size = selectedSize
    if (selectedColor) {
      const colorObj = product.variants?.colors?.find(c => c.id === selectedColor)
      if (colorObj) {
        options.color = lang === 'en' ? colorObj.labelEn : lang === 'ms' ? colorObj.labelMs : colorObj.label
      }
    }

    addItem(product, 1, options)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  // 获取颜色标签
  const colorLabel = (color) => {
    if (lang === 'en') return color.labelEn
    if (lang === 'ms') return color.labelMs
    return color.label
  }

  // WhatsApp 询价
  const inquiryMessage = encodeURIComponent(
    lang === 'en'
      ? `Hi, I'm interested in:\n${productName(product)} - ${formatPrice(product.price)}\n\nIs it available?`
      : lang === 'ms'
      ? `Hi, saya berminat dengan:\n${productName(product)} - ${formatPrice(product.price)}\n\nAdakah tersedia?`
      : `Hi, 我想购买:\n${productName(product)} × 1 - ${formatPrice(product.price)}\n\n请确认库存和运费。`
  )
  const inquiryUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${inquiryMessage}`

  // 获取规格值标签
  const specValue = (spec) => {
    if (lang === 'en' && spec.valueEn) return spec.valueEn
    return spec.value
  }
  const specLabel = (spec) => {
    if (lang === 'en' && spec.labelEn) return spec.labelEn
    return spec.label
  }

  return (
    <div className="page-container">
      <Head>
        <title>{productName(product)} - {SITE.name}</title>
        <meta name="description" content={productDesc(product)} />
        <meta property="og:title" content={`${productName(product)} - ${SITE.name}`} />
        <meta property="og:description" content={productDesc(product)} />
        <meta property="og:image" content={product.image} />
        <link rel="canonical" href={`${SITE.url}/products/${product.id}`} />
      </Head>

      <Link href="/" className="inline-flex items-center text-xs text-gray-400 hover:text-gray-600 mb-4">
        &larr; {t('product.back')}
      </Link>

      <div className="md:flex md:gap-8 md:items-start">
        <div className="md:w-1/2 mb-6 md:mb-0">
          <div className="aspect-[4/5] bg-gray-50 rounded-2xl overflow-hidden">
            <img src={product.image} alt={productName(product)} className="w-full h-full object-cover" />
          </div>
        </div>

        <div className="md:w-1/2 md:sticky md:top-20">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase tracking-wider text-gray-400">
              {t(product.category === '服饰' ? 'nav.fashion' : 'nav.handicraft')}
            </span>
            <StockBadge stock={product.stock} />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mt-1 mb-2">{productName(product)}</h1>

          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl font-bold text-brand-600">{formatPrice(product.price)}</span>
            {product.originalPrice && (
              <>
                <span className="text-sm text-gray-400 line-through">{formatPrice(product.originalPrice)}</span>
                <span className="text-xs text-red-500 font-medium bg-red-50 px-2 py-0.5 rounded-full">
                  -{Math.round((1 - product.price / product.originalPrice) * 100)}%
                </span>
              </>
            )}
          </div>

          <p className="text-sm text-gray-600 leading-relaxed mb-4">{productDesc(product)}</p>

          {/* SKU */}
          <p className="text-[11px] text-gray-400 mb-4">{t('product.sku')}: {product.sku}</p>

          {/* Variants: Size */}
          {hasVariants && product.variants.sizes && (
            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-600 mb-2">
                {t('product.size')}
              </label>
              <div className="flex flex-wrap gap-2">
                {product.variants.sizes.map(size => (
                  <button
                    key={size}
                    onClick={() => { setSelectedSize(size); setShowVariantError(false) }}
                    className={`min-w-[44px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      selectedSize === size
                        ? 'border-brand-500 bg-brand-50 text-brand-700'
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
              {showVariantError && (
                <p className="text-[11px] text-red-500 mt-1">{t('product.select_size')}</p>
              )}
            </div>
          )}

          {/* Variants: Color */}
          {hasVariants && product.variants.colors && (
            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-600 mb-2">
                {t('product.color')}{selectedColor ? `: ${colorLabel(product.variants.colors.find(c => c.id === selectedColor))}` : ''}
              </label>
              <div className="flex flex-wrap gap-2">
                {product.variants.colors.map(color => (
                  <button
                    key={color.id}
                    onClick={() => setSelectedColor(color.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      selectedColor === color.id
                        ? 'border-brand-500 bg-brand-50 text-brand-700'
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-gray-200"
                      style={{ backgroundColor: color.hex }}
                    />
                    {colorLabel(color)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* In cart indicator */}
          {cartCount > 0 && (
            <p className="text-xs text-brand-600 mb-3">{t('product.in_cart', { qty: cartCount })}</p>
          )}

          {/* Action buttons */}
          <div className="flex flex-col gap-2">
            <button
              onClick={handleAddToCart}
              disabled={outOfStock}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {outOfStock
                ? t('product.out_of_stock')
                : added
                ? `✓ ${t('product.added')}!`
                : `+ ${t('product.add_to_cart')}`}
            </button>
            <a href={inquiryUrl} target="_blank" rel="noopener noreferrer" className="btn-outline text-center text-sm">
              {t('product.whatsapp_inquiry')}
            </a>
          </div>

          {/* Trust badges */}
          <div className="mt-8 pt-6 border-t border-gray-100">
            <div className="flex items-center gap-3 text-xs text-gray-500 flex-wrap">
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
                {t('product.all_delivery')}
              </span>
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {t('product.handmade')}
              </span>
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                {t('product.whatsapp_order')}
              </span>
            </div>
          </div>

          {/* Specs */}
          {product.specs && product.specs.length > 0 && (
            <div className="mt-6 pt-6 border-t border-gray-100">
              <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-3">
                {t('product.specs')}
              </h3>
              <dl className="space-y-1.5">
                {product.specs.map((spec, i) => (
                  <div key={i} className="flex justify-between text-xs">
                    <dt className="text-gray-500">{specLabel(spec)}</dt>
                    <dd className="text-gray-900 font-medium">{specValue(spec)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Related products */}
      {related && related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">
            {t('product.related')}
          </h2>
          <div className="product-grid">
            {related.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
