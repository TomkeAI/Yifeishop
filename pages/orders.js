import { useState, useEffect } from 'react'
import Link from 'next/link'
import Head from 'next/head'
import { useI18n } from '../lib/i18n'
import { getOrders, buildOrderMessage } from '../lib/orders'
import { formatPrice, formatDate } from '../lib/format'
import { WHATSAPP_NUMBER, SITE } from '../lib/config'

export default function OrdersPage() {
  const { t, lang, productName } = useI18n()
  const [orders, setOrders] = useState([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setOrders(getOrders())
    setReady(true)
  }, [])

  const handleResend = (order) => {
    const message = buildOrderMessage(order, lang)
    const encoded = encodeURIComponent(message)
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`, '_blank')
  }

  return (
    <div className="page-container max-w-2xl">
      <Head>
        <title>{t('orders.title')} - {SITE.name}</title>
      </Head>
      <h1 className="text-lg font-bold text-gray-900 mb-6">{t('orders.title')}</h1>

      {!ready ? (
        <p className="text-sm text-gray-400 text-center py-8">{t('common.loading')}</p>
      ) : orders.length === 0 ? (
        <div className="text-center py-16">
          <div className="mb-4">
            <svg className="w-16 h-16 mx-auto text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
          </div>
          <h2 className="text-lg font-medium text-gray-900 mb-2">{t('orders.empty')}</h2>
          <p className="text-sm text-gray-400 mb-6">{t('orders.empty_desc')}</p>
          <Link href="/" className="btn-primary inline-flex">
            {t('orders.view_products')}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.orderNo} className="bg-white rounded-xl border border-gray-100 p-4">
              {/* Order header */}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-sm font-bold text-gray-900">{order.orderNo}</p>
                  <p className="text-xs text-gray-400">{formatDate(order.createdAt, lang)}</p>
                </div>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-50 text-amber-600">
                  {t('orders.status_sent')}
                </span>
              </div>

              {/* Order items */}
              <div className="space-y-1.5 mb-3">
                {order.items.map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <img
                      src={item.image}
                      alt=""
                      className="w-10 h-12 rounded object-cover bg-gray-50 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-700 line-clamp-1">{productName(item)}</p>
                      <p className="text-gray-400">
                        × {item.quantity}
                        {item.size && ` · ${item.size}`}
                        {item.color && ` · ${item.color}`}
                      </p>
                    </div>
                    <span className="text-gray-500 font-medium shrink-0">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Order total */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                <span className="text-sm font-bold text-gray-900">{t('orders.total')}</span>
                <span className="text-sm font-bold text-brand-600">{formatPrice(order.total)}</span>
              </div>

              {/* Resend button */}
              <button
                onClick={() => handleResend(order)}
                className="mt-3 w-full py-2 rounded-lg text-xs font-medium border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors flex items-center justify-center gap-1.5"
              >
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                {t('orders.resend')}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
