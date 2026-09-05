/**
 * Asks which end of a diagonal synergy gets strengthened.
 *
 * A matched diagonal pair strengthens a die orthogonally adjacent to both of
 * them, and only one of the two sides may be strengthened. When both flanking
 * cells are occupied there are two options, so the player decides here —
 * permanently.
 */
export function DiagonalChoiceDialog({ characterName, pending, onChoose, onDefer }) {
  const { firstX, firstY, secondX, secondY, stat, statValue, options } = pending

  return (
    <div className="modal-backdrop">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="diagonal-choice-title">
        <h3 id="diagonal-choice-title">Diagonal synergy</h3>

        <p className="modal-body">
          <strong>{characterName}</strong> has two{' '}
          <strong>
            {statValue}: {stat}
          </strong>{' '}
          organoids on a diagonal, at ({firstX}, {firstY}) and ({secondX}, {secondY}). They do not
          strengthen themselves — they strengthen an organoid sitting next to both of them, and only
          one of the two sides can be strengthened.
        </p>

        <p className="modal-note">Pick a side. The choice is locked in for good.</p>

        <div className="modal-options">
          {options.map((option) => (
            <button
              key={`${option.x},${option.y}`}
              type="button"
              className="modal-option"
              onClick={() => onChoose(option)}
            >
              <span className="modal-option-title">
                {option.statValue}: {option.stat}
              </span>
              <span className="modal-option-detail">
                at ({option.x}, {option.y}) — counts twice, so +1 {option.stat}
              </span>
            </button>
          ))}
        </div>

        <button type="button" className="modal-defer" onClick={onDefer}>
          Decide later
        </button>
      </div>
    </div>
  )
}
