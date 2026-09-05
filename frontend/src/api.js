const BASE_URL = '/api/characters'

export async function fetchCharacters() {
  const response = await fetch(BASE_URL)
  if (!response.ok) {
    throw new Error(`Failed to fetch characters: ${response.status}`)
  }
  return response.json()
}

export async function createCharacter(name) {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  })
  if (!response.ok) {
    throw new Error(`Failed to create character: ${response.status}`)
  }
  return response.json()
}

export async function deleteCharacter(characterId) {
  const response = await fetch(`${BASE_URL}/${characterId}/delete`, {
    method: 'POST',
  })
  if (!response.ok) {
    throw new Error(`Failed to delete character: ${response.status}`)
  }
  return response.json()
}

export async function addOrganoid(characterId, x, y, statValue) {
  const response = await fetch(`${BASE_URL}/${characterId}/organoids`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ x, y, statValue }),
  })
  if (!response.ok) {
    throw new Error(`Failed to add organoid: ${response.status}`)
  }
  return response.json()
}

export async function updateOrganoid(characterId, organoidId, statValue) {
  const response = await fetch(`${BASE_URL}/${characterId}/organoids/${organoidId}/update`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ statValue }),
  })
  if (!response.ok) {
    throw new Error(`Failed to update organoid: ${response.status}`)
  }
  return response.json()
}

export async function removeOrganoid(characterId, organoidId) {
  const response = await fetch(`${BASE_URL}/${characterId}/organoids/${organoidId}/remove`, {
    method: 'POST',
  })
  if (!response.ok) {
    throw new Error(`Failed to remove organoid: ${response.status}`)
  }
  return response.json()
}

export async function lockDiagonalChoice(characterId, choice) {
  const response = await fetch(`${BASE_URL}/${characterId}/diagonal-choices`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(choice),
  })
  if (!response.ok) {
    throw new Error(`Failed to lock diagonal choice: ${response.status}`)
  }
  return response.json()
}
