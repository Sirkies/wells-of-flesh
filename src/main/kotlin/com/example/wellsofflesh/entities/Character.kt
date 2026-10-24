package com.example.wellsofflesh.entities

import jakarta.persistence.CascadeType
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.JoinColumn
import jakarta.persistence.OneToMany
import jakarta.persistence.OrderBy
import jakarta.persistence.Table
import jakarta.persistence.Transient
import kotlin.math.abs

@Entity
@Table(name = "characters")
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
    @Column(name = "player_id")
    var playerId: Long? = null,
    @OneToMany(cascade = [CascadeType.ALL], orphanRemoval = true)
    @JoinColumn(name = "character_id")
    var organoids: MutableList<Organoid> = mutableListOf(),
    @OneToMany(cascade = [CascadeType.ALL], orphanRemoval = true)
    @JoinColumn(name = "character_id")
    var diagonalChoices: MutableList<DiagonalChoice> = mutableListOf(),
    /*
     * Read-only here. Items own their own foreign key and are written through
     * their own repository; this exists so a character still carries them in
     * one payload. The database cascade deletes them with the character.
     */
    @OneToMany
    @JoinColumn(name = "character_id", insertable = false, updatable = false)
    @OrderBy("id")
    var items: MutableList<Item> = mutableListOf()) {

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

    /** A matched diagonal pair together with the organoids flanking it. */
    private class DiagonalSynergy(
        val first: Organoid,
        val second: Organoid,
        val options: List<Organoid>,
    )

    /**
     * Diagonal synergies still waiting on the player: both cells flanking the
     * diagonal are occupied and no choice has been locked in yet.
     */
    @get:Transient
    val pendingDiagonalChoices: List<PendingDiagonalChoice>
        get() = diagonalSynergies()
            .filter { it.options.size > 1 && resolveTarget(it) == null }
            .map { synergy ->
                PendingDiagonalChoice(
                    firstX = synergy.first.x,
                    firstY = synergy.first.y,
                    secondX = synergy.second.x,
                    secondY = synergy.second.y,
                    statValue = synergy.first.statValue,
                    stat = STAT_BY_VALUE[synergy.first.statValue],
                    options = synergy.options.map {
                        DiagonalChoiceOption(it.x, it.y, it.statValue, STAT_BY_VALUE[it.statValue])
                    },
                )
            }

    /** Organoids currently strengthened by a diagonal synergy, and by how much. */
    @get:Transient
    val strengthenedCells: List<StrengthenedCell>
        get() = diagonalSynergies()
            .mapNotNull { resolveTarget(it) }
            .groupingBy { it.x to it.y }
            .eachCount()
            .map { (cell, bonus) -> StrengthenedCell(cell.first, cell.second, bonus) }

    /**
     * Drops answers that name an organoid the character no longer has. Without
     * this the rows would linger unmatched forever; with it, tearing a die off
     * genuinely forgets what was decided about it.
     */
    private fun forgetStaleChoices() {
        val present = organoids.mapNotNull { it.id }.toSet()
        diagonalChoices.removeAll {
            it.firstOrganoidId !in present ||
                it.secondOrganoidId !in present ||
                it.targetOrganoidId !in present
        }
    }

    fun recalculateStats() {
        forgetStaleChoices()

        val counts = mutableMapOf(
            "power" to 0, "coordination" to 0, "impulse" to 0,
            "gnosis" to 0, "calculation" to 0, "reception" to 0,
        )

        for (organoid in organoids) {
            val statName = STAT_BY_VALUE[organoid.statValue] ?: continue
            counts[statName] = counts.getValue(statName) + 1
        }

        // Orthogonal synergy: touching dice of the same value count as if one
        // extra die of that value sat on the board.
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

        // Diagonal synergy: a matched diagonal pair strengthens not itself but a
        // die orthogonally adjacent to both of them, which then counts twice.
        // Only one of the two flanking dice may be strengthened, so while both
        // are present and the choice has not been made, the synergy grants nothing.
        for (synergy in diagonalSynergies()) {
            val target = resolveTarget(synergy) ?: continue
            val statName = STAT_BY_VALUE[target.statValue] ?: continue
            counts[statName] = counts.getValue(statName) + 1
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
            // Damage taken survives a change of maximum. A gained neighbour adds
            // its breaths on top of what is left; a lost one only lowers the
            // ceiling, so what is left is capped rather than reduced further.
            val previousMax = organoid.health
            organoid.currentHealth = if (organoidHealth >= previousMax) {
                organoid.currentHealth + (organoidHealth - previousMax)
            } else {
                minOf(organoid.currentHealth, organoidHealth)
            }
            organoid.health = organoidHealth
        }

        health = organoids.sumOf { it.health }
    }

    /** Breaths left across every organoid, the counterpart of [health]. */
    @get:Transient
    val currentHealth: Int
        get() = organoids.sumOf { it.currentHealth }

    /**
     * Tears [target] off, and with it everything that was only attached through
     * it: per the design doc, losing an intermediate organoid takes whatever
     * hangs beyond it. What stays is whatever still reaches the red organoid,
     * diagonally or orthogonally. The red organoid itself never comes off.
     *
     * Stats are not recalculated here; the caller does that once it is done.
     */
    fun tearOff(target: Organoid): Boolean {
        if (target.isRed || organoids.none { it === target }) return false
        organoids.removeIf { it === target }

        // Without an anchor there is nothing to measure attachment against, and
        // dropping the whole board would be worse than leaving it as it is.
        val anchor = organoids.find { it.isRed } ?: return true
        val attached = mutableListOf(anchor)
        var frontier = listOf(anchor)
        while (frontier.isNotEmpty()) {
            frontier = organoids.filter { candidate ->
                attached.none { it === candidate } &&
                    frontier.any { isOrthogonal(it, candidate) || isDiagonal(it, candidate) }
            }
            attached.addAll(frontier)
        }
        organoids.removeIf { candidate -> attached.none { it === candidate } }
        return true
    }

    /**
     * Locks in which side of a diagonal synergy gets strengthened. Only a synergy
     * that is actually waiting on a choice can be answered, and re-answering one
     * that is already settled is refused so the choice stays permanent.
     */
    fun lockDiagonalChoice(
        firstX: Int,
        firstY: Int,
        secondX: Int,
        secondY: Int,
        targetX: Int,
        targetY: Int,
    ): Boolean {
        val synergy = diagonalSynergies().find {
            it.first.x == firstX && it.first.y == firstY &&
                it.second.x == secondX && it.second.y == secondY
        } ?: return false
        if (synergy.options.none { it.x == targetX && it.y == targetY }) return false

        val target = synergy.options.first { it.x == targetX && it.y == targetY }
        val firstId = synergy.first.id ?: return false
        val secondId = synergy.second.id ?: return false
        val targetId = target.id ?: return false

        val existing = storedChoiceFor(firstId, secondId)
        if (existing != null && synergy.options.any { it.id == existing.targetOrganoidId }) {
            return existing.targetOrganoidId == targetId
        }

        if (existing != null) {
            existing.targetOrganoidId = targetId
        } else {
            diagonalChoices.add(
                DiagonalChoice(
                    firstOrganoidId = firstId,
                    secondOrganoidId = secondId,
                    targetOrganoidId = targetId,
                ),
            )
        }
        return true
    }

    /**
     * Forgets every locked side. A choice is meant to be permanent, but a
     * mis-tap during a session should not be, and without this the only way out
     * is tearing off one of the two organoids that form the pair. Each synergy
     * with two live sides is simply asked about again.
     */
    fun clearDiagonalChoices() {
        diagonalChoices.clear()
    }

    /**
     * Every matched diagonal pair that has at least one flanking die. The pair
     * is normalised so [DiagonalSynergy.first] is the cell that sorts before
     * [DiagonalSynergy.second], which is what keys a locked choice.
     */
    private fun diagonalSynergies(): List<DiagonalSynergy> {
        val synergies = mutableListOf<DiagonalSynergy>()
        for (i in organoids.indices) {
            for (j in i + 1 until organoids.size) {
                val left = organoids[i]
                val right = organoids[j]
                if (left.statValue != right.statValue || !isDiagonal(left, right)) continue

                val first = if (left.x < right.x) left else right
                val second = if (left.x < right.x) right else left
                // The two cells that touch both dice of the pair orthogonally,
                // one on each side of the diagonal. There are only ever these two.
                val options = listOfNotNull(
                    organoidAt(first.x, second.y),
                    organoidAt(second.x, first.y),
                )
                if (options.isEmpty()) continue

                synergies.add(DiagonalSynergy(first, second, options))
            }
        }
        return synergies
    }

    /**
     * The die this synergy strengthens: the locked choice while it still points
     * at an occupied cell, otherwise the only candidate there is. Null means
     * there are two to pick between and the pick has not been made.
     */
    private fun resolveTarget(synergy: DiagonalSynergy): Organoid? {
        val first = synergy.first.id
        val second = synergy.second.id
        val locked = if (first != null && second != null) storedChoiceFor(first, second) else null
        if (locked != null) {
            val chosen = synergy.options.find { it.id == locked.targetOrganoidId }
            if (chosen != null) return chosen
        }
        return synergy.options.singleOrNull()
    }

    private fun storedChoiceFor(firstOrganoidId: Long, secondOrganoidId: Long): DiagonalChoice? {
        return diagonalChoices.find {
            it.firstOrganoidId == firstOrganoidId && it.secondOrganoidId == secondOrganoidId
        }
    }

    private fun organoidAt(x: Int, y: Int): Organoid? {
        return organoids.find { it.x == x && it.y == y }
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
