import { initialLanguage, rememberLanguage } from '@/utils/preferences'
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en/common.json'
import my from './locales/my/common.json'
import th from './locales/th/common.json'
export const languages = { en: 'English', my: 'မြန်မာ', th: 'ไทย' }
i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng
  rememberLanguage(lng)
})
void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, my: { translation: my }, th: { translation: th } },
  fallbackLng: 'en',
  supportedLngs: Object.keys(languages),
  lng: initialLanguage(),
  interpolation: { escapeValue: false },
})
export default i18n
