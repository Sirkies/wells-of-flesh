package com.example.wellsofflesh.entities

import jakarta.persistence.Entity
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id

/**
 * A locked answer to "which side does this diagonal synergy strengthen?".
 *
 * Per the design doc a matched diagonal pair strengthens a die orthogonally
 * adjacent to both of them, and only one of the two sides may be strengthened.
 * When both flanking cells are occupied the player picks, and the pick is
 * remembered here so it is never asked again.
 *
 * The pair is keyed by board coordinates rather than organoid ids so that
 * pulling an organoid off and putting it back on the same cell reuses the
 * earlier choice instead of re-prompting. `first` is always the coordinate that
 * sorts before `second` (by x, then y).
 */
@Entity
class DiagonalChoice(
    var firstX: Int,
    var firstY: Int,
    var secondX: Int,
    var secondY: Int,
    var targetX: Int,
    var targetY: Int,
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,
)
