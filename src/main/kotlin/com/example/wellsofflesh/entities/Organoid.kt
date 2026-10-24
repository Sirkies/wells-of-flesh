package com.example.wellsofflesh.entities

import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.Table

@Entity
@Table(name = "organoids")
class Organoid(
    var x: Int,
    var y: Int,
    var statValue: Int,
    var isRed: Boolean = false,
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,
    /** Breaths at most, from the neighbours. Recomputed with the stats, never set by hand. */
    var health: Int = 0,
    /** Breaths left. Reaching 0 tears the organoid off; see [Character.tearOff]. */
    @Column(name = "current_health")
    var currentHealth: Int = 0,
)
