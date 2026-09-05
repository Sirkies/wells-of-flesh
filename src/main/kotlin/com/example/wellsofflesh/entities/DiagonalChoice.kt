package com.example.wellsofflesh.entities

import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.Table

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
@Table(name = "diagonal_choices")
class DiagonalChoice(
    // Named explicitly: the default naming strategy only breaks before an
    // uppercase letter that starts a word, so firstX would land as "firstx".
    @Column(name = "first_x")
    var firstX: Int,
    @Column(name = "first_y")
    var firstY: Int,
    @Column(name = "second_x")
    var secondX: Int,
    @Column(name = "second_y")
    var secondY: Int,
    @Column(name = "target_x")
    var targetX: Int,
    @Column(name = "target_y")
    var targetY: Int,
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,
)
