import { useTranslation } from './i18n/translate'

/**
 * Asks which side of a diagonal synergy gets strengthened.
 *
 * A matched diagonal pair strengthens a die orthogonally adjacent to both of
 * them, and only one of the two sides may be strengthened. When both flanking
 * cells are occupied there are two options, so the player decides here —
 * permanently.
 */
export function DiagonalChoiceDialog({ characterName, pending, onChoose, onDefer }) {
  const { t } = useTranslation()
  const { firstX, firstY, secondX, secondY, stat, statValue, options } = pending

  return (
    <div className="modal-backdrop">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="diagonal-choice-title">
        <h3 id="diagonal-choice-title">{t('dialog.title')}</h3>

        <p className="modal-body">
          {t('dialog.body', {
            name: <strong>{characterName}</strong>,
            die: (
              <strong>
                {statValue}: {t(`stat.${stat}`)}
              </strong>
            ),
            firstX,
            firstY,
            secondX,
            secondY,
          })}
        </p>

        <p className="modal-note">{t('dialog.note')}</p>

        <div className="modal-options">
          {options.map((option) => (
            <button
              key={`${option.x},${option.y}`}
              type="button"
              className="modal-option"
              onClick={() => onChoose(option)}
            >
              <span className="modal-option-title">
                {option.statValue}: {t(`stat.${option.stat}`)}
              </span>
              <span className="modal-option-detail">
                {t('dialog.optionDetail', {
                  x: option.x,
                  y: option.y,
                  stat: t(`stat.${option.stat}`),
                })}
              </span>
            </button>
          ))}
        </div>

        <button type="button" className="modal-defer" onClick={onDefer}>
          {t('dialog.defer')}
        </button>
      </div>
    </div>
  )
}
