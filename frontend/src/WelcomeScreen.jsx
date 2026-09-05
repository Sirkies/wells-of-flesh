import { useState } from 'react'
import { createAccount, signIn } from './api'
import { describeError, useTranslation } from './i18n/translate'

/**
 * The first screen: create an account, or sign back in with a code.
 *
 * A new account is shown its code once here, before going any further. The code
 * is the only way back in from another browser, so this step exists to make the
 * player stop and write it down rather than discovering the problem later.
 */
export function WelcomeScreen({ onSignedIn }) {
  const { t } = useTranslation()
  const [mode, setMode] = useState('create')
  const [name, setName] = useState('')
  const [role, setRole] = useState('PLAYER')
  const [code, setCode] = useState('')
  const [createdAccount, setCreatedAccount] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function handleCreate(event) {
    event.preventDefault()
    if (!name.trim() || busy) return
    setBusy(true)
    setError(null)
    try {
      setCreatedAccount(await createAccount(name.trim(), role))
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  async function handleSignIn(event) {
    event.preventDefault()
    if (!code.trim() || busy) return
    setBusy(true)
    setError(null)
    try {
      onSignedIn(await signIn(code.trim().toUpperCase()))
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  if (createdAccount) {
    return (
      <div className="welcome">
        <h2>{t('auth.codeTitle')}</h2>
        <p className="welcome-code">{createdAccount.code}</p>
        <p className="welcome-note">{t('auth.codeExplain')}</p>
        <button type="button" onClick={() => onSignedIn(createdAccount)}>
          {t('auth.continue')}
        </button>
      </div>
    )
  }

  return (
    <div className="welcome">
      {error && <p className="error">{describeError(t, error)}</p>}

      {mode === 'create' ? (
        <form onSubmit={handleCreate}>
          <h2>{t('auth.createTitle')}</h2>
          <input
            type="text"
            placeholder={t('auth.namePlaceholder')}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <fieldset className="welcome-roles">
            <legend>{t('auth.role')}</legend>
            {[
              ['PLAYER', 'auth.rolePlayer'],
              ['DM', 'auth.roleDm'],
            ].map(([value, labelKey]) => (
              <label key={value}>
                <input
                  type="radio"
                  name="role"
                  value={value}
                  checked={role === value}
                  onChange={() => setRole(value)}
                />
                {t(labelKey)}
              </label>
            ))}
          </fieldset>
          <button type="submit" disabled={busy}>
            {t('auth.create')}
          </button>
          <button type="button" className="welcome-switch" onClick={() => setMode('signIn')}>
            {t('auth.haveCode')}
          </button>
        </form>
      ) : (
        <form onSubmit={handleSignIn}>
          <h2>{t('auth.signInTitle')}</h2>
          <input
            type="text"
            placeholder={t('auth.codePlaceholder')}
            value={code}
            autoComplete="off"
            onChange={(event) => setCode(event.target.value.toUpperCase())}
          />
          <button type="submit" disabled={busy}>
            {t('auth.signIn')}
          </button>
          <button type="button" className="welcome-switch" onClick={() => setMode('create')}>
            {t('auth.back')}
          </button>
        </form>
      )}
    </div>
  )
}
