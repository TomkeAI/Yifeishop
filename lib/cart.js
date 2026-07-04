import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { calcTotal, calcSubtotal } from './format'

const CartContext = createContext()

const STORAGE_KEY = 'my_malaysia_store_cart'

/**
 * 购物车项的唯一 key：id + size + color
 * 支持同一商品不同规格分别存在于购物车
 */
function itemKey(id, size, color) {
  return [id, size || '', color || ''].join('::')
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState([])
  const [ready, setReady] = useState(false)

  // Load cart from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) {
          setCart(parsed)
        }
      }
    } catch (e) {
      console.warn('Cart load failed:', e)
    }
    setReady(true)
  }, [])

  // Save cart to localStorage on every change
  useEffect(() => {
    if (!ready) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart))
    } catch (e) {
      console.warn('Cart save failed:', e)
    }
  }, [cart, ready])

  /**
   * 加入购物车 —— 支持规格选择
   * product: 商品对象
   * quantity: 数量
   * options: { size, color } 可选规格
   */
  const addItem = useCallback((product, quantity = 1, options = {}) => {
    const { size, color } = options
    const key = itemKey(product.id, size, color)
    setCart(prev => {
      const existing = prev.find(item => item._key === key)
      if (existing) {
        return prev.map(item =>
          item._key === key
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      }
      return [...prev, {
        _key: key,
        id: product.id,
        name: product.name,
        nameEn: product.nameEn,
        nameMs: product.nameMs,
        category: product.category,
        price: product.price,
        image: product.image,
        size: size || null,
        color: color || null,
        quantity,
      }]
    })
  }, [])

  const removeItem = useCallback((key) => {
    setCart(prev => prev.filter(item => item._key !== key))
  }, [])

  const updateQuantity = useCallback((key, quantity) => {
    if (quantity <= 0) {
      setCart(prev => prev.filter(item => item._key !== key))
      return
    }
    setCart(prev => prev.map(item =>
      item._key === key ? { ...item, quantity } : item
    ))
  }, [])

  /**
   * 清空购物车 —— 立即执行，不留延迟
   * 之前的 setTimeout(3000) 有竞态问题，改为调用方控制时机
   */
  const clearCart = useCallback(() => {
    setCart([])
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch (e) {
      // ignore
    }
  }, [])

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = calcTotal(cart)

  const value = {
    cart,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    totalItems,
    totalPrice,
    calcSubtotal,
    ready,
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}
