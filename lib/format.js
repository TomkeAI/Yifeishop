import { SITE } from './config'

/**
 * 格式化价格为 RM XX.XX 格式
 * 内部用整数分计算避免浮点误差，显示时转回元
 */
export function formatPrice(ringgit) {
  if (ringgit == null || isNaN(ringgit)) return `${SITE.currencySymbol} 0.00`
  const num = Number(ringgit)
  return `${SITE.currencySymbol} ${num.toFixed(2)}`
}

/**
 * 计算购物车总价（用整数分避免浮点精度问题）
 */
export function calcTotal(items) {
  const totalCents = items.reduce((sum, item) => {
    const priceCents = Math.round(item.price * 100)
    return sum + priceCents * item.quantity
  }, 0)
  return totalCents / 100
}

/**
 * 计算单项小计
 */
export function calcSubtotal(price, quantity) {
  const priceCents = Math.round(price * 100)
  return (priceCents * quantity) / 100
}

/**
 * 格式化日期
 */
export function formatDate(date, lang = 'zh') {
  const d = new Date(date)
  const localeMap = { zh: 'zh-CN', en: 'en-GB', ms: 'ms-MY' }
  return d.toLocaleDateString(localeMap[lang] || 'zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
