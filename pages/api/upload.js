/**
 * 图片上传 API
 *
 * POST /api/upload  (需认证)
 *   body: FormData with file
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
    const file = req.body

    if (!file || !file.name) {
      return res.status(400).json({ error: 'No file provided' })
    }

    // 限制文件大小 5MB
    if (file.size && file.size > 5 * 1024 * 1024) {
      return res.status(400).json({ error: 'File too large (max 5MB)' })
    }

    // 限制文件类型
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
    if (file.type && !allowedTypes.includes(file.type)) {
      return res.status(400).json({ error: 'Invalid file type. Allowed: JPEG, PNG, WebP, GIF, SVG' })
    }

    const blob = await put(`products/${file.name}`, file, {
      access: 'public',
      addRandomSuffix: true,
    })

    return res.status(200).json({ url: blob.url })
  } catch (e) {
    console.error('Upload API error:', e)
    return res.status(500).json({ error: 'Upload failed: ' + e.message })
  }
}

// 禁用 body parser，让 Vercel Blob 处理 multipart
export const config = {
  api: {
    bodyParser: false,
  },
}
