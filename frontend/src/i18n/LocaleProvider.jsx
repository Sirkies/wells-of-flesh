import { useEffect, useMemo, useState } from 'react'
import { DEFAULT_LOCALE, LOCALES, STORAGE_KEY } from './dictionaries'
import { createTranslator, LocaleContext } from './translate'

function readStoredLocale() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored && LOCALES[stored] ? stored : DEFAULT_LOCALE
  } catch {
    return DEFAULT_LOCALE
  }
}

export function LocaleProvider({ children }) {
  const [locale, setLocale] = useState(readStoredLocale)

  const value = useMemo(
    () => ({ locale, setLocale, t: createTranslator(locale) }),
    [locale],
  )

  useEffect(() => {
    document.documentElement.lang = locale
    document.title = value.t('app.documentTitle')
    try {
      localStorage.setItem(STORAGE_KEY, locale)
    } catch {
      // Site data may be blocked; the language just will not be remembered.
    }
  }, [locale, value])

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}
