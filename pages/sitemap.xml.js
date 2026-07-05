import staticProducts from '../data/products'
import { SITE } from '../lib/config'
import { getProductsFromKV, isKVAvailable } from '../lib/kv'

export async function getServerSideProps({ res }) {
  const baseUrl = SITE.url

  let products = null
  if (isKVAvailable()) {
    products = await getProductsFromKV()
  }
  if (!products || products.length === 0) {
    products = staticProducts
  }

  const staticPages = [
    { url: '', priority: '1.0', changefreq: 'weekly' },
    { url: '/cart', priority: '0.6', changefreq: 'monthly' },
    { url: '/orders', priority: '0.5', changefreq: 'monthly' },
    { url: '/privacy', priority: '0.3', changefreq: 'yearly' },
    { url: '/terms', priority: '0.3', changefreq: 'yearly' },
  ]

  const productPages = products.map(p => ({
    url: `/products/${p.id}`,
    priority: '0.8',
    changefreq: 'weekly',
  }))

  const allPages = [...staticPages, ...productPages]

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPages
  .map(
    page => `  <url>
    <loc>${baseUrl}${page.url}</loc>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`

  res.setHeader('Content-Type', 'application/xml')
  res.write(sitemap)
  res.end()

  return { props: {} }
}

export default function Sitemap() {
  return null
}
