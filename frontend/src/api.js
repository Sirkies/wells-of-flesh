import { readSession } from './session'

const BASE_URL = '/api'
const CHARACTERS_URL = `${BASE_URL}/characters`

/**
 * A failed request. It carries a dictionary key rather than a finished
 * sentence, so the message is rendered in whatever language is on screen when
 * it is shown rather than the one that was active when it was thrown.
 */
export class ApiError extends Error {
  constructor(messageKey, params) {
    super(`${messageKey} (${params.status})`)
    this.name = 'ApiError'
    this.messageKey = messageKey
    this.params = params
  }
}

/** The signed-in account's code identifies the caller on every request. */
function authHeaders() {
  const code = readSession()?.code
  return code ? { 'X-Player-Code': code } : {}
}

async function request(url, options, messageKey) {
  const response = await fetch(url, {
    ...options,
    headers: { ...authHeaders(), ...(options?.headers ?? {}) },
  })
  if (!response.ok) {
    throw new ApiError(messageKey, { status: response.status })
  }
  return response.json()
}

function postJson(body) {
  return {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }
}

export async function createAccount(name, role) {
  return request(`${BASE_URL}/accounts`, postJson({ name, role }), 'error.createAccount')
}

export async function signIn(code) {
  return request(`${BASE_URL}/accounts/sign-in`, postJson({ code }), 'error.signIn')
}

/** Re-checks a stored code on load, so a code that no longer works signs out. */
export async function fetchMe() {
  return request(`${BASE_URL}/accounts/me`, undefined, 'error.signIn')
}

export async function fetchCharacters() {
  return request(CHARACTERS_URL, undefined, 'error.fetchCharacters')
}

export async function createCharacter(name) {
  return request(CHARACTERS_URL, postJson({ name }), 'error.createCharacter')
}

export async function deleteCharacter(characterId) {
  return request(
    `${CHARACTERS_URL}/${characterId}/delete`,
    { method: 'POST' },
    'error.deleteCharacter',
  )
}

export async function addOrganoid(characterId, x, y, statValue) {
  return request(
    `${CHARACTERS_URL}/${characterId}/organoids`,
    postJson({ x, y, statValue }),
    'error.addOrganoid',
  )
}

export async function updateOrganoid(characterId, organoidId, statValue) {
  return request(
    `${CHARACTERS_URL}/${characterId}/organoids/${organoidId}/update`,
    postJson({ statValue }),
    'error.updateOrganoid',
  )
}

export async function removeOrganoid(characterId, organoidId) {
  return request(
    `${CHARACTERS_URL}/${characterId}/organoids/${organoidId}/remove`,
    { method: 'POST' },
    'error.removeOrganoid',
  )
}

/** Sets the breaths an organoid has left. 0 tears it off; the whole character comes back. */
export async function setOrganoidHealth(characterId, organoidId, value) {
  return request(
    `${CHARACTERS_URL}/${characterId}/organoids/${organoidId}/health`,
    postJson({ value }),
    'error.setHealth',
  )
}

/**
 * Moves the breaths by a step rather than to a value, so a player and the DM
 * tapping at once both count instead of one overwriting the other.
 */
export async function adjustOrganoidHealth(characterId, organoidId, delta) {
  return request(
    `${CHARACTERS_URL}/${characterId}/organoids/${organoidId}/health/adjust`,
    postJson({ delta }),
    'error.setHealth',
  )
}

export async function lockDiagonalChoice(characterId, choice) {
  return request(
    `${CHARACTERS_URL}/${characterId}/diagonal-choices`,
    postJson(choice),
    'error.lockDiagonalChoice',
  )
}

export async function resetDiagonalChoices(characterId) {
  return request(
    `${CHARACTERS_URL}/${characterId}/diagonal-choices/reset`,
    { method: 'POST' },
    'error.resetDiagonalChoices',
  )
}

/** The player roster a DM needs to attribute characters. DMs only. */
export async function fetchAccounts() {
  return request(`${BASE_URL}/accounts`, undefined, 'error.fetchAccounts')
}

export async function addItem(characterId, name) {
  return request(`${CHARACTERS_URL}/${characterId}/items`, postJson({ name }), 'error.addItem')
}

export async function renameItem(characterId, itemId, name) {
  return request(
    `${CHARACTERS_URL}/${characterId}/items/${itemId}/update`,
    postJson({ name }),
    'error.renameItem',
  )
}

export async function removeItem(characterId, itemId) {
  return request(
    `${CHARACTERS_URL}/${characterId}/items/${itemId}/remove`,
    { method: 'POST' },
    'error.removeItem',
  )
}
