import { useI18n } from '../lib/i18n'

/**
 * 库存标签
 * stock = 0 → 缺货
 * stock <= 5 → 低库存
 * stock > 5 → 有货
 */
export default function StockBadge({ stock, className = '' }) {
  const { t } = useI18n()

  if (stock === 0) {
    return (
      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-red-50 text-red-600 ${className}`}>
        {t('product.out_of_stock')}
      </span>
    )
  }

  if (stock <= 5) {
    return (
      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-50 text-amber-600 ${className}`}>
        {t('product.low_stock', { qty: stock })}
      </span>
    )
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-green-50 text-green-600 ${className}`}>
      {t('product.in_stock')}
    </span>
  )
}
