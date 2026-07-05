/**
 * Vercel KV (Upstash Redis) 封装
 *
 * 环境变量（在 Vercel 项目设置或 .env.local 中配置）:
 *   KV_REST_API_URL   — Upstash Redis REST URL
 *   KV_REST_API_TOKEN — Upstash Redis REST Token
 *
 * 如果未配置这些变量，所有操作安全降级（返回空数据），不影响下单流程。
 * 订单仍会保存在客户端 localStorage 中。
 */

let _redis = null
let _checked = false

function getRedis() {
  if (_checked) return _redis
  _checked = true

  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN

  if (!url || !token) {
    // KV 未配置 — 降级模式
    return null
  }

  try {
    const { Redis } = require('@upstash/redis')
    _redis = new Redis({ url, token })
  } catch (e) {
    console.warn('KV init failed:', e.message)
    _redis = null
  }

  return _redis
}

/** KV 是否可用 */
export function isKVAvailable() {
  return getRedis() !== null
}

/** 订单列表的 key */
const ORDERS_KEY = 'orders:list'
/** 单个订单的 key 前缀 */
const ORDER_PREFIX = 'order:'

/**
 * 保存订单到 KV
 */
export async function saveOrderToKV(order) {
  const redis = getRedis()
  if (!redis) return false

  try {
    // 1. 存单个订单详情
    await redis.set(`${ORDER_PREFIX}${order.orderNo}`, JSON.stringify(order))
    // 2. 加入订单列表（sorted set，按时间戳排序）
    await redis.zadd(ORDERS_KEY, {
      score: new Date(order.createdAt).getTime(),
      member: order.orderNo,
    })
    return true
  } catch (e) {
    console.error('KV saveOrder failed:', e.message)
    return false
  }
}

/**
 * 获取订单列表（分页）
 * 返回: { orders: [...], total: number }
 */
export async function getOrdersFromKV({ page = 1, pageSize = 50, status = null } = {}) {
  const redis = getRedis()
  if (!redis) return { orders: [], total: 0 }

  try {
    // 获取总数
    const total = await redis.zcard(ORDERS_KEY)

    // 分页获取订单号列表（从新到旧）
    const start = (page - 1) * pageSize
    const end = start + pageSize - 1
    const orderNos = await redis.zrange(ORDERS_KEY, start, end, { rev: true })

    if (!orderNos || orderNos.length === 0) {
      return { orders: [], total: 0 }
    }

    // 批量获取订单详情
    const pipeline = redis.pipeline()
    for (const no of orderNos) {
      pipeline.get(`${ORDER_PREFIX}${no}`)
    }
    const results = await pipeline.exec()

    let orders = results
      .filter(r => r !== null)
      .map(r => (typeof r === 'string' ? JSON.parse(r) : r))

    // 按状态过滤
    if (status && status !== 'all') {
      orders = orders.filter(o => o.status === status)
    }

    return { orders, total }
  } catch (e) {
    console.error('KV getOrders failed:', e.message)
    return { orders: [], total: 0 }
  }
}

/**
 * 更新订单状态
 */
export async function updateOrderStatusInKV(orderNo, status) {
  const redis = getRedis()
  if (!redis) return false

  try {
    const raw = await redis.get(`${ORDER_PREFIX}${orderNo}`)
    if (!raw) return false

    const order = typeof raw === 'string' ? JSON.parse(raw) : raw
    order.status = status
    order.updatedAt = new Date().toISOString()

    await redis.set(`${ORDER_PREFIX}${orderNo}`, JSON.stringify(order))
    return true
  } catch (e) {
    console.error('KV updateOrder failed:', e.message)
    return false
  }
}

/**
 * 获取统计信息
 */
