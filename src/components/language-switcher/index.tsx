import { Globe2, ChevronDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { languages } from '@/i18n'
export function LanguageSwitcher() {
  const { t, i18n } = useTranslation()
  return (
    <label className="language">
      <Globe2 size={18} />
      <select
        aria-label={t('language')}
        value={i18n.language}
        onChange={(e) => void i18n.changeLanguage(e.target.value)}
      >
        {Object.entries(languages).map(([code, name]) => (
          <option value={code} key={code}>
            {name}
          </option>
        ))}
      </select>
      <ChevronDown size={16} />
    </label>
  )
}
