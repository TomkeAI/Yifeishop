/**
 * 商品管理 API
 *
 * GET  /api/products              — 获取所有商品（公开，前台用）
 * GET  /api/products?id=xxx       — 获取单个商品（公开，前台用）
 * GET  /api/products?category=xxx — 按品类过滤（公开）
 * POST /api/products              — 创建商品（需认证）
 * PATCH /api/products             — 更新商品（需认证）
 * DELETE /api/products            — 删除商品（需认证, body: { id }）
 * POST /api/products?seed=true    — 批量导入静态商品（需认证）
 */

import {
  getProductsFromKV,
  getProductFromKV,
  saveProductToKV,
  deleteProductFromKV,
  seedProductsToKV,
  isKVAvailable,
} from '../../lib/kv'
import staticProducts from '../../data/products'

// 校验管理密码
function checkAuth(req) {
  const adminPassword = process.env.ADMIN_PASSWORD
  if (!adminPassword) {
    return process.env.NODE_ENV !== 'production'
  }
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

// 生成商品 ID
function generateProductId(name, category) {
  const prefix = category === '服饰' ? 'fashion' : 'craft'
  const slug = (name || 'product')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 20)
  const rand = Math.floor(1000 + Math.random() * 9000)
  return `${prefix}-${slug}-${rand}`
}

// 生成 SKU
function generateSKU(category, index) {
  const prefix = category === '服饰' ? 'FSH' : 'CRF'
  return `MC-${prefix}-${String(index).padStart(3, '0')}`
}

export default async function handler(req, res) {
  const { id, category, seed } = req.query

  // ─── GET: 获取商品（公开） ───
  if (req.method === 'GET') {
    // 批量导入
    if (seed === 'true') {
      if (!checkAuth(req)) {
        return res.status(401).json({ error: 'Unauthorized' })
      }
      if (!isKVAvailable()) {
        return res.status(200).json({ error: 'KV_NOT_CONFIGURED' })
      }
      const result = await seedProductsToKV(staticProducts)
      return res.status(200).json({ ...result, message: `导入成功 ${result.success} 个，失败 ${result.fail} 个` })
    }

    // 获取单个商品
    if (id) {
      let product = null
      if (isKVAvailable()) {
        product = await getProductFromKV(id)
      }
      // 回退到静态数据
      if (!product) {
        product = staticProducts.find(p => p.id === id) || null
      }
      if (!product) {
        return res.status(404).json({ error: 'Product not found' })
      }
      return res.status(200).json(product)
    }

    // 获取商品列表
    let products = null
    if (isKVAvailable()) {
      products = await getProductsFromKV({ category: category || null })
    }
    // 回退到静态数据
    if (!products) {
      products = staticProducts
      if (category) {
        products = products.filter(p => p.category === category)
      }
    }
    return res.status(200).json(products)
  }

  // 以下方法需要认证
  if (!checkAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  if (!isKVAvailable()) {
    return res.status(200).json({ error: 'KV_NOT_CONFIGURED' })
  }

  // ─── POST: 创建商品 ───
  if (req.method === 'POST') {
    const product = req.body

    // 基本校验
    if (!product.name || !product.category || !product.price) {
      return res.status(400).json({ error: 'Missing required fields: name, category, price' })
    }

    // 补充字段
    if (!product.id) {
      product.id = generateProductId(product.name, product.category)
    }
    if (!product.sku) {
      const count = (await getProductsFromKV())?.length || 0
      product.sku = generateSKU(product.category, count + 1)
    }
    if (!product.image) {
      product.image = '/images/placeholder.svg'
    }
    if (!product.images || product.images.length === 0) {
      product.images = [product.image]
    }
    if (!product.createdAt) {
      product.createdAt = new Date().toISOString()
    }
    product.updatedAt = new Date().toISOString()

    const success = await saveProductToKV(product)
    if (!success) {
      return res.status(500).json({ error: 'Failed to save product' })
    }
    return res.status(201).json(product)
  }

  // ─── PATCH: 更新商品 ───
  if (req.method === 'PATCH') {
    const product = req.body
    if (!product.id) {
      return res.status(400).json({ error: 'Missing product id' })
    }

    // 合并旧数据
    const existing = await getProductFromKV(product.id)
    if (!existing) {
      return res.status(404).json({ error: 'Product not found' })
    }

    const updated = { ...existing, ...product, updatedAt: new Date().toISOString() }
    const success = await saveProductToKV(updated)
    if (!success) {
      return res.status(500).json({ error: 'Failed to update product' })
    }
    return res.status(200).json(updated)
  }

  // ─── DELETE: 删除商品 ───
  if (req.method === 'DELETE') {
    const { id: deleteId } = req.body
    if (!deleteId) {
      return res.status(400).json({ error: 'Missing product id' })
    }
    const success = await deleteProductFromKV(deleteId)
    if (!success) {
      return res.status(500).json({ error: 'Failed to delete product' })
    }
    return res.status(200).json({ success: true, id: deleteId })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
