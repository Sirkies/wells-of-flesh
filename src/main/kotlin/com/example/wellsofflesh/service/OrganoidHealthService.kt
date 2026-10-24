package com.example.wellsofflesh.service

import com.example.wellsofflesh.data.OrganoidHealthRepository
import com.example.wellsofflesh.entities.Character
import com.example.wellsofflesh.entities.Organoid
import org.springframework.stereotype.Service

/**
 * How many breaths an organoid has left, and what happens when it runs out.
 * Kept apart from building a character because this is what damage, armour and
 * rest will grow into, and none of that is about arranging dice.
 *
 * The red organoid has breaths like any other but is invulnerable for now, so
 * both operations refuse it.
 */
@Service
class OrganoidHealthService(private val organoidHealthRepository: OrganoidHealthRepository) {

    /** Null for a value outside 0..max; 0 tears the organoid off. */
    fun set(characterId: Long, organoidId: Long, value: Int): Character? {
        val character = organoidHealthRepository.find(characterId) ?: return null
        val organoid = woundable(character, organoidId) ?: return null
        if (value !in 0..organoid.health) return null
        return apply(character, organoid, value)
    }

    /**
     * Moves the value by [delta], stopping at 0 and at the maximum. Taps from a
     * player and the DM at the same moment both land, which setting an absolute
     * value computed on two different screens would not guarantee.
     */
    fun adjust(characterId: Long, organoidId: Long, delta: Int): Character? {
        val character = organoidHealthRepository.find(characterId) ?: return null
        val organoid = woundable(character, organoidId) ?: return null
        val value = (organoid.currentHealth.toLong() + delta).coerceIn(0L, organoid.health.toLong()).toInt()
        return apply(character, organoid, value)
    }

    private fun woundable(character: Character, organoidId: Long): Organoid? {
        return character.organoids.find { it.id == organoidId }?.takeUnless { it.isRed }
    }

    private fun apply(character: Character, organoid: Organoid, value: Int): Character {
        if (value == 0) {
            character.tearOff(organoid)
        } else {
            organoid.currentHealth = value
        }
        character.recalculateStats()
        return organoidHealthRepository.save(character)
    }
}
