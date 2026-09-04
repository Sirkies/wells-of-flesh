package com.example.wellsofflesh.data

import com.example.wellsofflesh.entities.Character
import com.example.wellsofflesh.entities.Organoid
import org.springframework.stereotype.Repository

@Repository
class CharacterRepository(private val jpaRepository: CharacterJpaRepository) {

    fun createCharacter(character: Character): Boolean {
        character.recalculateStats()
        jpaRepository.save(character)
        return true
    }

    fun deleteCharacter(characterId: Int): Boolean {
        val id = characterId.toLong()
        if (!jpaRepository.existsById(id)) {
            return false
        }
        jpaRepository.deleteById(id)
        return true
    }

    fun getCharacter(characterId: Int): Character? {
        return jpaRepository.findById(characterId.toLong()).orElse(null)
    }

    fun getAllCharacters(): List<Character> {
        return jpaRepository.findAll()
    }

    fun addOrganoid(characterId: Int, organoid: Organoid): Organoid? {
        val character = jpaRepository.findById(characterId.toLong()).orElse(null) ?: return null
        character.organoids.add(organoid)
        character.recalculateStats()
        val saved = jpaRepository.save(character)
        return saved.organoids.last()
    }

    fun removeOrganoid(characterId: Int, organoid: Organoid): Boolean {
        val character = jpaRepository.findById(characterId.toLong()).orElse(null) ?: return false
        val removed = character.organoids.removeIf { it.id != null && it.id == organoid.id }
        if (removed) {
            character.recalculateStats()
            jpaRepository.save(character)
        }
        return removed
    }

    fun setOrganoidActive(characterId: Int, organoid: Organoid): Boolean {
        val character = jpaRepository.findById(characterId.toLong()).orElse(null) ?: return false
        val target = character.organoids.find { it.id != null && it.id == organoid.id } ?: return false
        target.active = organoid.active
        character.recalculateStats()
        jpaRepository.save(character)
        return true
    }
}