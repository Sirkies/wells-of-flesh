import { useEffect, useState } from 'react'
import {
  createCharacter,
  deleteCharacter,
  fetchCharacters,
  fetchMe,
  lockDiagonalChoice,
  resetDiagonalChoices,
} from './api'
import { DiagonalChoiceDialog } from './DiagonalChoiceDialog'
import { LOCALE_NAMES, LOCALES } from './i18n/dictionaries'
import { describeError, useTranslation } from './i18n/translate'
import { OrganoidGrid } from './OrganoidGrid'
import { clearSession, readSession, writeSession } from './session'
import { WelcomeScreen } from './WelcomeScreen'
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
  const [account, setAccount] = useState(readSession)
  // Until the stored code has been re-checked, we do not know whether it still
  // works, so neither screen is shown yet.
  const [checkingSession, setCheckingSession] = useState(() => readSession() !== null)
  const [characters, setCharacters] = useState([])
  const [newName, setNewName] = useState('')
  const [error, setError] = useState(null)
  const [deferredChoices, setDeferredChoices] = useState(() => new Set())
  const [codeShown, setCodeShown] = useState(false)

  function loadCharacters() {
    fetchCharacters()
      .then((loaded) => {
        setCharacters(loaded)
        pruneDeferred(loaded)
      })
      .catch(setError)
  }

  /**
   * Forget deferrals whose synergy no longer exists. Putting it off means "not
   * now", not "never": without this, a choice dismissed once could never be
   * asked again, because the key is the pair's coordinates and reforming the
   * same pair reproduces it exactly.
   */
  function pruneDeferred(loaded) {
    setDeferredChoices((current) => {
      if (current.size === 0) return current
      const live = new Set()
      loaded.forEach((character) => {
        const pendings = character.pendingDiagonalChoices ?? []
        pendings.forEach((pending) => live.add(choiceKey(character.id, pending)))
      })
      const kept = new Set([...current].filter((key) => live.has(key)))
      return kept.size === current.size ? current : kept
    })
  }

  /** Brings a character's put-off choices back, so the dialog can be reopened. */
  function handleResumeChoices(characterId) {
    setDeferredChoices(
      (current) => new Set([...current].filter((key) => !key.startsWith(`${characterId}:`))),
    )
  }

  /**
   * Unlocks every settled side on a character. Any synergy that still has two
   * live sides becomes a question again, so the dismissals are cleared too —
   * otherwise the reset would just leave the bonus switched off.
   */
  async function handleResetChoices(characterId) {
    try {
      await resetDiagonalChoices(characterId)
      handleResumeChoices(characterId)
      loadCharacters()
    } catch (err) {
      setError(err)
    }
  }

  // A stored code can stop working — the account was removed, or the database
  // was reset — so it is re-checked once on load rather than trusted.
  useEffect(() => {
    if (!checkingSession) return
    fetchMe()
      .then((verified) => {
        setAccount(verified)
        writeSession({ ...verified, code: readSession()?.code })
      })
      .catch(() => {
        clearSession()
        setAccount(null)
      })
      .finally(() => setCheckingSession(false))
  }, [checkingSession])

  useEffect(() => {
    if (account && !checkingSession) {
      loadCharacters()
    }
  }, [account, checkingSession])

  function handleSignedIn(signedIn) {
    writeSession(signedIn)
    setAccount(signedIn)
    setError(null)
  }

  function handleSignOut() {
    clearSession()
    setAccount(null)
    setCharacters([])
    setCodeShown(false)
  }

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

  const localeSwitch = (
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
  )

  if (checkingSession) {
    return <div className="page" />
  }

  if (!account) {
    return (
      <div className="page">
        <div className="page-header">
          <h1>{t('app.documentTitle')}</h1>
          {localeSwitch}
        </div>
        <WelcomeScreen onSignedIn={handleSignedIn} />
      </div>
    )
  }

  const activeChoice = findActiveChoice(characters, deferredChoices)
  const isDm = account.role === 'DM'

  return (
    <div className="page">
      <div className="page-header">
        <h1>{t('app.title')}</h1>
        {localeSwitch}
      </div>

      <div className="account-bar">
        <span>
          {t('auth.signedInAs', {
            name: account.name,
            role: t(isDm ? 'auth.roleDm' : 'auth.rolePlayer'),
          })}
        </span>
        <button type="button" className="link-button" onClick={() => setCodeShown((on) => !on)}>
          {t('auth.showCode')}
        </button>
        <button type="button" className="link-button" onClick={handleSignOut}>
          {t('auth.signOut')}
        </button>
      </div>
      {codeShown && (
        <p className="account-code">{t('auth.yourCode', { code: readSession()?.code ?? '' })}</p>
      )}

      {error && <p className="error">{describeError(t, error)}</p>}

      {isDm ? (
        <div className="dm-pending">
          <h2>{t('dm.pendingTitle')}</h2>
          <p>{t('dm.pendingBody')}</p>
        </div>
      ) : (
        <>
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

                {(character.pendingDiagonalChoices ?? []).length > 0 && (
                  <div className="pending-choices">
                    <span>
                      {t('diagonal.pending', {
                        count: character.pendingDiagonalChoices.length,
                      })}
                    </span>
                    <button
                      type="button"
                      className="link-button"
                      onClick={() => handleResumeChoices(character.id)}
                    >
                      {t('diagonal.resume')}
                    </button>
                  </div>
                )}

                {(character.diagonalChoices ?? []).length > 0 && (
                  <div className="pending-choices locked">
                    <span>
                      {t('diagonal.locked', { count: character.diagonalChoices.length })}
                    </span>
                    <button
                      type="button"
                      className="link-button"
                      onClick={() => handleResetChoices(character.id)}
                    >
                      {t('diagonal.reset')}
                    </button>
                  </div>
                )}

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
        </>
      )}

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
