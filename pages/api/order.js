/**
 * 订单号生成 + 持久化 API
 * POST /api/order
 *   body: { items, total, shipping }
 *   返回: { orderNo, createdAt, status, items, total, shipping, persisted }
 *
 * 如果配置了 Vercel KV (Upstash Redis)，订单会同时写入服务端数据库。
 * 否则降级为仅生成订单号（客户端 localStorage 自行保存）。
 */

import { saveOrderToKV, isKVAvailable } from '../../lib/kv'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { items, total, shipping } = req.body

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' })
    }

    // 生成订单号: MC-YYYYMMDD-XXXX (随机4位)
    const now = new Date()
    const dateStr = now.getFullYear().toString() +
      String(now.getMonth() + 1).padStart(2, '0') +
      String(now.getDate()).padStart(2, '0')
    const rand = Math.floor(1000 + Math.random() * 9000)
    const orderNo = `MC-${dateStr}-${rand}`

    const order = {
      orderNo,
      createdAt: now.toISOString(),
      status: 'pending',
      items: items.map(item => ({
        id: item.id,
        name: item.name,
        nameEn: item.nameEn,
        nameMs: item.nameMs,
        category: item.category,
        price: item.price,
        quantity: item.quantity,
        size: item.size || null,
        color: item.color || null,
        image: item.image,
      })),
      total: Number(total) || 0,
      shipping: shipping || null,
    }

    // 尝试持久化到 KV（如果已配置）
    let persisted = false
    try {
      persisted = await saveOrderToKV(order)
    } catch (e) {
      // KV 写入失败不影响下单流程
      console.warn('KV persist failed (non-blocking):', e.message)
    }

    return res.status(200).json({ ...order, persisted })
  } catch (e) {
    console.error('Order API error:', e)
    return res.status(500).json({ error: 'Failed to create order' })
  }
}
