import { useState } from 'react'
import Link from 'next/link'
import Head from 'next/head'
import { useCart } from '../lib/cart'
import { useI18n } from '../lib/i18n'
import { formatPrice, calcSubtotal } from '../lib/format'
import WhatsAppOrderButton from '../components/WhatsAppOrderButton'
import ShippingForm from '../components/ShippingForm'
import { CartSkeleton } from '../components/Skeleton'
import { SITE } from '../lib/config'

export default function CartPage() {
  const { cart, removeItem, updateQuantity, totalPrice, totalItems, ready } = useCart()
  const { t, productName, lang } = useI18n()
  const [orderSent, setOrderSent] = useState(false)
  const [orderNo, setOrderNo] = useState(null)
  const [shippingInfo, setShippingInfo] = useState(null)

  // 订单刚发送成功
  if (orderSent && cart.length === 0) {
    return (
      <div className="page-container text-center py-16">
        <Head>
          <title>{t('cart.order_sent')} - {SITE.name}</title>
        </Head>
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-50 flex items-center justify-center">
          <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-lg font-bold text-gray-900 mb-2">{t('cart.order_sent')}</h2>
        {orderNo && (
          <p className="text-sm text-brand-600 mb-1 font-medium">
            {t('cart.order_no')}: {orderNo}
          </p>
        )}
        <p className="text-sm text-gray-500 mb-1">{t('cart.order_sent_desc')}</p>
        <p className="text-sm text-gray-400 mb-6">{t('cart.order_sent_desc2')}</p>
        <div className="flex flex-col gap-2 max-w-xs mx-auto">
          <Link href="/" className="btn-primary">
            {t('cart.continue_browsing')}
          </Link>
          <Link href="/orders" className="btn-outline text-sm">
            {t('nav.orders')}
          </Link>
        </div>
      </div>
    )
  }

  // Loading state
  if (!ready) {
    return <CartSkeleton />
  }

  // 购物车确实为空
  if (cart.length === 0) {
    return (
      <div className="page-container text-center py-16">
        <Head>
          <title>{t('cart.title')} - {SITE.name}</title>
        </Head>
        <div className="mb-4">
          <svg className="w-16 h-16 mx-auto text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
          </svg>
        </div>
        <h2 className="text-lg font-medium text-gray-900 mb-2">{t('cart.empty')}</h2>
        <p className="text-sm text-gray-400 mb-6">{t('cart.empty_desc')}</p>
        <Link href="/" className="btn-primary inline-flex">
          {t('cart.browse')}
        </Link>
      </div>
    )
  }

  return (
    <div className="page-container max-w-2xl">
      <Head>
        <title>{t('cart.title')} - {SITE.name}</title>
      </Head>
      <h1 className="text-lg font-bold text-gray-900 mb-1">{t('cart.title')}</h1>
      <p className="text-xs text-gray-400 mb-6">{t('cart.items', { count: totalItems })}</p>

      {/* Cart items */}
      <div className="space-y-3 mb-8">
        {cart.map(item => (
          <div
            key={item._key}
            className="flex gap-3 bg-white rounded-xl border border-gray-100 p-3"
          >
            {/* Product image */}
            <div className="w-20 h-24 rounded-lg bg-gray-50 overflow-hidden shrink-0">
              <img
                src={item.image}
                alt={productName(item)}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Details */}
            <div className="flex-1 min-w-0">
              <Link
                href={`/products/${item.id}`}
                className="text-sm font-medium text-gray-900 hover:text-brand-600 line-clamp-1"
              >
                {productName(item)}
              </Link>
              <p className="text-xs text-gray-400 mt-0.5">{t(item.category === '服饰' ? 'nav.fashion' : 'nav.handicraft')}</p>

              {/* Variant info */}
              {(item.size || item.color) && (
                <div className="flex gap-2 mt-0.5">
                  {item.size && (
                    <span className="text-[10px] text-gray-500 bg-gray-50 px-1.5 py-0.5 rounded">
                      {t('product.size')}: {item.size}
                    </span>
                  )}
                  {item.color && (
                    <span className="text-[10px] text-gray-500 bg-gray-50 px-1.5 py-0.5 rounded">
                      {t('product.color')}: {item.color}
                    </span>
                  )}
                </div>
              )}

              <p className="text-sm font-bold text-brand-600 mt-1">
                {formatPrice(calcSubtotal(item.price, item.quantity))}
              </p>

              {/* Quantity controls */}
              <div className="flex items-center gap-0 mt-2">
                <button
                  onClick={() => updateQuantity(item._key, item.quantity - 1)}
                  className="w-8 h-8 rounded-l-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 text-sm"
                >
                  -
                </button>
                <span className="w-10 h-8 border-t border-b border-gray-200 flex items-center justify-center text-sm font-medium text-gray-900">
                  {item.quantity}
                </span>
                <button
                  onClick={() => updateQuantity(item._key, item.quantity + 1)}
                  className="w-8 h-8 rounded-r-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 text-sm"
                >
                  +
                </button>
                <button
                  onClick={() => removeItem(item._key)}
                  className="ml-3 text-xs text-gray-400 hover:text-red-500 transition-colors"
                >
                  {t('cart.remove')}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Shipping info form */}
      <div className="bg-white rounded-xl border border-gray-100 p-4 mb-4">
        <h3 className="text-sm font-bold text-gray-900 mb-1">{t('cart.fill_info')}</h3>
        <p className="text-xs text-gray-400 mb-3">{t('cart.fill_info_desc')}</p>
        <ShippingForm onInfoChange={setShippingInfo} />
      </div>

      {/* Summary & Checkout */}
      <div className="bg-white rounded-xl border border-gray-100 p-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm text-gray-600">{t('cart.subtotal')}</span>
          <span className="text-sm text-gray-900">{formatPrice(totalPrice)}</span>
        </div>
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-gray-600">{t('cart.shipping')}</span>
          <span className="text-sm text-gray-400">{t('cart.shipping_cod')}</span>
        </div>
        <div className="border-t border-gray-100 pt-3 mb-4">
          <div className="flex items-center justify-between">
            <span className="text-base font-bold text-gray-900">{t('cart.total')}</span>
            <span className="text-xl font-bold text-brand-600">{formatPrice(totalPrice)}</span>
          </div>
        </div>

        {/* WhatsApp checkout button */}
        <WhatsAppOrderButton
          onOrderSent={(no) => {
            setOrderNo(no)
            setOrderSent(true)
          }}
          shippingInfo={shippingInfo}
        />
      </div>

      {/* Continue shopping */}
      <div className="text-center mt-6">
        <Link href="/" className="text-sm text-gray-400 hover:text-gray-600">
          &larr; {t('cart.continue_shopping')}
        </Link>
      </div>
    </div>
  )
}
