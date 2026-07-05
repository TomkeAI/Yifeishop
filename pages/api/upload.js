/**
 * 图片上传 API
 *
 * POST /api/upload  (需认证)
 *   body: { data: "data:image/webp;base64,xxxx", name: "photo.webp", type: "image/webp" }
 *   returns: { url: "https://xxx.public.blob.vercel-storage.com/..." }
 *
 * 需要环境变量 BLOB_READ_WRITE_TOKEN（Vercel Blob 自动注入）
 */

import { put } from '@vercel/blob'

function checkAuth(req) {
  const adminPassword = process.env.ADMIN_PASSWORD
  if (!adminPassword) {
    return process.env.NODE_ENV !== 'production'
  }
  const authHeader = req.headers.authorization
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7) === adminPassword
  }
  return false
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  if (!checkAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  try {
    const { data, name, type } = req.body || {}

    if (!data || !name) {
      return res.status(400).json({ error: 'No file provided' })
    }

    // 校验是 data URL 格式
    if (!data.startsWith('data:')) {
      return res.status(400).json({ error: 'Invalid data format' })
    }

    // 限制文件类型
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
    if (type && !allowedTypes.includes(type)) {
      return res.status(400).json({ error: 'Invalid file type. Allowed: JPEG, PNG, WebP, GIF, SVG' })
    }

    // 从 data URL 提取 base64 → Buffer
    const base64Data = data.split(',')[1]
    const buffer = Buffer.from(base64Data, 'base64')

    // 限制 5MB
    if (buffer.length > 5 * 1024 * 1024) {
      return res.status(400).json({ error: 'File too large (max 5MB)' })
    }

    // 上传到 Vercel Blob
    const blob = await put(`products/${name}`, buffer, {
      access: 'public',
      addRandomSuffix: true,
      contentType: type || 'image/webp',
    })

    return res.status(200).json({ url: blob.url })
  } catch (e) {
    console.error('Upload API error:', e)
    return res.status(500).json({ error: 'Upload failed: ' + e.message })
  }
}
