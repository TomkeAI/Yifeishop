import { useState, useEffect, useCallback } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useI18n } from '../../lib/i18n'
import { formatPrice } from '../../lib/format'
import { SITE } from '../../lib/config'
import { compressImage } from '../../lib/imageCompress'

const CATEGORIES = ['服饰', '工艺品']

const emptyForm = {
  id: '',
  name: '',
  nameEn: '',
  nameMs: '',
  category: '服饰',
  price: '',
  originalPrice: '',
  image: '',
  images: [],
  description: '',
  descriptionEn: '',
  descriptionMs: '',
  featured: false,
  stock: '10',
  sku: '',
  variants: { sizes: [], colors: [] },
  specs: [],
}

export default function ProductAdmin() {
  const { lang } = useI18n()
  const [authed, setAuthed] = useState(false)
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null) // null = list view, {} = form
  const [saving, setSaving] = useState(false)
  const [kvError, setKvError] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [toast, setToast] = useState(null)

  const getAuthHeaders = () => {
    const key = sessionStorage.getItem('admin_key') || password
    return { 'Authorization': `Bearer ${key}`, 'Content-Type': 'application/json' }
  }

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  // 加载商品列表
  const loadProducts = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/products', { headers: getAuthHeaders() })
      const data = await res.json()

      if (res.status === 401) {
        setAuthed(false)
        sessionStorage.removeItem('admin_key')
        setAuthError('密码错误，请重新输入')
        return
      }

      if (data.error === 'KV_NOT_CONFIGURED') {
        setKvError(true)
        return
      }

      if (Array.isArray(data)) {
        setProducts(data)
      }
    } catch (e) {
      console.error('Load products failed:', e)
    } finally {
      setLoading(false)
    }
  }, [])

  // 鉴权后加载数据
  useEffect(() => {
    if (!authed) return
    loadProducts()
  }, [authed])

  // 从 sessionStorage 恢复登录状态
  useEffect(() => {
    const key = sessionStorage.getItem('admin_key')
    if (key) {
      setPassword(key)
      setAuthed(true)
    }
  }, [])

  const handleLogin = (e) => {
    e.preventDefault()
    sessionStorage.setItem('admin_key', password)
    setAuthed(true)
    setAuthError('')
  }

  const handleLogout = () => {
    sessionStorage.removeItem('admin_key')
    setAuthed(false)
    setPassword('')
    setProducts([])
  }

  // 上传图片
  const handleUpload = async (file) => {
    setUploading(true)
    try {
      // 转为 base64 data URL 发送给 API
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = () => reject(new Error('Failed to read file'))
        reader.readAsDataURL(file)
      })

      const key = sessionStorage.getItem('admin_key') || password
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${key}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          data: dataUrl,
          name: file.name,
          type: file.type,
        }),
      })
      const data = await res.json()

      if (res.ok && data.url) {
        return data.url
      } else {
        showToast('图片上传失败: ' + (data.error || 'Unknown'), 'error')
        return null
      }
    } catch (e) {
      showToast('图片上传失败: ' + e.message, 'error')
      return null
    } finally {
      setUploading(false)
    }
  }

  // 保存商品
  const handleSave = async (formData) => {
    setSaving(true)
    try {
      const isEdit = !!formData.id
      const res = await fetch('/api/products', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(formData),
      })
      const data = await res.json()

      if (res.ok) {
        showToast(isEdit ? '商品已更新' : '商品已创建')
        setEditing(null)
        loadProducts()
      } else {
        showToast('保存失败: ' + (data.error || 'Unknown'), 'error')
      }
    } catch (e) {
      showToast('保存失败: ' + e.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  // 删除商品
  const handleDelete = async (id) => {
    if (!confirm('确定删除这个商品吗？此操作不可撤销。')) return
    try {
      const res = await fetch('/api/products', {
        method: 'DELETE',
        headers: getAuthHeaders(),
        body: JSON.stringify({ id }),
      })
      if (res.ok) {
        showToast('商品已删除')
        loadProducts()
      }
    } catch (e) {
      showToast('删除失败: ' + e.message, 'error')
    }
  }

  // 批量导入
  const handleSeed = async () => {
    if (!confirm('将把所有静态商品导入到数据库，已有同ID商品会被覆盖。继续？')) return
    setLoading(true)
    try {
      const key = sessionStorage.getItem('admin_key') || password
      const res = await fetch('/api/products?seed=true', {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${key}` },
      })
      const data = await res.json()
      if (data.error === 'KV_NOT_CONFIGURED') {
        setKvError(true)
        return
      }
      showToast(`导入完成: 成功 ${data.success} 个, 失败 ${data.fail} 个`)
      loadProducts()
    } catch (e) {
      showToast('导入失败: ' + e.message, 'error')
    } finally {
      setLoading(false)
    }
  }

  // 过滤显示
  const filtered = products.filter(p => {
    if (filter !== 'all' && p.category !== filter) return false
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      return (p.name || '').toLowerCase().includes(q) ||
        (p.nameEn || '').toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q)
    }
    return true
  })

  // ─── 登录界面 ───
  if (!authed) {
    return (
      <div className="page-container max-w-sm">
        <Head>
          <title>商品管理 - {SITE.name}</title>
          <meta name="robots" content="noindex, nofollow" />
        </Head>
        <div className="bg-white rounded-2xl border border-gray-100 p-8 mt-12">
          <div className="text-center mb-6">
            <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-brand-600 flex items-center justify-center">
              <span className="text-white text-lg font-bold">M</span>
            </div>
            <h1 className="text-lg font-bold text-gray-900">商品管理</h1>
            <p className="text-xs text-gray-400 mt-1">请输入管理密码</p>
          </div>
          <form onSubmit={handleLogin}>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Admin Password"
              className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400 transition-colors mb-3"
              autoFocus
            />
            {authError && <p className="text-xs text-red-500 mb-3">{authError}</p>}
            <button type="submit" className="btn-primary w-full">登录</button>
          </form>
          <div className="mt-4 text-center">
            <Link href="/admin" className="text-xs text-gray-400 hover:text-gray-600">← 返回订单管理</Link>
          </div>
        </div>
      </div>
    )
  }

  // ─── KV 未配置 ───
  if (kvError) {
    return (
      <div className="page-container max-w-2xl">
        <Head>
          <title>商品管理 - {SITE.name}</title>
          <meta name="robots" content="noindex, nofollow" />
        </Head>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 mt-8">
          <h2 className="text-sm font-bold text-amber-800 mb-2">⚠️ Vercel KV 未配置</h2>
          <p className="text-xs text-amber-700 mb-3">商品管理功能需要 Upstash Redis 支持。</p>
          <button onClick={handleLogout} className="mt-2 text-xs text-amber-600 hover:underline">退出登录</button>
        </div>
      </div>
    )
  }

  // ─── 编辑/新建表单 ───
  if (editing) {
    return (
      <ProductForm
        initial={editing}
        onSave={handleSave}
        onCancel={() => setEditing(null)}
        onUpload={handleUpload}
        uploading={uploading}
        saving={saving}
      />
    )
  }

  // ─── 商品列表 ───
  return (
    <div className="page-container max-w-5xl">
      <Head>
        <title>商品管理 - {SITE.name}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href="/admin" className="text-xs text-gray-400 hover:text-gray-600">← 订单</Link>
          <h1 className="text-lg font-bold text-gray-900">商品管理</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleSeed}
            disabled={loading}
            className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
          >
            导入静态商品
          </button>
          <button
            onClick={() => setEditing({ ...emptyForm })}
            className="text-xs px-3 py-1.5 rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition-colors"
          >
            + 添加商品
          </button>
          <button
            onClick={handleLogout}
            className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
          >
            退出
          </button>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-wrap gap-2 mb-4 items-center">
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              filter === 'all' ? 'border-brand-400 bg-brand-50 text-brand-700' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            全部 ({products.length})
          </button>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                filter === cat ? 'border-brand-400 bg-brand-50 text-brand-700' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {cat} ({products.filter(p => p.category === cat).length})
            </button>
          ))}
        </div>
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="搜索商品名/SKU…"
          className="ml-auto px-3 py-1.5 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-brand-400 w-48"
        />
      </div>

      {/* Product list */}
      {loading ? (
        <p className="text-sm text-gray-400 text-center py-12">加载中…</p>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-sm text-gray-400 mb-4">暂无商品</p>
          <div className="flex gap-2 justify-center">
            <button
              onClick={() => setEditing({ ...emptyForm })}
              className="text-xs px-3 py-1.5 rounded-lg bg-brand-600 text-white hover:bg-brand-700"
            >
              + 添加第一个商品
            </button>
            <button
              onClick={handleSeed}
              className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"
            >
              导入静态商品
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block bg-white rounded-xl border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-50 text-xs text-gray-400">
                  <th className="text-left font-medium px-4 py-3">图片</th>
                  <th className="text-left font-medium px-4 py-3">名称</th>
                  <th className="text-left font-medium px-4 py-3">品类</th>
                  <th className="text-right font-medium px-4 py-3">价格</th>
                  <th className="text-center font-medium px-4 py-3">库存</th>
                  <th className="text-center font-medium px-4 py-3">推荐</th>
                  <th className="text-center font-medium px-4 py-3">操作</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                    <td className="px-4 py-2">
                      <img src={p.image} alt="" className="w-10 h-12 rounded object-cover bg-gray-50" />
                    </td>
                    <td className="px-4 py-2">
                      <p className="text-xs font-medium text-gray-700 line-clamp-1">{p.name}</p>
                      <p className="text-[10px] text-gray-400">{p.sku}</p>
                    </td>
                    <td className="px-4 py-2 text-xs text-gray-600">{p.category}</td>
                    <td className="px-4 py-2 text-right">
                      <span className="text-xs font-bold text-brand-600">{formatPrice(p.price)}</span>
                      {p.originalPrice && (
                        <span className="text-[10px] text-gray-400 line-through block">{formatPrice(p.originalPrice)}</span>
                      )}
                    </td>
                    <td className="px-4 py-2 text-center">
                      <span className={`text-xs ${p.stock === 0 ? 'text-red-500' : 'text-gray-600'}`}>{p.stock}</span>
                    </td>
                    <td className="px-4 py-2 text-center">
                      {p.featured ? <span className="text-amber-500 text-xs">★</span> : <span className="text-gray-200 text-xs">—</span>}
                    </td>
                    <td className="px-4 py-2 text-center">
                      <button
                        onClick={() => setEditing(p)}
                        className="text-xs text-brand-600 hover:underline mr-2"
                      >
                        编辑
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="text-xs text-red-400 hover:underline"
                      >
                        删除
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {filtered.map(p => (
              <div key={p.id} className="bg-white rounded-xl border border-gray-100 p-3 flex gap-3">
                <img src={p.image} alt="" className="w-14 h-16 rounded object-cover bg-gray-50 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-700 line-clamp-1">{p.name}</p>
                  <p className="text-[10px] text-gray-400">{p.category} · {p.sku}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm font-bold text-brand-600">{formatPrice(p.price)}</span>
                    {p.stock === 0 && <span className="text-[10px] text-red-500">缺货</span>}
                    {p.featured && <span className="text-[10px] text-amber-500">★ 推荐</span>}
                  </div>
                  <div className="flex gap-2 mt-2">
                    <button onClick={() => setEditing(p)} className="text-xs text-brand-600">编辑</button>
                    <button onClick={() => handleDelete(p.id)} className="text-xs text-red-400">删除</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Toast */}
      {toast && (
        <div className={`fixed bottom-5 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg text-xs font-medium shadow-lg z-50 ${
          toast.type === 'error' ? 'bg-red-500 text-white' : 'bg-green-500 text-white'
        }`}>
          {toast.msg}
        </div>
      )}
    </div>
  )
}

// ─── 商品编辑表单组件 ────────────────────────────────────
function ProductForm({ initial, onSave, onCancel, onUpload, uploading, saving }) {
  const [form, setForm] = useState({ ...emptyForm, ...initial })
  const [sizesInput, setSizesInput] = useState((initial.variants?.sizes || []).join(', '))
  const [colorsInput, setColorsInput] = useState(
    (initial.variants?.colors || []).map(c => `${c.id}|${c.label}|${c.labelEn}|${c.labelMs}|${c.hex}`).join('\n')
  )
  const [specsInput, setSpecsInput] = useState(
    (initial.specs || []).map(s => `${s.label}|${s.labelEn}|${s.value}|${s.valueEn}`).join('\n')
  )

  const update = (field, value) => setForm(f => ({ ...f, [field]: value }))

  const handleMainImageUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const compressed = await compressImage(file, { maxWidth: 1200, quality: 0.80 })
    const url = await onUpload(compressed)
    if (url) {
      update('image', url)
      update('images', [url, ...(form.images || []).filter(u => u !== form.image)])
    }
  }

  const handleGalleryUpload = async (e) => {
    const files = Array.from(e.target.files || [])
    const urls = []
    for (const file of files) {
      const compressed = await compressImage(file, { maxWidth: 1200, quality: 0.80 })
      const url = await onUpload(compressed)
      if (url) urls.push(url)
    }
    if (urls.length) {
      update('images', [...(form.images || []), ...urls])
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    // 解析 sizes
    const sizes = sizesInput.split(',').map(s => s.trim()).filter(Boolean)

    // 解析 colors
    const colors = colorsInput
      .split('\n')
      .map(line => {
        const [id, label, labelEn, labelMs, hex] = line.split('|').map(s => s?.trim())
        if (!id) return null
        return { id, label: label || id, labelEn: labelEn || label || id, labelMs: labelMs || label || id, hex: hex || '#cccccc' }
      })
      .filter(Boolean)

    // 解析 specs
    const specs = specsInput
      .split('\n')
      .map(line => {
        const [label, labelEn, value, valueEn] = line.split('|').map(s => s?.trim())
        if (!label) return null
        return { label, labelEn: labelEn || label, value: value || '', valueEn: valueEn || value }
      })
      .filter(Boolean)

    const productData = {
      ...form,
      price: parseFloat(form.price) || 0,
      originalPrice: form.originalPrice ? parseFloat(form.originalPrice) : null,
      stock: parseInt(form.stock, 10) || 0,
      variants: (sizes.length || colors.length) ? { sizes, colors } : null,
      specs,
    }

    onSave(productData)
  }

  return (
    <div className="page-container max-w-2xl">
      <Head>
        <title>{form.id ? '编辑商品' : '添加商品'} - {SITE.name}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      <div className="flex items-center gap-3 mb-6">
        <button onClick={onCancel} className="text-xs text-gray-400 hover:text-gray-600">← 返回列表</button>
        <h1 className="text-lg font-bold text-gray-900">{form.id ? '编辑商品' : '添加商品'}</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* 品类 */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1.5">品类 *</label>
          <select
            value={form.category}
            onChange={e => update('category', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-brand-400"
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* 名称 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">中文名 *</label>
            <input
              type="text" required value={form.name}
              onChange={e => update('name', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-brand-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">英文名</label>
            <input
              type="text" value={form.nameEn}
              onChange={e => update('nameEn', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-brand-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">马来语名</label>
            <input
              type="text" value={form.nameMs}
              onChange={e => update('nameMs', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-brand-400"
            />
          </div>
        </div>

        {/* 价格 & 库存 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">价格 (RM) *</label>
            <input
              type="number" step="0.01" required value={form.price}
              onChange={e => update('price', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-brand-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">原价 (RM)</label>
            <input
              type="number" step="0.01" value={form.originalPrice}
              onChange={e => update('originalPrice', e.target.value)}
              placeholder="可选"
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-brand-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">库存</label>
            <input
              type="number" value={form.stock}
              onChange={e => update('stock', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-brand-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">SKU</label>
            <input
              type="text" value={form.sku}
              onChange={e => update('sku', e.target.value)}
              placeholder="自动生成"
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-brand-400"
            />
          </div>
        </div>

        {/* 主图 */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1.5">主图</label>
          <div className="flex items-center gap-3">
            {form.image && (
              <img src={form.image} alt="" className="w-16 h-20 rounded-lg object-cover bg-gray-50 border border-gray-100" />
            )}
            <div className="flex-1">
              <input
                type="file" accept="image/*"
                onChange={handleMainImageUpload}
                disabled={uploading}
                className="hidden" id="main-image-upload"
              />
              <label htmlFor="main-image-upload" className="inline-block cursor-pointer text-xs px-3 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50">
                {uploading ? '上传中…' : '📤 上传图片'}
              </label>
              <input
                type="text" value={form.image}
                onChange={e => update('image', e.target.value)}
                placeholder="或粘贴图片 URL"
                className="w-full mt-2 px-3 py-2 rounded-lg border border-gray-200 text-xs focus:outline-none focus:border-brand-400"
              />
            </div>
          </div>
        </div>

        {/* 详情图 */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1.5">详情图（可选，可多张）</label>
          <input
            type="file" accept="image/*" multiple
            onChange={handleGalleryUpload}
            disabled={uploading}
            className="hidden" id="gallery-upload"
          />
          <label htmlFor="gallery-upload" className="inline-block cursor-pointer text-xs px-3 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50">
            {uploading ? '上传中…' : '📤 上传详情图'}
          </label>
          {form.images && form.images.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {form.images.map((img, i) => (
                <div key={i} className="relative">
                  <img src={img} alt="" className="w-14 h-14 rounded-lg object-cover bg-gray-50 border border-gray-100" />
                  <button
                    type="button"
                    onClick={() => update('images', form.images.filter((_, j) => j !== i))}
                    className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full text-[10px] flex items-center justify-center"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 描述 */}
        <div className="grid grid-cols-1 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">中文描述</label>
            <textarea
              value={form.description} rows={2}
              onChange={e => update('description', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-brand-400 resize-y"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">英文描述</label>
            <textarea
              value={form.descriptionEn} rows={2}
              onChange={e => update('descriptionEn', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-brand-400 resize-y"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">马来语描述</label>
            <textarea
              value={form.descriptionMs} rows={2}
              onChange={e => update('descriptionMs', e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-brand-400 resize-y"
            />
          </div>
        </div>

        {/* 规格 */}
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1.5">
            尺码（逗号分隔，如 S,M,L,XL）
          </label>
          <input
            type="text" value={sizesInput}
            onChange={e => setSizesInput(e.target.value)}
            placeholder="S,M,L,XL"
            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-brand-400"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1.5">
            颜色（每行一个，格式: id|中文名|英文名|马来语名|颜色代码）
          </label>
          <textarea
            value={colorsInput} rows={3}
            onChange={e => setColorsInput(e.target.value)}
            placeholder={'blue|蓝色|Blue|Biru|#3b82f6\ngreen|绿色|Green|Hijau|#22c55e'}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs font-mono focus:outline-none focus:border-brand-400 resize-y"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1.5">
            规格参数（每行一个，格式: 标签|英文标签|值|英文值）
          </label>
          <textarea
            value={specsInput} rows={3}
            onChange={e => setSpecsInput(e.target.value)}
            placeholder={'材质|Material|100% 纯棉|100% Cotton\n工艺|Craft|手工蜡染|Hand Batik'}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs font-mono focus:outline-none focus:border-brand-400 resize-y"
          />
        </div>

        {/* 推荐标记 */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox" id="featured" checked={form.featured}
            onChange={e => update('featured', e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-400"
          />
          <label htmlFor="featured" className="text-xs text-gray-600">设为推荐商品（首页展示）</label>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-4 border-t border-gray-100">
          <button
            type="submit" disabled={saving || uploading}
            className="btn-primary disabled:opacity-50"
          >
            {saving ? '保存中…' : form.id ? '更新商品' : '创建商品'}
          </button>
          <button
            type="button" onClick={onCancel}
            className="px-4 py-2 rounded-lg text-sm border border-gray-200 text-gray-600 hover:bg-gray-50"
          >
            取消
          </button>
        </div>
      </form>
    </div>
  )
}
