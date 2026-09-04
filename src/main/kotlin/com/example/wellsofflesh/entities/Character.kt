package com.example.wellsofflesh.entities

import jakarta.persistence.CascadeType
import jakarta.persistence.Entity
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.JoinColumn
import jakarta.persistence.OneToMany
import kotlin.math.abs

@Entity
class Character(
    var name: String,
    var power: Int,
    var impulse: Int,
    var coordination: Int,
    var gnosis: Int,
    var calculation: Int,
    var reception: Int,
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,
    var health: Int = 0,
    @OneToMany(cascade = [CascadeType.ALL], orphanRemoval = true)
    @JoinColumn(name = "character_id")
    var organoids: MutableList<Organoid> = mutableListOf()) {

    companion object {
        val STAT_BY_VALUE = mapOf(
            1 to "power",
            2 to "coordination",
            3 to "impulse",
            4 to "gnosis",
            5 to "calculation",
            6 to "reception",
        )
    }

    fun recalculateStats() {
        val counts = mutableMapOf(
            "power" to 0, "coordination" to 0, "impulse" to 0,
            "gnosis" to 0, "calculation" to 0, "reception" to 0,
        )

        for (organoid in organoids) {
            val statName = STAT_BY_VALUE[organoid.statValue] ?: continue
            counts[statName] = counts.getValue(statName) + 1
        }

        for (i in organoids.indices) {
            for (j in i + 1 until organoids.size) {
                val a = organoids[i]
                val b = organoids[j]
                if (a.statValue == b.statValue && isOrthogonal(a, b)) {
                    val statName = STAT_BY_VALUE[a.statValue] ?: continue
                    counts[statName] = counts.getValue(statName) + 1
                }
            }
        }

        power = counts.getValue("power")
        coordination = counts.getValue("coordination")
        impulse = counts.getValue("impulse")
        gnosis = counts.getValue("gnosis")
        calculation = counts.getValue("calculation")
        reception = counts.getValue("reception")

        for (organoid in organoids) {
            var organoidHealth = 0
            for (other in organoids) {
                if (other === organoid) continue
                if (isOrthogonal(organoid, other)) {
                    organoidHealth += 2
                } else if (isDiagonal(organoid, other)) {
                    organoidHealth += 1
                }
            }
            organoid.health = organoidHealth
        }

        health = organoids.sumOf { it.health }
    }

    private fun isOrthogonal(a: Organoid, b: Organoid): Boolean {
        val dx = abs(a.x - b.x)
        val dy = abs(a.y - b.y)
        return (dx == 1 && dy == 0) || (dx == 0 && dy == 1)
    }

    private fun isDiagonal(a: Organoid, b: Organoid): Boolean {
        val dx = abs(a.x - b.x)
        val dy = abs(a.y - b.y)
        return dx == 1 && dy == 1
    }
}
