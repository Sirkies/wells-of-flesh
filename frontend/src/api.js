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
    body: JSON.stringify({
      name,
      power: 0,
      impulse: 0,
      coordination: 0,
      gnosis: 0,
      calculation: 0,
      reception: 0,
      damage: 0,
      armorClass: 0,
    }),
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

export async function addOrganoid(characterId, organoid) {
  const response = await fetch(`${BASE_URL}/${characterId}/organoids`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(organoid),
  })
  if (!response.ok) {
    throw new Error(`Failed to add organoid: ${response.status}`)
  }
  return response.json()
}

export async function removeOrganoid(characterId, organoid) {
  const response = await fetch(`${BASE_URL}/${characterId}/organoids/remove`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(organoid),
  })
  if (!response.ok) {
    throw new Error(`Failed to remove organoid: ${response.status}`)
  }
  return response.json()
}
