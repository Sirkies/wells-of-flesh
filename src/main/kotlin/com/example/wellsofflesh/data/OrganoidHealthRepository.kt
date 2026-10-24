package com.example.wellsofflesh.data

import com.example.wellsofflesh.entities.Character
import org.springframework.stereotype.Repository

/**
 * Breaths are stored on the organoids, but changing them can tear organoids off
 * and so reshape the whole board. That makes the character the unit that is
 * loaded and saved, even though the questions asked of it are health questions.
 */
@Repository
class OrganoidHealthRepository(private val jpaRepository: CharacterJpaRepository) {

    fun find(characterId: Long): Character? {
        return jpaRepository.findById(characterId).orElse(null)
    }

    fun save(character: Character): Character {
        return jpaRepository.save(character)
    }
}
