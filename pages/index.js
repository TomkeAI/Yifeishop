import { useRouter } from 'next/router'
import Link from 'next/link'
import Head from 'next/head'
import { useMemo, useState } from 'react'
import ProductCard from '../components/ProductCard'
import SearchBar from '../components/SearchBar'
import { useI18n } from '../lib/i18n'
import { SITE } from '../lib/config'
import staticProducts from '../data/products'
import { getProductsFromKV, isKVAvailable } from '../lib/kv'

export async function getServerSideProps() {
  let products = null
  if (isKVAvailable()) {
    products = await getProductsFromKV()
  }
  // 回退到静态数据
  if (!products || products.length === 0) {
    products = staticProducts
  }
  return { props: { products } }
}

export default function HomePage({ products: serverProducts }) {
  const router = useRouter()
  const { cat } = router.query
  const { t, productName, lang } = useI18n()
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('default')

  const filtered = useMemo(() => {
    let list = cat ? serverProducts.filter(p => p.category === cat) : serverProducts

    // 搜索
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        (p.nameEn || '').toLowerCase().includes(q) ||
        (p.nameMs || '').toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q)
      )
    }

    // 排序
    const sorted = [...list]
    if (sort === 'price-low') {
      sorted.sort((a, b) => a.price - b.price)
    } else if (sort === 'price-high') {
      sorted.sort((a, b) => b.price - a.price)
    } else if (sort === 'name') {
      sorted.sort((a, b) => productName(a).localeCompare(productName(b)))
    }
    return sorted
  }, [cat, search, sort, productName, serverProducts])

  const featured = serverProducts.filter(p => p.featured)

  const categoryTitle = cat ? t(cat === '服饰' ? 'nav.fashion' : 'nav.handicraft') : ''

  return (
    <div className="page-container">
      <Head>
        <title>{SITE.name} · {SITE.nameZh}</title>
        <meta name="description" content={SITE.description} />
        <link rel="canonical" href={SITE.url} />
      </Head>

      {/* Hero section (mobile friendly compact) */}
      {!cat && !search && (
        <section className="mb-8">
          <div className="rounded-2xl bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 p-6 md:p-10 text-white">
            <h1 className="text-xl md:text-2xl font-bold mb-2">
              {t('home.hero_title')}
            </h1>
            <p className="text-sm md:text-base text-brand-200 mb-4 max-w-md">
              {t('home.hero_subtitle')}
            </p>
            <div className="flex gap-2">
              <Link href="/?cat=服饰" className="px-4 py-2 rounded-lg bg-white/20 text-white text-sm font-medium hover:bg-white/30 transition-colors">
                {t('home.browse_fashion')}
              </Link>
              <Link href="/?cat=工艺品" className="px-4 py-2 rounded-lg bg-white/20 text-white text-sm font-medium hover:bg-white/30 transition-colors">
                {t('home.browse_handicraft')}
              </Link>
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
            &larr; {t('common.all_products')}
          </button>
          <h1 className="text-lg font-bold text-gray-900">{categoryTitle}</h1>
        </div>
      )}

      {/* Featured section (only on homepage, no search) */}
      {!cat && !search && (
        <section className="mb-8">
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">
            {t('home.featured')}
          </h2>
          <div className="product-grid">
            {featured.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* All products with search & sort */}
      <section>
        {!cat && !search && (
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">
            {t('home.all_products')}
          </h2>
        )}

        <SearchBar
          value={search}
          onChange={setSearch}
          sort={sort}
          onSortChange={setSort}
        />

        {search && (
          <p className="text-xs text-gray-400 mb-3">
            {t('home.results', { count: filtered.length })}
          </p>
        )}

        {filtered.length === 0 ? (
          <p className="text-gray-400 text-sm py-8 text-center">{t('home.no_products')}</p>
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
