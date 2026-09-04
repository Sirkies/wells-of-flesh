import { useEffect, useState } from 'react'
import { createCharacter, deleteCharacter, fetchCharacters } from './api'
import { OrganoidGrid } from './OrganoidGrid'
import './App.css'

const STAT_FIELDS = [
  'power',
  'impulse',
  'coordination',
  'gnosis',
  'calculation',
  'reception',
  'damage',
  'armorClass',
  'health',
]

function App() {
  const [characters, setCharacters] = useState([])
  const [newName, setNewName] = useState('')
  const [error, setError] = useState(null)

  function loadCharacters() {
    fetchCharacters()
      .then(setCharacters)
      .catch((err) => setError(err.message))
  }

  useEffect(() => {
    loadCharacters()
  }, [])

  async function handleCreate(event) {
    event.preventDefault()
    if (!newName.trim()) {
      return
    }
    try {
      await createCharacter(newName.trim())
      setNewName('')
      loadCharacters()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(characterId) {
    try {
      await deleteCharacter(characterId)
      loadCharacters()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="page">
      <h1>Characters</h1>

      {error && <p className="error">{error}</p>}

      <form onSubmit={handleCreate} className="create-form">
        <input
          type="text"
          placeholder="Character name"
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
        />
        <button type="submit">Create character</button>
      </form>

      {characters.length === 0 && <p>No characters yet.</p>}

      <ul className="character-list">
        {characters.map((character) => (
          <li key={character.id} className="character-card">
            <div className="character-header">
              <h2>{character.name}</h2>
              <button type="button" onClick={() => handleDelete(character.id)}>
                Delete
              </button>
            </div>

            <ul className="stats">
              {STAT_FIELDS.map((field) => (
                <li key={field}>
                  {field}: {character[field]}
                </li>
              ))}
            </ul>

            <h3>Organoids</h3>
            {character.organoids.length === 0 ? (
              <p>None</p>
            ) : (
              <ul className="organoid-list">
                {character.organoids.map((organoid) => (
                  <li key={organoid.id}>
                    Organoid #{organoid.id} (health: {organoid.health},{' '}
                    {organoid.active ? 'active' : 'frozen'})
                  </li>
                ))}
              </ul>
            )}

            <OrganoidGrid
              characterId={character.id}
              onUpdated={loadCharacters}
              onError={setError}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App
