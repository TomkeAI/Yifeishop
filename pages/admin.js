import { useState, useEffect, useCallback } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useI18n } from '../lib/i18n'
import { formatPrice, formatDate } from '../lib/format'
import { SITE } from '../lib/config'

// 订单状态配置
const STATUS_CONFIG = {
  pending: { label: '待确认', labelEn: 'Pending', color: 'bg-amber-50 text-amber-600' },
  confirmed: { label: '已确认', labelEn: 'Confirmed', color: 'bg-blue-50 text-blue-600' },
  shipped: { label: '已发货', labelEn: 'Shipped', color: 'bg-purple-50 text-purple-600' },
  completed: { label: '已完成', labelEn: 'Completed', color: 'bg-green-50 text-green-600' },
  cancelled: { label: '已取消', labelEn: 'Cancelled', color: 'bg-red-50 text-red-600' },
}

export default function AdminPage() {
  const { lang } = useI18n()
  const [authed, setAuthed] = useState(false)
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')

  // 数据
  const [orders, setOrders] = useState([])
  const [total, setTotal] = useState(0)
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [kvError, setKvError] = useState(false)

  const pageSize = 50

  // 鉴权
  const handleLogin = (e) => {
    e.preventDefault()
    // 存到 sessionStorage，刷新不用重输
    sessionStorage.setItem('admin_key', password)
    setAuthed(true)
    setAuthError('')
  }

  // 退出
  const handleLogout = () => {
    sessionStorage.removeItem('admin_key')
    setAuthed(false)
    setPassword('')
    setOrders([])
    setStats(null)
  }

  // 获取 auth header
  const getAuthHeaders = () => {
    const key = sessionStorage.getItem('admin_key') || password
    return { 'Authorization': `Bearer ${key}`, 'Content-Type': 'application/json' }
  }

  // 加载订单列表
  const loadOrders = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(pageSize),
        status: statusFilter,
      })
      const res = await fetch(`/api/orders?${params}`, {
        headers: getAuthHeaders(),
      })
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

      setOrders(data.orders || [])
      setTotal(data.total || 0)
    } catch (e) {
      console.error('Load orders failed:', e)
    } finally {
      setLoading(false)
    }
  }, [page, statusFilter])

  // 加载统计
  const loadStats = useCallback(async () => {
    try {
      const res = await fetch('/api/orders?stats=true', {
        headers: getAuthHeaders(),
      })
      const data = await res.json()
      if (data && !data.error) {
        setStats(data)
      }
    } catch (e) {
      console.error('Load stats failed:', e)
    }
  }, [])

  // 鉴权后加载数据
  useEffect(() => {
    if (!authed) return
    loadOrders()
    loadStats()
  }, [authed, page, statusFilter])

  // 更新订单状态
  const handleStatusUpdate = async (orderNo, newStatus) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ orderNo, status: newStatus }),
      })

      if (res.ok) {
        // 刷新列表
        loadOrders()
        loadStats()
        // 更新选中订单
        if (selectedOrder?.orderNo === orderNo) {
          setSelectedOrder({ ...selectedOrder, status: newStatus })
        }
      }
    } catch (e) {
      console.error('Status update failed:', e)
    }
  }

  // ─── 登录界面 ───
  if (!authed) {
    return (
      <div className="page-container max-w-sm">
        <Head>
          <title>管理后台 - {SITE.name}</title>
          <meta name="robots" content="noindex, nofollow" />
        </Head>
        <div className="bg-white rounded-2xl border border-gray-100 p-8 mt-12">
          <div className="text-center mb-6">
            <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-brand-600 flex items-center justify-center">
              <span className="text-white text-lg font-bold">M</span>
            </div>
            <h1 className="text-lg font-bold text-gray-900">管理后台</h1>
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
            <button type="submit" className="btn-primary w-full">
              登录
            </button>
          </form>
          <p className="text-[11px] text-gray-300 text-center mt-4">
            密码由环境变量 <code className="text-gray-400">ADMIN_PASSWORD</code> 配置
          </p>
        </div>
      </div>
    )
  }

  // ─── KV 未配置提示 ───
  if (kvError) {
    return (
      <div className="page-container max-w-2xl">
        <Head>
          <title>管理后台 - {SITE.name}</title>
          <meta name="robots" content="noindex, nofollow" />
        </Head>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 mt-8">
          <h2 className="text-sm font-bold text-amber-800 mb-2">⚠️ Vercel KV 未配置</h2>
          <p className="text-xs text-amber-700 mb-3">
            当前订单仅保存在客户浏览器 localStorage 中，无法在管理后台集中查看。
          </p>
          <p className="text-xs text-amber-700 mb-3">配置步骤：</p>
          <ol className="list-decimal pl-5 space-y-1 text-xs text-amber-700">
            <li>在 Vercel 项目页面点击「Storage」标签</li>
            <li>创建 Upstash Redis 数据库（免费额度：10,000 命令/天）</li>
            <li>连接到你的项目（自动注入环境变量）</li>
            <li>设置环境变量 <code>ADMIN_PASSWORD</code> 为你的管理密码</li>
            <li>重新部署</li>
          </ol>
          <button onClick={handleLogout} className="mt-4 text-xs text-amber-600 hover:underline">
            退出登录
          </button>
        </div>
      </div>
    )
  }

  const totalPages = Math.ceil(total / pageSize) || 1

  return (
    <div className="page-container max-w-5xl">
      <Head>
        <title>管理后台 - {SITE.name}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold text-gray-900">订单管理</h1>
          <Link href="/admin/products" className="text-xs px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100 transition-colors">
            商品管理 →
          </Link>
        </div>
        <button
          onClick={handleLogout}
          className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
        >
          退出登录
        </button>
      </div>

      {/* Stats cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <p className="text-xs text-gray-400">总订单</p>
            <p className="text-xl font-bold text-gray-900 mt-1">{stats.total}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <p className="text-xs text-gray-400">近30天</p>
            <p className="text-xl font-bold text-brand-600 mt-1">{stats.recentCount}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <p className="text-xs text-gray-400">总金额</p>
            <p className="text-xl font-bold text-gray-900 mt-1">{formatPrice(stats.totalRevenue)}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-4">
            <p className="text-xs text-gray-400">待处理</p>
            <p className="text-xl font-bold text-amber-600 mt-1">{stats.pendingCount}</p>
          </div>
        </div>
      )}

      {/* Status filter */}
      <div className="flex flex-wrap gap-2 mb-4">
        {[
          { id: 'all', label: '全部' },
          { id: 'pending', label: '待确认' },
          { id: 'confirmed', label: '已确认' },
          { id: 'shipped', label: '已发货' },
          { id: 'completed', label: '已完成' },
          { id: 'cancelled', label: '已取消' },
        ].map(s => (
          <button
            key={s.id}
            onClick={() => { setStatusFilter(s.id); setPage(1) }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              statusFilter === s.id
                ? 'border-brand-400 bg-brand-50 text-brand-700'
                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Orders table */}
      {loading ? (
        <p className="text-sm text-gray-400 text-center py-12">加载中…</p>
      ) : orders.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-sm text-gray-400">暂无订单</p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block bg-white rounded-xl border border-gray-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-50 text-xs text-gray-400">
                  <th className="text-left font-medium px-4 py-3">订单号</th>
                  <th className="text-left font-medium px-4 py-3">时间</th>
                  <th className="text-left font-medium px-4 py-3">商品</th>
                  <th className="text-left font-medium px-4 py-3">收件人</th>
                  <th className="text-right font-medium px-4 py-3">金额</th>
                  <th className="text-center font-medium px-4 py-3">状态</th>
                  <th className="text-center font-medium px-4 py-3">操作</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr
                    key={order.orderNo}
                    className="border-b border-gray-50 hover:bg-gray-50/50 cursor-pointer"
                    onClick={() => setSelectedOrder(order)}
                  >
                    <td className="px-4 py-3 font-mono text-xs text-gray-700">{order.orderNo}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{formatDate(order.createdAt, lang)}</td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      {order.items.length} 件 · {order.items[0]?.name?.slice(0, 12)}{order.items.length > 1 ? '…' : ''}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      {order.shipping?.name || '-'}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-brand-600">{formatPrice(order.total)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium ${STATUS_CONFIG[order.status]?.color || ''}`}>
                        {STATUS_CONFIG[order.status]?.label || order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <select
                        value={order.status}
                        onChange={(e) => { e.stopPropagation(); handleStatusUpdate(order.orderNo, e.target.value) }}
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs border border-gray-200 rounded px-1.5 py-1 text-gray-600 focus:outline-none focus:border-brand-400"
                      >
                        <option value="pending">待确认</option>
                        <option value="confirmed">已确认</option>
                        <option value="shipped">已发货</option>
                        <option value="completed">已完成</option>
                        <option value="cancelled">已取消</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {orders.map(order => (
              <div
                key={order.orderNo}
                className="bg-white rounded-xl border border-gray-100 p-3"
                onClick={() => setSelectedOrder(order)}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs text-gray-700">{order.orderNo}</span>
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium ${STATUS_CONFIG[order.status]?.color || ''}`}>
                    {STATUS_CONFIG[order.status]?.label || order.status}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500">{formatDate(order.createdAt, lang)}</p>
                    <p className="text-xs text-gray-600 mt-0.5">
                      {order.items.length} 件 · {order.shipping?.name || '-'}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-brand-600">{formatPrice(order.total)}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 rounded-lg text-xs border border-gray-200 text-gray-600 disabled:opacity-40 hover:bg-gray-50 transition-colors"
              >
                上一页
              </button>
              <span className="text-xs text-gray-400">
                {page} / {totalPages}（共 {total} 单）
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1.5 rounded-lg text-xs border border-gray-200 text-gray-600 disabled:opacity-40 hover:bg-gray-50 transition-colors"
              >
                下一页
              </button>
            </div>
          )}
        </>
      )}

      {/* Order detail modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full max-h-[80vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="sticky top-0 bg-white border-b border-gray-50 px-5 py-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-gray-900">{selectedOrder.orderNo}</h3>
                <p className="text-xs text-gray-400">{formatDate(selectedOrder.createdAt, lang)}</p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-400"
              >
                ✕
              </button>
            </div>

            {/* Modal body */}
            <div className="p-5 space-y-4">
              {/* Status */}
              <div>
                <p className="text-xs text-gray-400 mb-1">状态</p>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium ${STATUS_CONFIG[selectedOrder.status]?.color || ''}`}>
                    {STATUS_CONFIG[selectedOrder.status]?.label || selectedOrder.status}
                  </span>
                  <select
                    value={selectedOrder.status}
                    onChange={(e) => handleStatusUpdate(selectedOrder.orderNo, e.target.value)}
                    className="text-xs border border-gray-200 rounded px-2 py-1 text-gray-600 focus:outline-none focus:border-brand-400"
                  >
                    <option value="pending">待确认</option>
                    <option value="confirmed">已确认</option>
                    <option value="shipped">已发货</option>
                    <option value="completed">已完成</option>
                    <option value="cancelled">已取消</option>
                  </select>
                </div>
              </div>

              {/* Items */}
              <div>
                <p className="text-xs text-gray-400 mb-2">商品明细</p>
                <div className="space-y-2">
                  {selectedOrder.items.map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <img src={item.image} alt="" className="w-10 h-12 rounded object-cover bg-gray-50 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-gray-700 line-clamp-1">{item.name}</p>
                        <p className="text-gray-400">
                          × {item.quantity}
                          {item.size && ` · ${item.size}`}
                          {item.color && ` · ${item.color}`}
                        </p>
                      </div>
                      <span className="text-gray-500 font-medium shrink-0">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-3 mt-2 border-t border-gray-50">
                  <span className="text-sm font-bold text-gray-900">合计</span>
                  <span className="text-sm font-bold text-brand-600">{formatPrice(selectedOrder.total)}</span>
                </div>
              </div>

              {/* Shipping info */}
              {selectedOrder.shipping && (
                <div>
                  <p className="text-xs text-gray-400 mb-2">收件信息</p>
                  <div className="bg-gray-50 rounded-lg p-3 text-xs space-y-1">
                    <p><span className="text-gray-400">姓名:</span> <span className="text-gray-700">{selectedOrder.shipping.name}</span></p>
                    <p><span className="text-gray-400">电话:</span> <span className="text-gray-700">{selectedOrder.shipping.phone}</span></p>
                    <p><span className="text-gray-400">地址:</span> <span className="text-gray-700">{selectedOrder.shipping.address}</span></p>
                    <p><span className="text-gray-400">运输:</span> <span className="text-gray-700">{selectedOrder.shipping.method}</span></p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
