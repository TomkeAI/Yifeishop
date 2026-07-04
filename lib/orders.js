/**
 * 订单历史管理 —— 基于 localStorage
 * 在跳转 WhatsApp 前先创建订单记录，确保订单不丢失
 */

const STORAGE_KEY = 'my_malaysia_store_orders'

export function getOrders() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch (e) {
    return []
  }
}

export function saveOrder(order) {
  try {
    const orders = getOrders()
    orders.unshift(order) // 最新的在前
    // 只保留最近 50 条
    if (orders.length > 50) orders.length = 50
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders))
    return true
  } catch (e) {
    console.warn('Save order failed:', e)
    return false
  }
}

export function getOrderById(orderNo) {
  const orders = getOrders()
  return orders.find(o => o.orderNo === orderNo) || null
}

export function updateOrderStatus(orderNo, status) {
  try {
    const orders = getOrders()
    const idx = orders.findIndex(o => o.orderNo === orderNo)
    if (idx >= 0) {
      orders[idx].status = status
      orders[idx].updatedAt = new Date().toISOString()
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders))
    }
  } catch (e) {
    // ignore
  }
}

/**
 * 构造 WhatsApp 订单消息文本
 */
export function buildOrderMessage(order, lang = 'zh') {
  const { orderNo, items, total, shipping } = order

  const labels = {
    zh: {
      header: 'Hi, 我想下单:',
      orderNo: '订单号',
      total: '总计',
      shipping: '运输方式',
      name: '姓名',
      phone: '电话',
      address: '地址',
      size: '尺码',
      color: '颜色',
      shippingInfo: '收件信息',
    },
    en: {
      header: 'Hi, I would like to order:',
      orderNo: 'Order No.',
      total: 'Total',
      shipping: 'Shipping',
      name: 'Name',
      phone: 'Phone',
      address: 'Address',
      size: 'Size',
      color: 'Color',
      shippingInfo: 'Shipping Info',
    },
    ms: {
      header: 'Hi, saya ingin membuat pesanan:',
      orderNo: 'No. Pesanan',
      total: 'Jumlah',
      shipping: 'Penghantaran',
      name: 'Nama',
      phone: 'Telefon',
      address: 'Alamat',
      size: 'Saiz',
      color: 'Warna',
      shippingInfo: 'Maklumat Penghantaran',
    },
  }

  const L = labels[lang] || labels.zh

  const itemLines = items.map((item, i) => {
    const name = lang === 'en' ? (item.nameEn || item.name)
      : lang === 'ms' ? (item.nameMs || item.name)
      : item.name
    let line = `${i + 1}. ${name} × ${item.quantity} - RM${calcSubtotal(item.price, item.quantity).toFixed(2)}`
    if (item.size) line += ` (${L.size}: ${item.size})`
    if (item.color) line += ` (${L.color}: ${item.color})`
    return line
  })

  const lines = [
    L.header,
    '',
    `${L.orderNo}: ${orderNo}`,
    '',
    ...itemLines,
    '',
    `━━━━━━━━━━━━`,
    `${L.total}: RM${total.toFixed(2)}`,
  ]

  if (shipping) {
    lines.push('', `${L.shippingInfo}:`)
    lines.push(`${L.name}: ${shipping.name}`)
    lines.push(`${L.phone}: ${shipping.phone}`)
    lines.push(`${L.address}: ${shipping.address}`)
    lines.push(`${L.shipping}: ${shipping.method}`)
  }

  return lines.join('\n')
}

// 需要在客户端使用
function calcSubtotal(price, quantity) {
  const priceCents = Math.round(price * 100)
  return (priceCents * quantity) / 100
}
