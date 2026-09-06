import { useState } from 'react'
import { addItem, removeItem, renameItem } from './api'
import { useTranslation } from './i18n/translate'

/**
 * What a character carries. Plain names, edited in place.
 *
 * A field being typed in is held as a local draft and only written on blur.
 * The DM's roster reloads itself every few seconds, and without the draft a
 * refresh landing mid-word would replace what was being typed with whatever the
 * server still had.
 */
export function Inventory({ characterId, items = [], onUpdated, onError }) {
  const { t } = useTranslation()
  const [drafts, setDrafts] = useState({})
  const [newName, setNewName] = useState('')
  const [busy, setBusy] = useState(false)

  async function run(action) {
    if (busy) return
    setBusy(true)
    try {
      await action()
      onUpdated()
    } catch (err) {
      onError(err)
    } finally {
      setBusy(false)
    }
  }

  function setDraft(itemId, value) {
    setDrafts((current) => ({ ...current, [itemId]: value }))
  }

  /**
   * Takes the value from the field rather than from the draft state. A blur can
   * arrive in the same batch as the change that preceded it, and state read in
   * that handler is then still the previous render's — the edit looked applied
   * on screen and was never sent.
   */
  function commit(item, value) {
    setDrafts((current) => {
      const next = { ...current }
      delete next[item.id]
      return next
    })
    const trimmed = value.trim()
    // An emptied field is a slip, not a delete — removing has its own control.
    if (!trimmed || trimmed === item.name) return
    run(() => renameItem(characterId, item.id, trimmed))
  }

  function handleAdd(event) {
    event.preventDefault()
    const name = newName.trim()
    if (!name) return
    setNewName('')
    run(() => addItem(characterId, name))
  }

  return (
    <div className="inventory">
      <div className="inventory-title">{t('inventory.title')}</div>

      {items.length === 0 ? (
        <p className="inventory-empty">{t('inventory.empty')}</p>
      ) : (
        <ul className="inventory-list">
          {items.map((item) => (
            <li key={item.id}>
              <input
                type="text"
                value={drafts[item.id] ?? item.name}
                aria-label={t('inventory.itemLabel')}
                onChange={(event) => setDraft(item.id, event.target.value)}
                onBlur={(event) => commit(item, event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') event.currentTarget.blur()
                }}
              />
              <button
                type="button"
                className="link-button"
                onClick={() => run(() => removeItem(characterId, item.id))}
              >
                {t('inventory.remove')}
              </button>
            </li>
          ))}
        </ul>
      )}

      <form className="inventory-add" onSubmit={handleAdd}>
        <input
          type="text"
          placeholder={t('inventory.newItem')}
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
        />
        <button type="submit">{t('inventory.add')}</button>
      </form>
    </div>
  )
}
