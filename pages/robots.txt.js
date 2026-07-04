import { SITE } from '../lib/config'

export async function getServerSideProps({ res }) {
  const baseUrl = SITE.url

  const robots = `User-agent: *
Allow: /
Disallow: /api/
Disallow: /cart

Sitemap: ${baseUrl}/sitemap.xml`

  res.setHeader('Content-Type', 'text/plain')
  res.write(robots)
  res.end()

  return { props: {} }
}

export default function Robots() {
  return null
}
