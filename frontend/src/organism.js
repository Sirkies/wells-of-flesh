/**
 * The shape of an organism, shared by the board a player edits and the
 * thumbnail a DM scans. Drawing them from one place is what keeps a die in the
 * roster looking like the same die on the board.
 */

/** Die face to the stat it feeds. These are the keys the backend speaks, not labels. */
export const STAT_BY_NUMBER = {
  1: 'power',
  2: 'coordination',
  3: 'impulse',
  4: 'gnosis',
  5: 'calculation',
  6: 'reception',
}

/** Pip positions per face, in units of one pip-step from the centre. */
export const PIPS = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
}

export function isNeighbor(x1, y1, x2, y2) {
  const dx = Math.abs(x1 - x2)
  const dy = Math.abs(y1 - y2)
  return dx <= 1 && dy <= 1 && !(dx === 0 && dy === 0)
}

/**
 * The window to draw. `ring` of 1 adds a border of empty cells for placement
 * targets; 0 crops tight to the organism, which is what makes a thumbnail
 * small enough to sit in a list.
 */
export function boundsOf(organoids, ring) {
  if (organoids.length === 0) {
    return { minX: -ring, maxX: ring, minY: -ring, maxY: ring }
  }
  const xs = organoids.map((o) => o.x)
  const ys = organoids.map((o) => o.y)
  return {
    minX: Math.min(...xs) - ring,
    maxX: Math.max(...xs) + ring,
    minY: Math.min(...ys) - ring,
    maxY: Math.max(...ys) + ring,
  }
}

/** A vein bows rather than running straight, so the organism looks grown. */
export function veinPath(x1, y1, x2, y2, pitch, bow) {
  const mx = (x1 + x2) / 2 + ((y2 - y1) / pitch) * bow
  const my = (y1 + y2) / 2 - ((x2 - x1) / pitch) * bow
  return `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`
}

/** A slight lean, deterministic so a die does not jitter between renders. */
export function tiltOf(x, y) {
  return ((((x * 7 + y * 13) % 7) + 7) % 7) - 3
}

/**
 * Splits adjacency into the two kinds the rules care about: orthogonal is a
 * strong breath, diagonal a weak one.
 */
export function connectionsOf(organoids, cx, cy, pitch, bow) {
  const strong = []
  const weak = []
  for (let i = 0; i < organoids.length; i++) {
    for (let j = i + 1; j < organoids.length; j++) {
      const a = organoids[i]
      const b = organoids[j]
      const dx = Math.abs(a.x - b.x)
      const dy = Math.abs(a.y - b.y)
      const segment = {
        key: `${a.id}-${b.id}`,
        x1: cx(a.x),
        y1: cy(a.y),
        x2: cx(b.x),
        y2: cy(b.y),
        d: veinPath(cx(a.x), cy(a.y), cx(b.x), cy(b.y), pitch, bow),
      }
      if (dx + dy === 1) strong.push(segment)
      else if (dx === 1 && dy === 1) weak.push(segment)
    }
  }
  return { strong, weak }
}
