import Link from 'next/link'
import Head from 'next/head'
import { useI18n } from '../lib/i18n'
import { SITE } from '../lib/config'

export default function NotFoundPage() {
  const { t } = useI18n()

  return (
    <div className="page-container text-center py-20">
      <Head>
        <title>404 - {SITE.name}</title>
      </Head>
      <div className="mb-6">
        <span className="text-6xl font-bold text-brand-100">404</span>
      </div>
      <h2 className="text-lg font-medium text-gray-900 mb-2">{t('404.title')}</h2>
      <p className="text-sm text-gray-400 mb-8">{t('404.desc')}</p>
      <Link href="/" className="btn-primary inline-flex">
        {t('404.back_home')}
      </Link>
    </div>
  )
}
