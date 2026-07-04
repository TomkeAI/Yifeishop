import { useState } from 'react'
import { useCart } from '../lib/cart'
import { useI18n } from '../lib/i18n'
import { WHATSAPP_NUMBER } from '../lib/config'
import { formatPrice } from '../lib/format'
import { saveOrder, buildOrderMessage } from '../lib/orders'
import { validateShipping } from './ShippingForm'

/**
 * WhatsApp 下单按钮
 * 流程：1. 校验收货信息 → 2. 调 API 生成订单号 → 3. 存 localStorage → 4. 跳 WhatsApp → 5. 清空购物车
 */
export default function WhatsAppOrderButton({ onOrderSent, shippingInfo, disabled = false }) {
  const { cart, totalPrice, clearCart } = useCart()
  const { t, lang } = useI18n()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleOrder = async () => {
    if (cart.length === 0) return
    setError(null)

    // 校验收货信息
    if (!validateShipping(shippingInfo)) {
      setError(t('cart.fill_required'))
      return
    }

    setLoading(true)

    try {
      // 获取运输方式标签
      const SHIPPING_LABELS = { jt: 'J&T Express', pos: 'Pos Laju', self: 'Self-pickup / 面交' }

      const shipping = {
        name: shippingInfo.name,
        phone: shippingInfo.phone,
        address: shippingInfo.address,
        method: SHIPPING_LABELS[shippingInfo.method] || shippingInfo.method,
      }

      // 1. 调 API 生成订单号
      let order
      try {
        const res = await fetch('/api/order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: cart, total: totalPrice, shipping }),
        })
        if (res.ok) {
          order = await res.json()
        }
      } catch (e) {
        // API 失败时本地生成 fallback 订单号
      }

      // Fallback：本地生成
      if (!order) {
        const now = new Date()
        const dateStr = now.getFullYear().toString() +
          String(now.getMonth() + 1).padStart(2, '0') +
          String(now.getDate()).padStart(2, '0')
        const rand = Math.floor(1000 + Math.random() * 9000)
        order = {
          orderNo: `MC-${dateStr}-${rand}`,
          createdAt: now.toISOString(),
          status: 'sent',
          items: cart,
          total: totalPrice,
          shipping,
        }
      }

      // 2. 存入 localStorage 订单历史
      saveOrder({ ...order, status: 'sent' })

      // 3. 构建 WhatsApp 消息
      const message = buildOrderMessage({ ...order, shipping }, lang)
      const encoded = encodeURIComponent(message)
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encoded}`

      // 4. 通知父组件 + 打开 WhatsApp
      if (onOrderSent) onOrderSent(order.orderNo)

      window.open(url, '_blank')

      // 5. 立即清空购物车（修复竞态：不再 setTimeout）
      clearCart()
    } catch (e) {
      console.error('Order failed:', e)
      setError(e.message || 'Order failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      {error && (
        <p className="text-[11px] text-red-500 mb-2 text-center">{error}</p>
      )}
      <button
        onClick={handleOrder}
        disabled={disabled || cart.length === 0 || loading}
        className="btn-whatsapp py-3.5 text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
        {loading ? t('common.loading') : t('cart.place_order')}
      </button>
      <p className="text-[11px] text-gray-400 text-center mt-2">
        {t('cart.checkout_note')}
      </p>
    </div>
  )
}
