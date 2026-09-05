const STORAGE_KEY = 'wellsofflesh.session'

/**
 * The signed-in account, kept in the browser.
 *
 * The stored code is what identifies the caller to the API, so this is what
 * keeps someone signed in between visits. It is per-browser: on another device
 * you sign in with the code again.
 */
export function readSession() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return null
    const session = JSON.parse(stored)
    return session?.code ? session : null
  } catch {
    return null
  }
}

export function writeSession(account) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(account))
  } catch {
    // Site data may be blocked; the session then lasts only for this page.
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing stored means nothing to clear.
  }
}
