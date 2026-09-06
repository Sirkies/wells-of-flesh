import { boundsOf, connectionsOf, PIPS } from './organism'

const CELL = 18
const GAP = 4
const PITCH = CELL + GAP
const HALF = CELL / 2

/**
 * The organism at a glance: cropped tight to the occupied cells, no placement
 * ring, nothing interactive. Small enough to sit in a list of characters, which
 * the full board never could be.
 */
export function OrganismThumb({ organoids, label }) {
  const bounds = boundsOf(organoids, 0)
  const width = (bounds.maxX - bounds.minX + 1) * PITCH - GAP
  const height = (bounds.maxY - bounds.minY + 1) * PITCH - GAP

  const cx = (gx) => (gx - bounds.minX) * PITCH + HALF
  const cy = (gy) => (gy - bounds.minY) * PITCH + HALF

  const { strong, weak } = connectionsOf(organoids, cx, cy, PITCH, 2)

  return (
    <svg
      className="organism-thumb"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      role="img"
      aria-label={label}
    >
      <defs>
        <radialGradient id="thumb-flesh" cx="35%" cy="28%" r="78%">
          <stop offset="0%" stopColor="#f0b44e" />
          <stop offset="60%" stopColor="#cf8a24" />
          <stop offset="100%" stopColor="#9c5f16" />
        </radialGradient>
        <radialGradient id="thumb-anchor" cx="35%" cy="28%" r="78%">
          <stop offset="0%" stopColor="#d1483f" />
          <stop offset="60%" stopColor="#9e2029" />
          <stop offset="100%" stopColor="#67121c" />
        </radialGradient>
      </defs>

      {strong.map((s) => (
        <path key={`s-${s.key}`} className="thumb-vein-strong" d={s.d} />
      ))}
      {weak.map((w) => (
        <path key={`w-${w.key}`} className="thumb-vein-weak" d={w.d} />
      ))}

      {organoids.map((organoid) => {
        const ox = cx(organoid.x)
        const oy = cy(organoid.y)
        return (
          <g key={organoid.id}>
            <rect
              x={ox - HALF}
              y={oy - HALF}
              width={CELL}
              height={CELL}
              rx={7}
              ry={6}
              fill={organoid.isRed ? 'url(#thumb-anchor)' : 'url(#thumb-flesh)'}
            />
            {PIPS[organoid.statValue].map(([px, py], index) => (
              <ellipse
                key={index}
                cx={ox + px * 4.6}
                cy={oy + py * 4.6}
                rx={1.9}
                ry={1.6}
                fill="#140d0a"
              />
            ))}
          </g>
        )
      })}
    </svg>
  )
}
