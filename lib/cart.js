import React, { createContext, useContext, useReducer, useEffect, useState } from 'react'

const CartContext = createContext()

const STORAGE_KEY = 'my_malaysia_store_cart'

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveToStorage(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch { /* ignore */ }
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'HYDRATE':
      return action.items.length > 0 ? action.items : state

    case 'ADD_ITEM': {
      const existing = state.find(item => item.id === action.product.id)
      if (existing) {
        return state.map(item =>
          item.id === action.product.id
            ? { ...item, quantity: item.quantity + (action.quantity || 1) }
            : item
        )
      }
      return [...state, { ...action.product, quantity: action.quantity || 1 }]
    }

    case 'REMOVE_ITEM':
      return state.filter(item => item.id !== action.id)

    case 'UPDATE_QUANTITY':
      if (action.quantity <= 0) {
        return state.filter(item => item.id !== action.id)
      }
      return state.map(item =>
        item.id === action.id ? { ...item, quantity: action.quantity } : item
      )

    case 'CLEAR_CART':
      return []

    default:
      return state
  }
}

export function CartProvider({ children }) {
  // 总是从空状态开始，确保 SSR 和客户端初始 UI 一致
  const [cart, dispatch] = useReducer(cartReducer, [])
  const [hydrated, setHydrated] = useState(false)

  // 组件挂载后（仅客户端）从 localStorage 恢复购物车
  useEffect(() => {
    const saved = loadFromStorage()
    if (saved.length > 0) {
      dispatch({ type: 'HYDRATE', items: saved })
    }
    setHydrated(true)
  }, [])

  // 每次 cart 变化后持久化到 localStorage
  useEffect(() => {
    if (hydrated) {
      saveToStorage(cart)
    }
  }, [cart, hydrated])

  const addItem = (product, quantity = 1) => {
    dispatch({ type: 'ADD_ITEM', product, quantity })
  }

  const removeItem = (id) => {
    dispatch({ type: 'REMOVE_ITEM', id })
  }

  const updateQuantity = (id, quantity) => {
    dispatch({ type: 'UPDATE_QUANTITY', id, quantity })
  }

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' })
  }

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)

  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <CartContext.Provider value={{
      cart,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      totalItems,
      totalPrice,
    }}>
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
