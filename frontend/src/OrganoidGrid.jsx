import { useState } from 'react'
import { addOrganoid, removeOrganoid } from './api'

const GRID_SIZE = 6

const STAT_BY_NUMBER = {
  1: 'power',
  2: 'coordination',
  3: 'impulse',
  4: 'gnosis',
  5: 'calculation',
  6: 'reception',
}

function isActiveCell(row, col) {
  const inColumn3 = col === 3 && row >= 2 && row <= 5
  const inRow3 = row === 3 && col >= 2 && col <= 4
  return inColumn3 || inRow3
}

function cellKey(row, col) {
  return `${row}-${col}`
}

function organoidPayloadFor(statNumber) {
  const payload = { damage: 0, armorClass: 0 }
  for (const statName of Object.values(STAT_BY_NUMBER)) {
    payload[statName] = 0
  }
  payload[STAT_BY_NUMBER[statNumber]] = 1
  return payload
}

export function OrganoidGrid({ characterId, onUpdated, onError }) {
  const [slots, setSlots] = useState({})
  const rows = Array.from({ length: GRID_SIZE }, (_, i) => i + 1)
  const cols = Array.from({ length: GRID_SIZE }, (_, i) => i + 1)

  async function handleSelect(key, rawValue) {
    const newValue = rawValue === '' ? null : Number(rawValue)
    const existing = slots[key]

    try {
      if (existing) {
        await removeOrganoid(characterId, { id: existing.organoidId })
        setSlots((prev) => {
          const next = { ...prev }
          delete next[key]
          return next
        })
      }

      if (newValue) {
        const created = await addOrganoid(characterId, organoidPayloadFor(newValue))
        setSlots((prev) => ({ ...prev, [key]: { organoidId: created.id, value: newValue } }))
      }

      onUpdated()
    } catch (err) {
      onError(err.message)
    }
  }

  return (
    <div className="organoid-grid-wrapper">
      <div className="organoid-grid">
        {rows.map((row) =>
          cols.map((col) => {
            const key = cellKey(row, col)
            if (!isActiveCell(row, col)) {
              return <div key={key} className="grid-cell" />
            }
            return (
              <select
                key={key}
                className="grid-cell active"
                value={slots[key]?.value ?? ''}
                onChange={(event) => handleSelect(key, event.target.value)}
              >
                <option value="">-</option>
                {Object.entries(STAT_BY_NUMBER).map(([number, statName]) => (
                  <option key={number} value={number}>
                    {number}: {statName}
                  </option>
                ))}
              </select>
            )
          }),
        )}
      </div>
      <ul className="grid-legend">
        {Object.entries(STAT_BY_NUMBER).map(([number, statName]) => (
          <li key={number}>
            {number}: {statName}
          </li>
        ))}
      </ul>
    </div>
  )
}
