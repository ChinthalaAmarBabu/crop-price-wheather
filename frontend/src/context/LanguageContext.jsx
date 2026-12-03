import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { translations } from '../i18n/translations'

const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem('cropwise-lang') === 'te' ? 'te' : 'en' } catch { return 'en' }
  })

  useEffect(() => {
    document.documentElement.lang = lang
    try { localStorage.setItem('cropwise-lang', lang) } catch { /* ignore */ }
  }, [lang])

  // t('key', { name: 'value' }) replaces {name} placeholders
  const t = useCallback((key, vars = {}) => {
    const text = translations[lang][key] ?? translations.en[key] ?? key
    return text.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : `{${k}}`))
  }, [lang])

  const locale = lang === 'te' ? 'te-IN' : 'en-IN'
  const toggleLang = useCallback(() => setLang((l) => (l === 'en' ? 'te' : 'en')), [])
  const formatDate = useCallback((iso, opts = { day: 'numeric', month: 'short' }) => {
    if (!iso) return ''
    return new Date(`${String(iso).slice(0, 10)}T00:00:00`).toLocaleDateString(locale, opts)
  }, [locale])

  const value = useMemo(() => ({ lang, locale, t, toggleLang, formatDate }), [lang, locale, t, toggleLang, formatDate])
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider')
  return ctx
}
