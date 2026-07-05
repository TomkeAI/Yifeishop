/**
 * 客户端图片压缩 + WebP 转换
 *
 * 在浏览器端用 Canvas API 将 JPEG/PNG 等格式转换为 WebP，
 * 同时限制最大尺寸，大幅减小文件体积。
 *
 * 典型效果：3MB JPEG → 200-400KB WebP（质量 80%）
 */

/**
 * 压缩图片文件为 WebP 格式
 *
 * @param {File} file - 原始图片文件
 * @param {Object} options
 * @param {number} options.maxWidth - 最大宽度（高度按比例缩放），默认 1200
 * @param {number} options.quality - WebP 质量 0-1，默认 0.80
 * @param {number} options.maxSizeMB - 超过此大小才压缩，默认 0.3MB（小于此不压缩）
 * @returns {Promise<File>} 压缩后的 WebP File 对象
 */
export async function compressImage(file, options = {}) {
  const {
    maxWidth = 1200,
    quality = 0.80,
    maxSizeMB = 0.3,
  } = options

  // SVG 不压缩（矢量图本身很小）
  if (file.type === 'image/svg+xml') {
    return file
  }

  // 文件已经很小，且已经是 WebP，直接返回
  if (file.size < maxSizeMB * 1024 * 1024 && file.type === 'image/webp') {
    return file
  }

  try {
    // 读取图片
    const img = await loadImage(file)

    // 计算缩放尺寸
    let { width, height } = img
    if (width > maxWidth) {
      height = Math.round((height * maxWidth) / width)
      width = maxWidth
    }

    // 绘制到 canvas
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, 0, 0, width, height)

    // 转为 WebP
    const blob = await new Promise((resolve) => {
      canvas.toBlob(resolve, 'image/webp', quality)
    })

    if (!blob) {
      console.warn('WebP conversion failed, returning original file')
      return file
    }

    // 生成文件名（保留原名，改扩展名为 .webp）
    const baseName = file.name.replace(/\.[^.]+$/, '')
    const webpFile = new File([blob], `${baseName}.webp`, {
      type: 'image/webp',
      lastModified: Date.now(),
    })

    // 如果压缩后反而变大了（极端情况），用原图
    if (webpFile.size >= file.size) {
      console.log('Compressed size >= original, keeping original')
      return file
    }

    const savedPct = Math.round((1 - webpFile.size / file.size) * 100)
    console.log(`Image compressed: ${(file.size / 1024).toFixed(0)}KB → ${(webpFile.size / 1024).toFixed(0)}KB (${savedPct}% smaller)`)

    return webpFile
  } catch (e) {
    console.error('Image compression error:', e)
    return file
  }
}

/**
 * 加载图片 File 为 HTMLImageElement
 */
function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = (e) => {
      URL.revokeObjectURL(url)
      reject(new Error('Failed to load image'))
    }
    img.src = url
  })
}

/**
 * 批量压缩图片
 * @param {File[]} files
 * @param {Object} options - 同 compressImage
 * @returns {Promise<File[]>}
 */
export async function compressImages(files, options = {}) {
  const results = []
  for (const file of files) {
    const compressed = await compressImage(file, options)
    results.push(compressed)
  }
  return results
}
