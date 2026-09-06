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
 * It names the three organoids involved, not the cells they occupy. Keying by
 * cell meant that tearing off the chosen organoid and placing a new one on the
 * same square silently handed the old answer to a die the player had never
 * chosen. A replacement is a different organoid, so the question is asked again.
 */
@Entity
@Table(name = "diagonal_choices")
class DiagonalChoice(
    @Column(name = "first_organoid_id")
    var firstOrganoidId: Long,
    @Column(name = "second_organoid_id")
    var secondOrganoidId: Long,
    @Column(name = "target_organoid_id")
    var targetOrganoidId: Long,
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,
)
