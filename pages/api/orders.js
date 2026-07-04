/**
 * 订单管理 API（管理后台用）
 *
 * GET  /api/orders?page=1&pageSize=50&status=all  — 获取订单列表
 * GET  /api/orders?stats=true                      — 获取统计信息
 * PATCH /api/orders  body: { orderNo, status }     — 更新订单状态
 *
 * 需要管理密码验证（通过 Authorization header 或 ?key= 参数）
 * 密码由环境变量 ADMIN_PASSWORD 配置
 */

import { getOrdersFromKV, updateOrderStatusInKV, getStatsFromKV, isKVAvailable } from '../../lib/kv'

// 校验管理密码
function checkAuth(req) {
  const adminPassword = process.env.ADMIN_PASSWORD
  if (!adminPassword) {
    // 未设置密码 — 仅开发环境允许，生产环境应设置
    return process.env.NODE_ENV !== 'production'
  }

  // 支持 Authorization: Bearer xxx 或 ?key=xxx
  const authHeader = req.headers.authorization
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7) === adminPassword
  }

  const { key } = req.query
  if (key && key === adminPassword) {
    return true
  }

  return false
}

export default async function handler(req, res) {
  // 认证
  if (!checkAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  // 检查 KV 是否可用
  if (!isKVAvailable()) {
    return res.status(200).json({
      error: 'KV_NOT_CONFIGURED',
      message: 'Vercel KV (Upstash Redis) 未配置。订单仅保存在客户端 localStorage，无法在管理后台查看。请参考 README 配置 KV。',
      orders: [],
      total: 0,
    })
  }

  // GET: 获取订单列表或统计
  if (req.method === 'GET') {
    const { stats, page = 1, pageSize = 50, status = 'all' } = req.query

    if (stats === 'true') {
      const statsData = await getStatsFromKV()
      return res.status(200).json(statsData || { total: 0 })
    }

    const result = await getOrdersFromKV({
      page: parseInt(page, 10),
      pageSize: parseInt(pageSize, 10),
      status,
    })

    return res.status(200).json(result)
  }

  // PATCH: 更新订单状态
  if (req.method === 'PATCH') {
    const { orderNo, status } = req.body

    if (!orderNo || !status) {
      return res.status(400).json({ error: 'Missing orderNo or status' })
    }

    const validStatuses = ['pending', 'confirmed', 'shipped', 'completed', 'cancelled']
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' })
    }

    const success = await updateOrderStatusInKV(orderNo, status)
    if (!success) {
      return res.status(404).json({ error: 'Order not found' })
    }

    return res.status(200).json({ success: true, orderNo, status })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
