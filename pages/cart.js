import { useState } from 'react'
import Link from 'next/link'

import { useCart } from '../lib/cart'
import WhatsAppOrderButton from '../components/WhatsAppOrderButton'

export default function CartPage() {
  const { cart, removeItem, updateQuantity, totalPrice, totalItems } = useCart()
  const [orderSent, setOrderSent] = useState(false)

  // 订单刚发送成功
  if (orderSent && cart.length === 0) {
    return (
      <div className="page-container text-center py-16">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-50 flex items-center justify-center">
          <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-lg font-bold text-gray-900 mb-2">订单已发送</h2>
        <p className="text-sm text-gray-500 mb-1">订单信息已通过 WhatsApp 发送给你。</p>
        <p className="text-sm text-gray-400 mb-6">请在你手机上确认收款 → 安排发货。</p>
        <div className="flex flex-col gap-2 max-w-xs mx-auto">
          <Link href="/" className="btn-primary">
            继续浏览商品
          </Link>
        </div>
      </div>
    )
  }

  // 购物车确实为空（没来过东西）
  if (cart.length === 0) {
    return (
      <div className="page-container text-center py-16">
        <div className="mb-4">
          <svg className="w-16 h-16 mx-auto text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
          </svg>
        </div>
        <h2 className="text-lg font-medium text-gray-900 mb-2">购物车是空的</h2>
        <p className="text-sm text-gray-400 mb-6">去逛逛，选几件心水的吧</p>
        <Link href="/" className="btn-primary inline-flex">
          浏览商品
        </Link>
      </div>
    )
  }

  return (
    <div className="page-container max-w-2xl">
      <h1 className="text-lg font-bold text-gray-900 mb-1">购物车</h1>
      <p className="text-xs text-gray-400 mb-6">共 {totalItems} 件商品</p>

      {/* Cart items */}
      <div className="space-y-3 mb-8">
        {cart.map(item => (
          <div
            key={item.id}
            className="flex gap-3 bg-white rounded-xl border border-gray-100 p-3"
          >
            {/* Product image */}
            <div className="w-20 h-24 rounded-lg bg-gray-50 overflow-hidden shrink-0">
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Details */}
            <div className="flex-1 min-w-0">
              <Link
                href={`/products/${item.id}`}
                className="text-sm font-medium text-gray-900 hover:text-brand-600 line-clamp-1"
              >
                {item.name}
              </Link>
              <p className="text-xs text-gray-400 mt-0.5">{item.category}</p>
              <p className="text-sm font-bold text-brand-600 mt-1">
                RM {item.price * item.quantity}
              </p>

              {/* Quantity controls */}
              <div className="flex items-center gap-0 mt-2">
                <button
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  className="w-8 h-8 rounded-l-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 text-sm"
                >
                  -
                </button>
                <span className="w-10 h-8 border-t border-b border-gray-200 flex items-center justify-center text-sm font-medium text-gray-900">
                  {item.quantity}
                </span>
                <button
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  className="w-8 h-8 rounded-r-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 text-sm"
                >
                  +
                </button>
                <button
                  onClick={() => removeItem(item.id)}
                  className="ml-3 text-xs text-gray-400 hover:text-red-500 transition-colors"
                >
                  删除
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary & Checkout */}
      <div className="bg-white rounded-xl border border-gray-100 p-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm text-gray-600">商品小计</span>
          <span className="text-sm text-gray-900">RM {totalPrice}</span>
        </div>
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-gray-600">运费</span>
          <span className="text-sm text-gray-400">到付 / 面议</span>
        </div>
        <div className="border-t border-gray-100 pt-3 mb-4">
          <div className="flex items-center justify-between">
            <span className="text-base font-bold text-gray-900">合计</span>
            <span className="text-xl font-bold text-brand-600">RM {totalPrice}</span>
          </div>
        </div>

        {/* WhatsApp checkout button */}
        <WhatsAppOrderButton onOrderSent={() => setOrderSent(true)} />

        <p className="text-[11px] text-gray-400 text-center mt-2">
          点击后自动跳转 WhatsApp · 无需注册 · 无需登录
        </p>
      </div>

      {/* Continue shopping */}
      <div className="text-center mt-6">
        <Link href="/" className="text-sm text-gray-400 hover:text-gray-600">
          &larr; 继续选购
        </Link>
      </div>
    </div>
  )
}
