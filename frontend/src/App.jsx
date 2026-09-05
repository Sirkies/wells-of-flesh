import { useEffect, useState } from 'react'
import { createCharacter, deleteCharacter, fetchCharacters, lockDiagonalChoice } from './api'
import { DiagonalChoiceDialog } from './DiagonalChoiceDialog'
import { OrganoidGrid } from './OrganoidGrid'
import './App.css'

const STAT_FIELDS = [
  'power',
  'impulse',
  'coordination',
  'gnosis',
  'calculation',
  'reception',
  'health',
]

function choiceKey(characterId, pending) {
  return `${characterId}:${pending.firstX},${pending.firstY}-${pending.secondX},${pending.secondY}`
}

/** The first unanswered diagonal synergy the player has not put off. */
function findActiveChoice(characters, deferred) {
  for (const character of characters) {
    const pending = (character.pendingDiagonalChoices ?? []).find(
      (candidate) => !deferred.has(choiceKey(character.id, candidate)),
    )
    if (pending) {
      return { character, pending }
    }
  }
  return null
}

function App() {
  const [characters, setCharacters] = useState([])
  const [newName, setNewName] = useState('')
  const [error, setError] = useState(null)
  const [deferredChoices, setDeferredChoices] = useState(() => new Set())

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

  async function handleChooseDiagonal(character, pending, option) {
    try {
      await lockDiagonalChoice(character.id, {
        firstX: pending.firstX,
        firstY: pending.firstY,
        secondX: pending.secondX,
        secondY: pending.secondY,
        targetX: option.x,
        targetY: option.y,
      })
      loadCharacters()
    } catch (err) {
      setError(err.message)
    }
  }

  function handleDeferDiagonal(character, pending) {
    setDeferredChoices((current) => new Set(current).add(choiceKey(character.id, pending)))
  }

  const activeChoice = findActiveChoice(characters, deferredChoices)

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

            <OrganoidGrid
              characterId={character.id}
              organoids={character.organoids}
              strengthenedCells={character.strengthenedCells}
              onUpdated={loadCharacters}
              onError={setError}
            />
          </li>
        ))}
      </ul>

      {activeChoice && (
        <DiagonalChoiceDialog
          characterName={activeChoice.character.name}
          pending={activeChoice.pending}
          onChoose={(option) =>
            handleChooseDiagonal(activeChoice.character, activeChoice.pending, option)
          }
          onDefer={() => handleDeferDiagonal(activeChoice.character, activeChoice.pending)}
        />
      )}
    </div>
  )
}

export default App
