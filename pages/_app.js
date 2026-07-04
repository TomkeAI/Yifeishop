import React from 'react'
import Head from 'next/head'
import { CartProvider } from '../lib/cart'
import { LanguageProvider } from '../lib/i18n'
import Layout from '../components/Layout'
import { SITE } from '../lib/config'
import '../styles/globals.css'

function ErrorFallback({ error }) {
  console.error('App error:', error)
  return (
    <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
      <h2 style={{ fontSize: '18px', marginBottom: '12px', color: '#e53e3e' }}>
        页面加载出错
      </h2>
      <pre style={{ fontSize: '12px', whiteSpace: 'pre-wrap', maxWidth: '600px', margin: '0 auto', background: '#f7f7f7', padding: '16px', borderRadius: '8px' }}>
        {error?.message || error?.toString() || '未知错误'}
      </pre>
    </div>
  )
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }
  componentDidCatch(error, info) {
    console.error('React error:', error, info)
  }
  render() {
    if (this.state.hasError) {
      return <ErrorFallback error={this.state.error} />
    }
    return this.props.children
  }
}

export default function App({ Component, pageProps }) {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <CartProvider>
          <Head>
            <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
            <meta name="theme-color" content="#2b6c4d" />
            <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
            <meta name="description" content={SITE.description} />
            <meta property="og:site_name" content={SITE.name} />
            <meta property="og:type" content="website" />
            <meta property="og:url" content={SITE.url} />
            <meta property="og:title" content={`${SITE.name} · ${SITE.nameZh}`} />
            <meta property="og:description" content={SITE.description} />
          </Head>
          <Layout>
            <Component {...pageProps} />
          </Layout>
        </CartProvider>
      </LanguageProvider>
    </ErrorBoundary>
  )
}
