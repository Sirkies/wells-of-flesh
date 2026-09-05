import { useEffect, useRef } from 'react'
import { addOrganoid, removeOrganoid, updateOrganoid } from './api'
import { useTranslation } from './i18n/translate'

const VIEW_SIZE = 9
const OFFSET = 4
const MAX_ORGANOIDS = 5

/** Die face to the stat it feeds. These are the keys the backend speaks, not labels. */
const STAT_BY_NUMBER = {
  1: 'power',
  2: 'coordination',
  3: 'impulse',
  4: 'gnosis',
  5: 'calculation',
  6: 'reception',
}

function isNeighbor(x1, y1, x2, y2) {
  const dx = Math.abs(x1 - x2)
  const dy = Math.abs(y1 - y2)
  return dx <= 1 && dy <= 1 && !(dx === 0 && dy === 0)
}

export function OrganoidGrid({
  characterId,
  organoids,
  strengthenedCells = [],
  onUpdated,
  onError,
}) {
  const { t } = useTranslation()
  const gridRef = useRef(null)
  const cells = Array.from({ length: VIEW_SIZE }, (_, row) => row)

  // On a narrow screen the board is wider than its box, and it would otherwise
  // open on an empty edge with the organoids off to one side. Centre it once, so
  // the middle of the board is what you see first without overriding the scroll
  // position afterwards.
  useEffect(() => {
    const grid = gridRef.current
    if (grid) {
      grid.scrollLeft = (grid.scrollWidth - grid.clientWidth) / 2
    }
  }, [])

  function organoidAt(x, y) {
    return organoids.find((o) => o.x === x && o.y === y)
  }

  /** How many extra times diagonal synergies make this cell count. */
  function bonusAt(x, y) {
    const strengthened = strengthenedCells.find((cell) => cell.x === x && cell.y === y)
    return strengthened ? strengthened.bonus : 0
  }

  function isValidPlacement(x, y) {
    if (organoids.length >= MAX_ORGANOIDS) return false
    if (organoidAt(x, y)) return false
    return organoids.some((o) => isNeighbor(o.x, o.y, x, y))
  }

  async function handleOccupiedChange(organoid, rawValue) {
    try {
      if (rawValue === 'remove') {
        await removeOrganoid(characterId, organoid.id)
      } else {
        await updateOrganoid(characterId, organoid.id, Number(rawValue))
      }
      onUpdated()
    } catch (err) {
      onError(err)
    }
  }

  async function handleEmptyChange(x, y, rawValue) {
    if (rawValue === '') return
    try {
      await addOrganoid(characterId, x, y, Number(rawValue))
      onUpdated()
    } catch (err) {
      onError(err)
    }
  }

  return (
    <div className="organoid-grid-wrapper">
      <div className="organoid-grid" ref={gridRef}>
        {cells.map((row) =>
          cells.map((col) => {
            const x = col - OFFSET
            const y = row - OFFSET
            const key = `${x}-${y}`
            const organoid = organoidAt(x, y)

            if (organoid) {
              const bonus = bonusAt(x, y)
              return (
                <div key={key} className="grid-cell-wrapper">
                  <select
                    className={`grid-cell active${organoid.isRed ? ' red' : ''}${
                      bonus > 0 ? ' strengthened' : ''
                    }`}
                    value={organoid.statValue}
                    onChange={(event) => handleOccupiedChange(organoid, event.target.value)}
                  >
                    {Object.entries(STAT_BY_NUMBER).map(([number, statName]) => (
                      <option key={number} value={number}>
                        {number}: {t(`stat.${statName}`)}
                      </option>
                    ))}
                    {!organoid.isRed && <option value="remove">{t('grid.removeOption')}</option>}
                  </select>
                  <span className="cell-health">
                    {t('grid.breaths', { count: organoid.health })}
                    {bonus > 0 && (
                      <span className="cell-bonus" title={t('grid.strengthened')}>
                        {' '}
                        &times;{bonus + 1}
                      </span>
                    )}
                  </span>
                </div>
              )
            }

            if (isValidPlacement(x, y)) {
              return (
                <div key={key} className="grid-cell-wrapper">
                  <select
                    className="grid-cell active"
                    value=""
                    onChange={(event) => handleEmptyChange(x, y, event.target.value)}
                  >
                    <option value="">{t('grid.emptyOption')}</option>
                    {Object.entries(STAT_BY_NUMBER).map(([number, statName]) => (
                      <option key={number} value={number}>
                        {number}: {t(`stat.${statName}`)}
                      </option>
                    ))}
                  </select>
                </div>
              )
            }

            return (
              <div key={key} className="grid-cell-wrapper">
                <div className="grid-cell" />
              </div>
            )
          }),
        )}
      </div>
      <ul className="grid-legend">
        {Object.entries(STAT_BY_NUMBER).map(([number, statName]) => (
          <li key={number}>
            {number}: {t(`stat.${statName}`)}
          </li>
        ))}
        <li>{t('grid.placed', { count: organoids.length, max: MAX_ORGANOIDS })}</li>
      </ul>
    </div>
  )
}
