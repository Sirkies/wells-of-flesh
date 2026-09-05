const BASE_URL = '/api/characters'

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

async function request(url, options, messageKey) {
  const response = await fetch(url, options)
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

export async function fetchCharacters() {
  return request(BASE_URL, undefined, 'error.fetchCharacters')
}

export async function createCharacter(name) {
  return request(BASE_URL, postJson({ name }), 'error.createCharacter')
}

export async function deleteCharacter(characterId) {
  return request(`${BASE_URL}/${characterId}/delete`, { method: 'POST' }, 'error.deleteCharacter')
}

export async function addOrganoid(characterId, x, y, statValue) {
  return request(
    `${BASE_URL}/${characterId}/organoids`,
    postJson({ x, y, statValue }),
    'error.addOrganoid',
  )
}

export async function updateOrganoid(characterId, organoidId, statValue) {
  return request(
    `${BASE_URL}/${characterId}/organoids/${organoidId}/update`,
    postJson({ statValue }),
    'error.updateOrganoid',
  )
}

export async function removeOrganoid(characterId, organoidId) {
  return request(
    `${BASE_URL}/${characterId}/organoids/${organoidId}/remove`,
    { method: 'POST' },
    'error.removeOrganoid',
  )
}

export async function lockDiagonalChoice(characterId, choice) {
  return request(
    `${BASE_URL}/${characterId}/diagonal-choices`,
    postJson(choice),
    'error.lockDiagonalChoice',
  )
}
