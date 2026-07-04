import { useState, useEffect } from 'react'
import { useI18n } from '../lib/i18n'
import { SHIPPING } from '../lib/config'

const STORAGE_KEY = 'mc_shipping_info'

export function getSavedShippingInfo() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

/**
 * 收货信息表单 —— 带校验
 * onSubmit: 返回 { name, phone, address, method } 或 null（校验失败）
 */
export default function ShippingForm({ onInfoChange, className = '' }) {
  const { t, lang } = useI18n()
  const [info, setInfo] = useState({ name: '', phone: '', address: '', method: 'jt' })
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})

  // 加载已保存的信息
  useEffect(() => {
    const saved = getSavedShippingInfo()
    if (saved) {
      setInfo(saved)
      onInfoChange?.(saved)
    }
  }, [])

  // 信息变化时通知父组件 + 自动保存
  const updateInfo = (field, value) => {
    const newInfo = { ...info, [field]: value }
    setInfo(newInfo)
    // 校验
    if (touched[field]) {
      validateField(field, value)
    }
    onInfoChange?.(newInfo)
    // 保存到 localStorage（延迟，避免频繁写入）
    clearTimeout(updateInfo._timer)
    updateInfo._timer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newInfo))
      } catch {}
    }, 500)
  }

  const validateField = (field, value) => {
    let err = null
    if (field === 'name' && !value.trim()) {
      err = t('cart.name_required')
    }
    if (field === 'phone') {
      if (!value.trim()) {
        err = t('cart.phone_required')
      } else if (!/^[0-9+\-\s()]{7,15}$/.test(value.trim())) {
        err = t('cart.phone_invalid')
      }
    }
    if (field === 'address' && !value.trim()) {
      err = t('cart.address_required')
    }
    setErrors(prev => ({ ...prev, [field]: err }))
    return !err
  }

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }))
    validateField(field, info[field])
  }

  // 获取运输方式标签
  const methodLabel = (m) => {
    if (lang === 'ms') return m.labelMs
    if (lang === 'en') return m.label
    return m.label
  }

  const inputClass = (field) => `
    w-full px-3 py-2 rounded-lg border text-sm transition-colors
    focus:outline-none focus:ring-1
    ${errors[field]
      ? 'border-red-300 focus:border-red-400 focus:ring-red-400'
      : 'border-gray-200 focus:border-brand-400 focus:ring-brand-400'
    }
  `

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Name */}
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">
          {t('cart.name')} <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={info.name}
          onChange={e => updateInfo('name', e.target.value)}
          onBlur={() => handleBlur('name')}
          placeholder={t('cart.name_placeholder')}
          className={inputClass('name')}
        />
        {errors.name && <p className="text-[11px] text-red-500 mt-1">{errors.name}</p>}
      </div>

      {/* Phone */}
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">
          {t('cart.phone')} <span className="text-red-500">*</span>
        </label>
        <input
          type="tel"
          value={info.phone}
          onChange={e => updateInfo('phone', e.target.value)}
          onBlur={() => handleBlur('phone')}
          placeholder={t('cart.phone_placeholder')}
          className={inputClass('phone')}
        />
        {errors.phone && <p className="text-[11px] text-red-500 mt-1">{errors.phone}</p>}
      </div>

      {/* Address */}
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">
          {t('cart.address')} <span className="text-red-500">*</span>
        </label>
        <textarea
          value={info.address}
          onChange={e => updateInfo('address', e.target.value)}
          onBlur={() => handleBlur('address')}
          placeholder={t('cart.address_placeholder')}
          rows={3}
          className={inputClass('address') + ' resize-none'}
        />
        {errors.address && <p className="text-[11px] text-red-500 mt-1">{errors.address}</p>}
      </div>

      {/* Shipping method */}
      <div>
        <label className="block text-xs font-medium text-gray-600 mb-1">
          {t('cart.shipping_method')}
        </label>
        <div className="flex flex-wrap gap-2">
          {SHIPPING.methods.map(m => (
            <button
              key={m.id}
              type="button"
              onClick={() => updateInfo('method', m.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                info.method === m.id
                  ? 'border-brand-400 bg-brand-50 text-brand-700'
                  : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {methodLabel(m)}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/**
 * 校验收货信息是否完整
 */
export function validateShipping(info) {
  if (!info) return false
  if (!info.name?.trim()) return false
  if (!info.phone?.trim()) return false
  if (!/^[0-9+\-\s()]{7,15}$/.test(info.phone.trim())) return false
  if (!info.address?.trim()) return false
  return true
}
