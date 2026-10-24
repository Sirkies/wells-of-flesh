import { useState } from 'react'
import {
  addOrganoid,
  adjustOrganoidHealth,
  removeOrganoid,
  setOrganoidHealth,
  updateOrganoid,
} from './api'
import { useTranslation } from './i18n/translate'
import {
  boundsOf,
  connectionsOf,
  isNeighbor,
  PIPS,
  STAT_BY_NUMBER,
  tiltOf,
} from './organism'

const MAX_ORGANOIDS = 5

// The gap is wide enough for a vein to actually show between two dice. At the
// 6px of the mockup the connections disappeared behind the dice, which loses
// the whole point of drawing them.
const CELL = 46
const GAP = 12
const PITCH = CELL + GAP
const HALF = CELL / 2

export function OrganoidGrid({
  characterId,
  organoids,
  strengthenedCells = [],
  onUpdated,
  onError,
}) {
  const { t } = useTranslation()
  const [picker, setPicker] = useState(null)

  const bounds = boundsOf(organoids, 1)
  const cols = bounds.maxX - bounds.minX + 1
  const rows = bounds.maxY - bounds.minY + 1
  const width = cols * PITCH - GAP
  const height = rows * PITCH - GAP

  const cx = (gx) => (gx - bounds.minX) * PITCH + HALF
  const cy = (gy) => (gy - bounds.minY) * PITCH + HALF

  function organoidAt(x, y) {
    return organoids.find((o) => o.x === x && o.y === y)
  }

  function bonusAt(x, y) {
    const strengthened = strengthenedCells.find((cell) => cell.x === x && cell.y === y)
    return strengthened ? strengthened.bonus : 0
  }

  function canPlaceAt(x, y) {
    if (organoids.length >= MAX_ORGANOIDS) return false
    if (organoidAt(x, y)) return false
    return organoids.some((o) => isNeighbor(o.x, o.y, x, y))
  }

  // The picker remembers which organoid it is for, not a copy of it, so the
  // breaths it shows follow each refresh. Once that organoid is torn off there
  // is nothing left to edit and the picker goes with it.
  const editing = picker?.mode === 'edit' ? organoidAt(picker.x, picker.y) : null
  const pickerOpen =
    picker !== null && (picker.mode === 'place' || editing?.id === picker.organoidId)

  async function run(action) {
    setPicker(null)
    try {
      await action()
      onUpdated()
    } catch (err) {
      onError(err)
    }
  }

  /** Like run, but leaves the picker open: damage often comes several taps at a time. */
  async function runHealth(action) {
    try {
      await action()
      onUpdated()
    } catch (err) {
      onError(err)
    }
  }

  function commitBreaths(event) {
    const typed = Number.parseInt(event.target.value, 10)
    if (Number.isNaN(typed)) {
      event.target.value = editing.currentHealth
      return
    }
    const value = Math.min(Math.max(typed, 0), editing.health)
    event.target.value = value
    if (value === editing.currentHealth) return
    runHealth(() => setOrganoidHealth(characterId, editing.id, value))
  }

  const empties = []
  for (let gx = bounds.minX; gx <= bounds.maxX; gx++) {
    for (let gy = bounds.minY; gy <= bounds.maxY; gy++) {
      if (organoidAt(gx, gy)) continue
      empties.push({ x: gx, y: gy, placeable: canPlaceAt(gx, gy) })
    }
  }

  const { strong, weak } = connectionsOf(organoids, cx, cy, PITCH, 5)

  function openPlace(x, y) {
    setPicker({ mode: 'place', x, y })
  }

  function openEdit(organoid) {
    setPicker({ mode: 'edit', organoidId: organoid.id, x: organoid.x, y: organoid.y })
  }

  function choose(face) {
    if (picker.mode === 'place') {
      run(() => addOrganoid(characterId, picker.x, picker.y, face))
    } else {
      run(() => updateOrganoid(characterId, picker.organoidId, face))
    }
  }

  return (
    <div className="board">
      <div className="board-scroll">
        <div className="board-stage" style={{ width, height }}>
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
            <defs>
              <radialGradient id="wof-flesh" cx="35%" cy="28%" r="78%">
                <stop offset="0%" stopColor="#f0b44e" />
                <stop offset="60%" stopColor="#cf8a24" />
                <stop offset="100%" stopColor="#9c5f16" />
              </radialGradient>
              <radialGradient id="wof-anchor" cx="35%" cy="28%" r="78%">
                <stop offset="0%" stopColor="#d1483f" />
                <stop offset="60%" stopColor="#9e2029" />
                <stop offset="100%" stopColor="#67121c" />
              </radialGradient>
              <radialGradient id="wof-pore" cx="34%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#4a4038" />
                <stop offset="55%" stopColor="#140d0a" />
                <stop offset="100%" stopColor="#050303" />
              </radialGradient>
            </defs>

            {empties.map((cell) => (
              <circle
                key={`e-${cell.x}-${cell.y}`}
                className={cell.placeable ? 'board-slot placeable' : 'board-slot'}
                cx={cx(cell.x)}
                cy={cy(cell.y)}
                r={15}
                role={cell.placeable ? 'button' : undefined}
                tabIndex={cell.placeable ? 0 : undefined}
                aria-label={cell.placeable ? t('board.place', { x: cell.x, y: cell.y }) : undefined}
                onClick={cell.placeable ? () => openPlace(cell.x, cell.y) : undefined}
                onKeyDown={
                  cell.placeable
                    ? (event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          openPlace(cell.x, cell.y)
                        }
                      }
                    : undefined
                }
              />
            ))}

            {strong.map((s) => (
              <g key={`s-${s.key}`}>
                <path className="vein-strong-core" d={s.d} />
                <path className="vein-strong" d={s.d} />
              </g>
            ))}
            {weak.map((w) => (
              <path key={`w-${w.key}`} className="vein-weak" d={w.d} />
            ))}

            {organoids.map((organoid) => {
              const ox = cx(organoid.x)
              const oy = cy(organoid.y)
              const bonus = bonusAt(organoid.x, organoid.y)
              const statName = STAT_BY_NUMBER[organoid.statValue]
              return (
                <g
                  key={organoid.id}
                  className="board-die"
                  transform={`rotate(${tiltOf(organoid.x, organoid.y)} ${ox} ${oy})`}
                  role="button"
                  tabIndex={0}
                  aria-label={t('board.die', {
                    value: organoid.statValue,
                    stat: t(`stat.${statName}`),
                    x: organoid.x,
                    y: organoid.y,
                    current: organoid.currentHealth,
                    max: organoid.health,
                  })}
                  onClick={() => openEdit(organoid)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      openEdit(organoid)
                    }
                  }}
                >
                  <rect
                    x={ox - HALF}
                    y={oy - HALF}
                    width={CELL}
                    height={CELL}
                    rx={19}
                    ry={16}
                    fill={organoid.isRed ? 'url(#wof-anchor)' : 'url(#wof-flesh)'}
                    stroke={organoid.isRed ? '#f0705f' : 'rgba(90,44,10,0.55)'}
                    strokeWidth={organoid.isRed ? 1.2 : 1}
                  />
                  <ellipse
                    cx={ox - HALF * 0.28}
                    cy={oy - HALF * 0.52}
                    rx={13}
                    ry={7}
                    fill="rgba(255,236,196,0.22)"
                  />
                  {PIPS[organoid.statValue].map(([px, py], index) => (
                    <g key={index}>
                      <ellipse
                        cx={ox + px * 12}
                        cy={oy + py * 12}
                        rx={5.2}
                        ry={4.4}
                        fill="url(#wof-pore)"
                      />
                      <ellipse
                        cx={ox + px * 12 - 1.6}
                        cy={oy + py * 12 - 1.4}
                        rx={1.5}
                        ry={1.1}
                        fill="rgba(255,240,214,0.5)"
                      />
                    </g>
                  ))}
                  {/* The red organoid is invulnerable for now, so it carries no count. */}
                  {!organoid.isRed && (
                    <g
                      className={
                        organoid.currentHealth < organoid.health
                          ? 'breaths-badge wounded'
                          : 'breaths-badge'
                      }
                    >
                      <title>{t('breaths.title')}</title>
                      <rect x={ox - 14} y={oy + HALF - 5} width={28} height={13} rx={6.5} />
                      <text x={ox} y={oy + HALF + 1.5}>
                        {organoid.currentHealth}/{organoid.health}
                      </text>
                    </g>
                  )}
                  {bonus > 0 && (
                    <g>
                      <title>{t('grid.strengthened')}</title>
                      <circle cx={ox + 17} cy={oy - 17} r={9.5} className="boost-badge" />
                      <text x={ox + 17} y={oy - 17} className="boost-text">
                        &times;{bonus + 1}
                      </text>
                    </g>
                  )}
                </g>
              )
            })}

            {/* The picker sits in a fixed place, so the cell it acts on is marked here. */}
            {pickerOpen && (
              <rect
                className="board-target"
                x={cx(picker.x) - HALF - 4}
                y={cy(picker.y) - HALF - 4}
                width={CELL + 8}
                height={CELL + 8}
                rx={23}
                ry={20}
              />
            )}
          </svg>
        </div>
      </div>

      {pickerOpen && (
        <>
          <div className="picker-scrim" onClick={() => setPicker(null)} />
          <div className="face-picker">
            {editing && !editing.isRed && (
              <div className="breaths-editor">
                <div className="face-picker-title">{t('breaths.title')}</div>
                <div className="breaths-row">
                  <button
                    type="button"
                    className="breaths-step"
                    aria-label={t('breaths.damage')}
                    title={t('breaths.damage')}
                    onClick={() =>
                      runHealth(() => adjustOrganoidHealth(characterId, editing.id, -1))
                    }
                  >
                    &minus;
                  </button>
                  {/* Keyed on the value so a refresh replaces whatever was half-typed. */}
                  <input
                    key={`${editing.id}:${editing.currentHealth}`}
                    className="breaths-input"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={editing.health}
                    defaultValue={editing.currentHealth}
                    aria-label={t('breaths.value', { max: editing.health })}
                    onBlur={commitBreaths}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') event.currentTarget.blur()
                    }}
                  />
                  <span className="breaths-max">/ {editing.health}</span>
                  <button
                    type="button"
                    className="breaths-step"
                    aria-label={t('breaths.heal')}
                    title={t('breaths.heal')}
                    disabled={editing.currentHealth >= editing.health}
                    onClick={() =>
                      runHealth(() => adjustOrganoidHealth(characterId, editing.id, 1))
                    }
                  >
                    +
                  </button>
                </div>
                <div className="breaths-hint">{t('breaths.hint')}</div>
              </div>
            )}
            <div className="face-picker-title">{t('board.pickFace')}</div>
            <div className="face-picker-grid">
              {Object.entries(STAT_BY_NUMBER).map(([number, statName]) => (
                <button
                  key={number}
                  type="button"
                  className="face-option"
                  title={`${number}: ${t(`stat.${statName}`)}`}
                  onClick={() => choose(Number(number))}
                >
                  <svg viewBox="0 0 30 30" width="30" height="30" aria-hidden="true">
                    {PIPS[number].map(([px, py], index) => (
                      <ellipse
                        key={index}
                        cx={15 + px * 7}
                        cy={15 + py * 7}
                        rx={3.1}
                        ry={2.6}
                        fill="#140d0a"
                      />
                    ))}
                  </svg>
                </button>
              ))}
            </div>
            {editing && !editing.isRed && (
              <button
                type="button"
                className="face-remove"
                onClick={() => run(() => removeOrganoid(characterId, editing.id))}
              >
                {t('grid.removeOption')}
              </button>
            )}
          </div>
        </>
      )}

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
