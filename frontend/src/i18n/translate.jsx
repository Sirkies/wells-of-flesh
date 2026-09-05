import { createContext, Fragment, useContext } from 'react'
import { FALLBACK_LOCALE, LOCALES } from './dictionaries'

export const LocaleContext = createContext(null)

/**
 * Fills {placeholders} in a template.
 *
 * Values are usually strings or numbers, in which case the result is a plain
 * string. A value may also be a React element — that is how a phrase keeps a
 * bold fragment without smuggling markup into the dictionaries — and then the
 * result is a list of nodes instead.
 */
function interpolate(template, values) {
  let hasElement = false

  const filled = template.split(/(\{[a-zA-Z0-9_]+\})/g).map((part) => {
    const name = /^\{([a-zA-Z0-9_]+)\}$/.exec(part)?.[1]
    if (name === undefined || !(name in values)) {
      return part
    }
    const value = values[name]
    if (typeof value === 'object' && value !== null) {
      hasElement = true
    }
    return value
  })

  if (!hasElement) {
    return filled.join('')
  }
  return filled.map((part, index) => <Fragment key={index}>{part}</Fragment>)
}

/** Builds the `t` function for one locale, falling back a key at a time. */
export function createTranslator(locale) {
  return function t(key, values) {
    const template = LOCALES[locale]?.[key] ?? LOCALES[FALLBACK_LOCALE][key] ?? key
    return values ? interpolate(template, values) : template
  }
}

export function useTranslation() {
  const context = useContext(LocaleContext)
  if (!context) {
    throw new Error('useTranslation must be used inside a LocaleProvider')
  }
  return context
}

/**
 * Readable text for a failure. Errors we raised ourselves carry a dictionary
 * key; anything else (a dropped connection, say) only has its own message.
 */
export function describeError(t, error) {
  if (error?.messageKey) {
    return t(error.messageKey, error.params)
  }
  return error?.message ?? String(error)
}
