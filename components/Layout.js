import Link from 'next/link'
import { useCart } from '../lib/cart'
import WhatsAppFloat from './WhatsAppFloat'

export default function Layout({ children }) {
  const { totalItems } = useCart()

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          {/* Logo / Home */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
              <span className="text-white text-sm font-bold">M</span>
            </div>
            <span className="font-medium text-sm hidden sm:inline">Malaysia Craft</span>
          </Link>

          {/* Nav */}
          <nav className="flex items-center gap-4">
            <Link href="/" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
              首页
            </Link>
            <Link href="/?cat=服饰" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
              服饰
            </Link>
            <Link href="/?cat=工艺品" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">
              工艺品
            </Link>

            {/* Cart link with badge */}
            <Link href="/cart" className="relative p-2 -mr-2">
              <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
              </svg>
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </Link>
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 mt-12">
        <div className="max-w-6xl mx-auto px-4 text-center text-xs text-gray-400">
          <p className="mb-1">Malaysia Craft 马来西亚手作 &copy; 2026</p>
          <p>WhatsApp 下单 · 全马配送</p>
        </div>
      </footer>

      {/* Floating WhatsApp contact */}
      <WhatsAppFloat />
    </div>
  )
}
