import { en } from './en'
import { ru } from './ru'

export const LOCALES = { ru, en }
export const LOCALE_NAMES = { ru: 'Русский', en: 'English' }

/** Russian is the language the game is written in, so it is what you get by default. */
export const DEFAULT_LOCALE = 'ru'

/** Consulted for any key a locale has not translated yet. */
export const FALLBACK_LOCALE = 'en'

export const STORAGE_KEY = 'wellsofflesh.locale'
