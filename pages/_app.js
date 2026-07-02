import React from 'react'
import { CartProvider } from '../lib/cart'
import Layout from '../components/Layout'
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
      <CartProvider>
        <Layout>
          <Component {...pageProps} />
        </Layout>
      </CartProvider>
    </ErrorBoundary>
  )
}
