import { useI18n } from '../lib/i18n'

export default function SearchBar({ value, onChange, sort, onSortChange }) {
  const { t } = useI18n()

  return (
    <div className="flex gap-2 mb-4">
      {/* Search input */}
      <div className="flex-1 relative">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={t('home.search_placeholder')}
          className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400 transition-colors"
        />
      </div>

      {/* Sort dropdown */}
      <select
        value={sort}
        onChange={e => onSortChange(e.target.value)}
        className="px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 focus:outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400 transition-colors bg-white"
      >
        <option value="default">{t('home.sort_default')}</option>
        <option value="price-low">{t('home.sort_price_low')}</option>
        <option value="price-high">{t('home.sort_price_high')}</option>
        <option value="name">{t('home.sort_name')}</option>
      </select>
    </div>
  )
}
