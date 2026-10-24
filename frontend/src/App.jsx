import { useEffect, useState } from 'react'
import {
  createCharacter,
  deleteCharacter,
  fetchAccounts,
  fetchCharacters,
  fetchMe,
  lockDiagonalChoice,
  resetDiagonalChoices,
} from './api'
import { DiagonalChoiceDialog } from './DiagonalChoiceDialog'
import { DmRoster } from './DmRoster'
import { Inventory } from './Inventory'
import { LOCALE_NAMES, LOCALES } from './i18n/dictionaries'
import { describeError, useTranslation } from './i18n/translate'
import { OrganoidGrid } from './OrganoidGrid'
import { clearSession, readSession, writeSession } from './session'
import { WelcomeScreen } from './WelcomeScreen'
import './App.css'

/*
 * Ten seconds keeps a session feeling live without the roster becoming a
 * pointless load on a free instance. The database stays awake at any interval
 * under its idle timeout, so this number is about responsiveness, not cost —
 * what bounds the cost is only polling a visible tab.
 */
const POLL_INTERVAL_MS = 10000

const STAT_FIELDS = [
  'power',
  'impulse',
  'coordination',
  'gnosis',
  'calculation',
  'reception',
  'health',
]

/**
 * Identifies a put-off choice by the two organoids that form the pair, not by
 * the cells they sit on. Tearing one off and placing another on the same cell
 * makes a new organoid with a new id, so the question is asked again — keying
 * by coordinates made those two situations indistinguishable and left a
 * dismissed choice permanently unanswerable.
 */
function choiceKey(character, pending) {
  const organoids = character.organoids ?? []
  const first = organoids.find((o) => o.x === pending.firstX && o.y === pending.firstY)
  const second = organoids.find((o) => o.x === pending.secondX && o.y === pending.secondY)
  return `${character.id}:${first?.id}-${second?.id}`
}

/** The first unanswered diagonal synergy the player has not put off. */
function findActiveChoice(characters, deferred) {
  for (const character of characters) {
    const pending = (character.pendingDiagonalChoices ?? []).find(
      (candidate) => !deferred.has(choiceKey(character, candidate)),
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
  const [players, setPlayers] = useState([])
  const [expandedId, setExpandedId] = useState(null)
  // A DM only gets the dialog for the character they deliberately opened.
  const [resolvingId, setResolvingId] = useState(null)

  function loadCharacters() {
    fetchCharacters().then(setCharacters).catch(setError)
  }

  const isDm = account?.role === 'DM'
  const askable = isDm ? characters.filter((character) => character.id === resolvingId) : characters
  const activeChoice = account ? findActiveChoice(askable, deferredChoices) : null
  const choiceOpen = activeChoice !== null

  /**
   * The DM's roster shows other people's work, so it refreshes itself rather
   * than waiting to be reloaded — during a session players are editing
   * constantly and a stale board is worse than useless.
   *
   * It only runs while the tab is actually being looked at. The database is on
   * a plan that suspends when idle and bills compute by the hour, so a roster
   * polling from a forgotten tab would hold it awake for days and spend the
   * monthly allowance on nobody. Coming back to the tab refreshes at once
   * rather than waiting out the interval.
   *
   * Polling pauses while a choice is on screen: answering it writes, and
   * swapping the question out from under the DM mid-tap would be worse than a
   * few seconds of staleness. Failures are swallowed — a blip should leave the
   * last good roster up, not replace it with an error.
   */
  useEffect(() => {
    if (!isDm || checkingSession || choiceOpen) return undefined

    let cancelled = false
    const refresh = () => {
      if (document.visibilityState !== 'visible') return
      fetchCharacters()
        .then((loaded) => {
          if (!cancelled) setCharacters(loaded)
        })
        .catch(() => {})
      // The player list has to come along. Polling characters alone meant a
      // player who signed up after this page loaded was unknown here, and their
      // character was filed under "no player" — with an owner it did have.
      fetchAccounts()
        .then((loaded) => {
          if (!cancelled) setPlayers(loaded)
        })
        .catch(() => {})
    }

    const timer = setInterval(refresh, POLL_INTERVAL_MS)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      cancelled = true
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [isDm, checkingSession, choiceOpen])


  /**
   * Brings a character's put-off choices back. For a DM it also names the
   * character being worked on, which is what lets the dialog open at all —
   * see how activeChoice is picked below.
   */
  function handleResumeChoices(characterId) {
    setResolvingId(characterId)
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

  // Only a DM may read the roster, and only a DM needs it — it is what turns a
  // character's playerId into the name of the person sitting at the table.
  useEffect(() => {
    if (account?.role !== 'DM' || checkingSession) return
    fetchAccounts().then(setPlayers).catch(setError)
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
    setDeferredChoices((current) => new Set(current).add(choiceKey(character, pending)))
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
        <DmRoster
          characters={characters}
          players={players}
          expandedId={expandedId}
          onToggle={setExpandedId}
          onUpdated={loadCharacters}
          onError={setError}
          onResetChoices={handleResetChoices}
          onResumeChoices={handleResumeChoices}
        />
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
                      {t(`stat.${field}`)}:{' '}
                      {field === 'health'
                        ? `${character.currentHealth}/${character.health}`
                        : character[field]}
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

                <Inventory
                  characterId={character.id}
                  items={character.items}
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
