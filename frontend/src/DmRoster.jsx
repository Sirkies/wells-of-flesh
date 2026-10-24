import { adjustOrganoidHealth } from './api'
import { useTranslation } from './i18n/translate'
import { OrganismThumb } from './OrganismThumb'
import { Inventory } from './Inventory'
import { OrganoidGrid } from './OrganoidGrid'

/** Fixed order and short labels, so a DM can compare straight down a column. */
const STAT_COLUMNS = [
  { field: 'power', label: 'dm.abbr.power' },
  { field: 'coordination', label: 'dm.abbr.coordination' },
  { field: 'impulse', label: 'dm.abbr.impulse' },
  { field: 'gnosis', label: 'dm.abbr.gnosis' },
  { field: 'calculation', label: 'dm.abbr.calculation' },
  { field: 'reception', label: 'dm.abbr.reception' },
]

/**
 * Characters gathered under the player who owns them. Characters made before
 * accounts existed have no owner and land in a group of their own rather than
 * being hidden, since a DM is the only one who can still see them.
 *
 * An owner this page has not heard of yet is a different thing from no owner,
 * and is not labelled as one: the player list can briefly trail the characters
 * when somebody signs up mid-session. It resolves itself on the next refresh.
 */
function groupByPlayer(characters, players) {
  const byId = new Map(players.map((player) => [player.id, player]))
  const groups = new Map()
  characters.forEach((character) => {
    const owned = character.playerId !== null && character.playerId !== undefined
    const key = owned ? character.playerId : 'unowned'
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        owned,
        player: byId.get(character.playerId) ?? null,
        characters: [],
      })
    }
    groups.get(key).characters.push(character)
  })
  return [...groups.values()].sort((a, b) => {
    if (!a.owned) return 1
    if (!b.owned) return -1
    const nameA = a.player?.name ?? String(a.key)
    const nameB = b.player?.name ?? String(b.key)
    return nameA.localeCompare(nameB)
  })
}

/**
 * The organoids a DM can hit straight from the roster, in reading order so the
 * chips line up with the thumbnail beside them. The red organoid is
 * invulnerable for now and is left out.
 */
function woundableOf(character) {
  return (character.organoids ?? [])
    .filter((organoid) => !organoid.isRed)
    .sort((a, b) => a.y - b.y || a.x - b.x)
}

export function DmRoster({
  characters,
  players,
  expandedId,
  onToggle,
  onUpdated,
  onError,
  onResetChoices,
  onResumeChoices,
}) {
  const { t } = useTranslation()
  const groups = groupByPlayer(characters, players)

  async function wound(characterId, organoidId) {
    try {
      await adjustOrganoidHealth(characterId, organoidId, -1)
      onUpdated()
    } catch (err) {
      onError(err)
    }
  }

  if (characters.length === 0) {
    return <p>{t('dm.empty')}</p>
  }

  return (
    <div className="roster">
      <p className="roster-live">{t('dm.live')}</p>
      {groups.map((group) => (
        <div key={group.key} className="roster-group">
          <div className="roster-group-header">
            <span className="roster-player">
              {group.player?.name ??
                (group.owned ? t('dm.unknownPlayer', { id: group.key }) : t('dm.unowned'))}
            </span>
            <span className="roster-rule" />
            <span className="roster-count">{group.characters.length}</span>
          </div>

          {group.characters.map((character) => {
            const open = character.id === expandedId
            const pending = (character.pendingDiagonalChoices ?? []).length
            const locked = (character.diagonalChoices ?? []).length
            const woundable = woundableOf(character)
            return (
              <div key={character.id} className={open ? 'roster-card open' : 'roster-card'}>
                <div className="roster-main">
                  <button
                    type="button"
                    className="roster-summary"
                    aria-expanded={open}
                    onClick={() => onToggle(open ? null : character.id)}
                  >
                    <OrganismThumb organoids={character.organoids} label={character.name} />
                    <span className="roster-body">
                      <span className="roster-name-row">
                        <span className="roster-name">{character.name}</span>
                        {pending > 0 && <span className="roster-flag">{t('dm.awaiting')}</span>}
                        <svg
                          className={open ? 'roster-chevron open' : 'roster-chevron'}
                          viewBox="0 0 20 20"
                          width="16"
                          height="16"
                          aria-hidden="true"
                        >
                          <polyline
                            points="6 8 10 12 14 8"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                      <span className="roster-stats">
                        {STAT_COLUMNS.map((column) => (
                          <span key={column.field} className="roster-stat">
                            <span className="roster-stat-label">{t(column.label)}</span>
                            <span className="roster-stat-value">{character[column.field]}</span>
                          </span>
                        ))}
                        <span className="roster-stat">
                          <span className="roster-stat-label">{t('dm.abbr.health')}</span>
                          <span className="roster-stat-value">
                            {character.currentHealth}/{character.health}
                          </span>
                        </span>
                      </span>
                    </span>
                  </button>

                  {woundable.length > 0 && (
                    <div className="roster-wounds">
                      {woundable.map((organoid) => {
                        const label = t('dm.wound', {
                          value: organoid.statValue,
                          x: organoid.x,
                          y: organoid.y,
                          current: organoid.currentHealth,
                          max: organoid.health,
                        })
                        let className = 'wound-chip'
                        if (organoid.currentHealth === 1) className += ' critical'
                        else if (organoid.currentHealth < organoid.health) className += ' wounded'
                        return (
                          <button
                            key={organoid.id}
                            type="button"
                            className={className}
                            aria-label={label}
                            title={label}
                            onClick={() => wound(character.id, organoid.id)}
                          >
                            <span className="wound-face">{organoid.statValue}</span>
                            <span className="wound-count">
                              {organoid.currentHealth}/{organoid.health}
                            </span>
                            <span className="wound-minus">&minus;1</span>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>

                {open && (
                  <div className="roster-detail">
                    {pending > 0 && (
                      <div className="pending-choices">
                        <span>{t('diagonal.pending', { count: pending })}</span>
                        <button
                          type="button"
                          className="link-button"
                          onClick={() => onResumeChoices(character.id)}
                        >
                          {t('diagonal.resume')}
                        </button>
                      </div>
                    )}
                    {locked > 0 && (
                      <div className="pending-choices locked">
                        <span>{t('diagonal.locked', { count: locked })}</span>
                        <button
                          type="button"
                          className="link-button"
                          onClick={() => onResetChoices(character.id)}
                        >
                          {t('diagonal.reset')}
                        </button>
                      </div>
                    )}
                    <OrganoidGrid
                      characterId={character.id}
                      organoids={character.organoids}
                      strengthenedCells={character.strengthenedCells}
                      onUpdated={onUpdated}
                      onError={onError}
                    />

                    <Inventory
                      characterId={character.id}
                      items={character.items}
                      onUpdated={onUpdated}
                      onError={onError}
                    />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
