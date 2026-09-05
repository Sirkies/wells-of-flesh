import { useEffect, useState } from 'react'
import { createCharacter, deleteCharacter, fetchCharacters, lockDiagonalChoice } from './api'
import { DiagonalChoiceDialog } from './DiagonalChoiceDialog'
import { LOCALE_NAMES, LOCALES } from './i18n/dictionaries'
import { describeError, useTranslation } from './i18n/translate'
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
  const { t, locale, setLocale } = useTranslation()
  const [characters, setCharacters] = useState([])
  const [newName, setNewName] = useState('')
  const [error, setError] = useState(null)
  const [deferredChoices, setDeferredChoices] = useState(() => new Set())

  function loadCharacters() {
    fetchCharacters().then(setCharacters).catch(setError)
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
      setError(err)
    }
  }

  async function handleDelete(characterId) {
    try {
      await deleteCharacter(characterId)
      loadCharacters()
    } catch (err) {
      setError(err)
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
      setError(err)
    }
  }

  function handleDeferDiagonal(character, pending) {
    setDeferredChoices((current) => new Set(current).add(choiceKey(character.id, pending)))
  }

  const activeChoice = findActiveChoice(characters, deferredChoices)

  return (
    <div className="page">
      <div className="page-header">
        <h1>{t('app.title')}</h1>
        <label className="locale-switch">
          {t('app.language')}
          <select value={locale} onChange={(event) => setLocale(event.target.value)}>
            {Object.keys(LOCALES).map((code) => (
              <option key={code} value={code}>
                {LOCALE_NAMES[code]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && <p className="error">{describeError(t, error)}</p>}

      <form onSubmit={handleCreate} className="create-form">
        <input
          type="text"
          placeholder={t('app.namePlaceholder')}
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
        />
        <button type="submit">{t('app.createCharacter')}</button>
      </form>

      {characters.length === 0 && <p>{t('app.noCharacters')}</p>}

      <ul className="character-list">
        {characters.map((character) => (
          <li key={character.id} className="character-card">
            <div className="character-header">
              <h2>{character.name}</h2>
              <button type="button" onClick={() => handleDelete(character.id)}>
                {t('app.delete')}
              </button>
            </div>

            <ul className="stats">
              {STAT_FIELDS.map((field) => (
                <li key={field}>
                  {t(`stat.${field}`)}: {character[field]}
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
