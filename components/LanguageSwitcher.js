import { useI18n } from '../lib/i18n'

export default function LanguageSwitcher() {
  const { lang, setLang, languages } = useI18n()

  return (
    <div className="flex items-center gap-1">
      {languages.map(l => (
        <button
          key={l.code}
          onClick={() => setLang(l.code)}
          className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
            lang === l.code
              ? 'bg-brand-600 text-white'
              : 'text-gray-500 hover:bg-gray-100'
          }`}
          title={l.label}
        >
          {l.code.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
