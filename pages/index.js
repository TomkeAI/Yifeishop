import { useRouter } from 'next/router'
import products from '../data/products'
import ProductCard from '../components/ProductCard'

export default function HomePage() {
  const router = useRouter()
  const { cat } = router.query

  const filtered = cat
    ? products.filter(p => p.category === cat)
    : products

  const featured = products.filter(p => p.featured)

  return (
    <div className="page-container">
      {/* Hero section (mobile friendly compact) */}
      {!cat && (
        <section className="mb-8">
          <div className="rounded-2xl bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 p-6 md:p-10 text-white">
            <h1 className="text-xl md:text-2xl font-bold mb-2">
              马来西亚手作 · 直送到家
            </h1>
            <p className="text-sm md:text-base text-brand-200 mb-4 max-w-md">
              Batik 蜡染 · Songket 宋吉锦 · 藤编 · 手工木雕
            </p>
            <div className="flex gap-2">
              <a href="/?cat=服饰" className="px-4 py-2 rounded-lg bg-white/20 text-white text-sm font-medium hover:bg-white/30 transition-colors">
                浏览服饰
              </a>
              <a href="/?cat=工艺品" className="px-4 py-2 rounded-lg bg-white/20 text-white text-sm font-medium hover:bg-white/30 transition-colors">
                浏览工艺品
              </a>
            </div>
          </div>
        </section>
      )}

      {/* Category title */}
      {cat && (
        <div className="mb-6">
          <button
            onClick={() => router.push('/')}
            className="text-xs text-gray-400 hover:text-gray-600 mb-2 inline-block"
          >
            &larr; 全部商品
          </button>
          <h1 className="text-lg font-bold text-gray-900">{cat}</h1>
        </div>
      )}

      {/* Featured section (only on homepage) */}
      {!cat && (
        <section className="mb-8">
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">
            精选推荐
          </h2>
          <div className="product-grid">
            {featured.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* All products */}
      <section>
        {!cat && (
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">
            全部商品
          </h2>
        )}
        {filtered.length === 0 ? (
          <p className="text-gray-400 text-sm py-8 text-center">暂无商品</p>
        ) : (
          <div className="product-grid">
            {filtered.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
