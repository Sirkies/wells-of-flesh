package com.example.wellsofflesh.entities

/** One of the two flanking dice a diagonal synergy could strengthen. */
data class DiagonalChoiceOption(
    val x: Int,
    val y: Int,
    val statValue: Int,
    val stat: String?,
)

/**
 * A diagonal synergy with a die on both sides of it, so the player still has to
 * say which one it strengthens. Until they do, the synergy grants nothing.
 */
data class PendingDiagonalChoice(
    val firstX: Int,
    val firstY: Int,
    val secondX: Int,
    val secondY: Int,
    val statValue: Int,
    val stat: String?,
    val options: List<DiagonalChoiceOption>,
)

/** An organoid that diagonal synergies make count extra times when tallying stats. */
data class StrengthenedCell(
    val x: Int,
    val y: Int,
    val bonus: Int,
)