export async function getStatsFromKV() {
  const redis = getRedis()
  if (!redis) return null

  try {
    const total = await redis.zcard(ORDERS_KEY)

    // 获取最近 30 天的订单
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000
    const recentOrderNos = await redis.zrange(ORDERS_KEY, thirtyDaysAgo, Date.now(), { byScore: true })

    // 获取全部订单计算总金额
    const allOrderNos = await redis.zrange(ORDERS_KEY, 0, -1, { rev: true })
    let totalRevenue = 0
    let pendingCount = 0
    let confirmedCount = 0
    let shippedCount = 0
    let completedCount = 0

    if (allOrderNos.length > 0) {
      const pipeline = redis.pipeline()
      for (const no of allOrderNos) {
        pipeline.get(`${ORDER_PREFIX}${no}`)
      }
      const results = await pipeline.exec()
      for (const r of results) {
        if (!r) continue
        const order = typeof r === 'string' ? JSON.parse(r) : r
        totalRevenue += order.total || 0
        if (order.status === 'pending') pendingCount++
        else if (order.status === 'confirmed') confirmedCount++
        else if (order.status === 'shipped') shippedCount++
        else if (order.status === 'completed') completedCount++
      }
    }

    return {
      total,
      recentCount: recentOrderNos.length,
      totalRevenue,
      pendingCount,
      confirmedCount,
      shippedCount,
      completedCount,
    }
  } catch (e) {
    console.error('KV getStats failed:', e.message)
    return null
  }
}

// ─── 商品管理 ────────────────────────────────────────────

/** 商品列表的 key */
const PRODUCTS_KEY = 'products:list'
/** 单个商品的 key 前缀 */
const PRODUCT_PREFIX = 'product:'

/**
 * 保存/更新商品到 KV
 */
export async function saveProductToKV(product) {
  const redis = getRedis()
  if (!redis) return false

  try {
    const now = Date.now()
    const score = product._sortScore || now
    await redis.set(`${PRODUCT_PREFIX}${product.id}`, JSON.stringify(product))
    await redis.zadd(PRODUCTS_KEY, { score, member: product.id })
    return true
  } catch (e) {
    console.error('KV saveProduct failed:', e.message)
    return false
  }
}

/**
 * 获取所有商品（可按品类过滤）
 * 返回: [...products]
 */
export async function getProductsFromKV({ category = null } = {}) {
  const redis = getRedis()
  if (!redis) return null

  try {
    const ids = await redis.zrange(PRODUCTS_KEY, 0, -1, { rev: true })
    if (!ids || ids.length === 0) return []

    const pipeline = redis.pipeline()
    for (const id of ids) {
      pipeline.get(`${PRODUCT_PREFIX}${id}`)
    }
    const results = await pipeline.exec()

    let products = results
      .filter(r => r !== null)
      .map(r => (typeof r === 'string' ? JSON.parse(r) : r))

    if (category) {
      products = products.filter(p => p.category === category)
    }

    return products
  } catch (e) {
    console.error('KV getProducts failed:', e.message)
    return null
  }
}

/**
 * 获取单个商品
 */
export async function getProductFromKV(id) {
  const redis = getRedis()
  if (!redis) return null

  try {
    const raw = await redis.get(`${PRODUCT_PREFIX}${id}`)
    if (!raw) return null
    return typeof raw === 'string' ? JSON.parse(raw) : raw
  } catch (e) {
    console.error('KV getProduct failed:', e.message)
    return null
  }
}

/**
 * 删除商品
 */
export async function deleteProductFromKV(id) {
  const redis = getRedis()
  if (!redis) return false

  try {
    await redis.del(`${PRODUCT_PREFIX}${id}`)
    await redis.zrem(PRODUCTS_KEY, id)
    return true
  } catch (e) {
    console.error('KV deleteProduct failed:', e.message)
    return false
  }
}

/**
 * 批量导入商品（用于从静态数据迁移）
 */
export async function seedProductsToKV(products) {
  const redis = getRedis()
  if (!redis) return { success: 0, fail: 0 }

  let success = 0
  let fail = 0

  for (let i = 0; i < products.length; i++) {
    try {
      const product = products[i]
      await redis.set(`${PRODUCT_PREFIX}${product.id}`, JSON.stringify(product))
      // 使用 index 作为 score，保持原始顺序
      await redis.zadd(PRODUCTS_KEY, { score: 1000000 - i, member: product.id })
      success++
    } catch (e) {
      console.error(`KV seed product ${products[i].id} failed:`, e.message)
      fail++
    }
  }

  return { success, fail }
}
