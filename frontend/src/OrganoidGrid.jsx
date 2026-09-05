import { useState } from 'react'
import { addOrganoid, removeOrganoid, updateOrganoid } from './api'
import { useTranslation } from './i18n/translate'

const MAX_ORGANOIDS = 5

// The gap is wide enough for a vein to actually show between two dice. At the
// 6px of the mockup the connections disappeared behind the dice, which loses
// the whole point of drawing them.
const CELL = 46
const GAP = 12
const PITCH = CELL + GAP
const HALF = CELL / 2

/** Die face to the stat it feeds. These are the keys the backend speaks, not labels. */
const STAT_BY_NUMBER = {
  1: 'power',
  2: 'coordination',
  3: 'impulse',
  4: 'gnosis',
  5: 'calculation',
  6: 'reception',
}

/** Pip positions per face, in units of one pip-step from the centre. */
const PIPS = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
}

function isNeighbor(x1, y1, x2, y2) {
  const dx = Math.abs(x1 - x2)
  const dy = Math.abs(y1 - y2)
  return dx <= 1 && dy <= 1 && !(dx === 0 && dy === 0)
}

/**
 * The window the board draws: everything placed, plus one ring of cells around
 * it. The ring is always drawn even when no more organoids may be placed, so
 * the board does not resize under the player's finger when they reach the cap.
 */
function boundsOf(organoids) {
  if (organoids.length === 0) {
    return { minX: -1, maxX: 1, minY: -1, maxY: 1 }
  }
  const xs = organoids.map((o) => o.x)
  const ys = organoids.map((o) => o.y)
  return {
    minX: Math.min(...xs) - 1,
    maxX: Math.max(...xs) + 1,
    minY: Math.min(...ys) - 1,
    maxY: Math.max(...ys) + 1,
  }
}

/** A vein bows rather than running straight, so the organism looks grown. */
function veinPath(x1, y1, x2, y2) {
  const bow = 5
  const mx = (x1 + x2) / 2 + ((y2 - y1) / PITCH) * bow
  const my = (y1 + y2) / 2 - ((x2 - x1) / PITCH) * bow
  return `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`
}

/** A slight lean, deterministic so a die does not jitter between renders. */
function tiltOf(x, y) {
  return ((((x * 7 + y * 13) % 7) + 7) % 7) - 3
}

export function OrganoidGrid({
  characterId,
  organoids,
  strengthenedCells = [],
  onUpdated,
  onError,
}) {
  const { t } = useTranslation()
  const [picker, setPicker] = useState(null)

  const bounds = boundsOf(organoids)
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

  async function run(action) {
    setPicker(null)
    try {
      await action()
      onUpdated()
    } catch (err) {
      onError(err)
    }
  }

  const empties = []
  for (let gx = bounds.minX; gx <= bounds.maxX; gx++) {
    for (let gy = bounds.minY; gy <= bounds.maxY; gy++) {
      if (organoidAt(gx, gy)) continue
      empties.push({ x: gx, y: gy, placeable: canPlaceAt(gx, gy) })
    }
  }

  const strong = []
  const weak = []
  for (let i = 0; i < organoids.length; i++) {
    for (let j = i + 1; j < organoids.length; j++) {
      const a = organoids[i]
      const b = organoids[j]
      const dx = Math.abs(a.x - b.x)
      const dy = Math.abs(a.y - b.y)
      const d = veinPath(cx(a.x), cy(a.y), cx(b.x), cy(b.y))
      if (dx + dy === 1) strong.push({ key: `${a.id}-${b.id}`, d })
      else if (dx === 1 && dy === 1) weak.push({ key: `${a.id}-${b.id}`, d })
    }
  }

  function openPlace(x, y) {
    setPicker({ mode: 'place', x, y })
  }

  function openEdit(organoid) {
    setPicker({ mode: 'edit', organoid, x: organoid.x, y: organoid.y })
  }

  function choose(face) {
    if (picker.mode === 'place') {
      run(() => addOrganoid(characterId, picker.x, picker.y, face))
    } else {
      run(() => updateOrganoid(characterId, picker.organoid.id, face))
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
            {picker && (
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

      {picker && (
        <>
          <div className="picker-scrim" onClick={() => setPicker(null)} />
          <div className="face-picker">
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
            {picker.mode === 'edit' && !picker.organoid.isRed && (
              <button
                type="button"
                className="face-remove"
                onClick={() => run(() => removeOrganoid(characterId, picker.organoid.id))}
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
