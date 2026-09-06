package com.example.wellsofflesh.data

import com.example.wellsofflesh.entities.Character
import com.example.wellsofflesh.entities.Item
import com.example.wellsofflesh.entities.Organoid
import org.springframework.stereotype.Repository
import kotlin.math.abs

private const val MAX_ORGANOIDS = 5

@Repository
class CharacterRepository(private val jpaRepository: CharacterJpaRepository) {

    fun createCharacter(name: String, playerId: Long?): Character {
        val character = Character(
            name = name,
            power = 0,
            impulse = 0,
            coordination = 0,
            gnosis = 0,
            calculation = 0,
            reception = 0,
            playerId = playerId,
        )
        character.organoids.add(Organoid(x = 0, y = 0, statValue = 1, isRed = true))
        character.recalculateStats()
        return jpaRepository.save(character)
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

    /**
     * Only this player's characters. Characters predating accounts have a null
     * owner and so belong to nobody's list.
     */
    fun getCharactersForPlayer(playerId: Long): List<Character> {
        return jpaRepository.findAll().filter { it.playerId == playerId }
    }

    fun addOrganoid(characterId: Int, x: Int, y: Int, statValue: Int): Organoid? {
        if (statValue !in 1..6) return null
        val character = jpaRepository.findById(characterId.toLong()).orElse(null) ?: return null
        if (character.organoids.size >= MAX_ORGANOIDS) return null
        if (character.organoids.any { it.x == x && it.y == y }) return null
        val isAdjacent = character.organoids.any { isNeighbor(it.x, it.y, x, y) }
        if (!isAdjacent) return null

        character.organoids.add(Organoid(x = x, y = y, statValue = statValue, isRed = false))
        character.recalculateStats()
        val saved = jpaRepository.save(character)
        return saved.organoids.last()
    }

    fun updateOrganoidStat(characterId: Int, organoidId: Long, statValue: Int): Organoid? {
        if (statValue !in 1..6) return null
        val character = jpaRepository.findById(characterId.toLong()).orElse(null) ?: return null
        val target = character.organoids.find { it.id == organoidId } ?: return null
        target.statValue = statValue
        character.recalculateStats()
        val saved = jpaRepository.save(character)
        return saved.organoids.find { it.id == organoidId }
    }

    fun removeOrganoid(characterId: Int, organoidId: Long): Boolean {
        val character = jpaRepository.findById(characterId.toLong()).orElse(null) ?: return false
        val target = character.organoids.find { it.id == organoidId } ?: return false
        if (target.isRed) return false
        character.organoids.remove(target)
        character.recalculateStats()
        jpaRepository.save(character)
        return true
    }

    fun lockDiagonalChoice(
        characterId: Int,
        firstX: Int,
        firstY: Int,
        secondX: Int,
        secondY: Int,
        targetX: Int,
        targetY: Int,
    ): Character? {
        val character = jpaRepository.findById(characterId.toLong()).orElse(null) ?: return null
        if (!character.lockDiagonalChoice(firstX, firstY, secondX, secondY, targetX, targetY)) return null
        character.recalculateStats()
        return jpaRepository.save(character)
    }

    fun addItem(characterId: Int, name: String): Character? {
        val trimmed = name.trim()
        if (trimmed.isEmpty()) return null
        val character = jpaRepository.findById(characterId.toLong()).orElse(null) ?: return null
        character.items.add(Item(name = trimmed))
        return jpaRepository.save(character)
    }

    fun renameItem(characterId: Int, itemId: Long, name: String): Character? {
        val trimmed = name.trim()
        if (trimmed.isEmpty()) return null
        val character = jpaRepository.findById(characterId.toLong()).orElse(null) ?: return null
        val item = character.items.find { it.id == itemId } ?: return null
        item.name = trimmed
        return jpaRepository.save(character)
    }

    fun removeItem(characterId: Int, itemId: Long): Character? {
        val character = jpaRepository.findById(characterId.toLong()).orElse(null) ?: return null
        val item = character.items.find { it.id == itemId } ?: return null
        character.items.remove(item)
        return jpaRepository.save(character)
    }

    fun clearDiagonalChoices(characterId: Int): Character? {
        val character = jpaRepository.findById(characterId.toLong()).orElse(null) ?: return null
        character.clearDiagonalChoices()
        character.recalculateStats()
        return jpaRepository.save(character)
    }

    private fun isNeighbor(x1: Int, y1: Int, x2: Int, y2: Int): Boolean {
        val dx = abs(x1 - x2)
        val dy = abs(y1 - y2)
        return dx <= 1 && dy <= 1 && !(dx == 0 && dy == 0)
    }
}
