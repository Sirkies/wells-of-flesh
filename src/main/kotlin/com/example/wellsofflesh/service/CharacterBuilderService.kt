package com.example.wellsofflesh.service

import com.example.wellsofflesh.data.CharacterRepository
import com.example.wellsofflesh.entities.Account
import com.example.wellsofflesh.entities.AccountRole
import com.example.wellsofflesh.entities.Character
import com.example.wellsofflesh.entities.Organoid
import org.springframework.stereotype.Service

@Service
class CharacterBuilderService(private val characterRepository: CharacterRepository) {

    fun createCharacter(name: String, playerId: Long?): Character {
        return characterRepository.createCharacter(name, playerId)
    }

    /** What a caller is allowed to see: their own characters, or all of them for a DM. */
    fun getVisibleCharacters(caller: Account): List<Character> {
        if (caller.role == AccountRole.DM) {
            return characterRepository.getAllCharacters()
        }
        val id = caller.id ?: return emptyList()
        return characterRepository.getCharactersForPlayer(id)
    }

    /**
     * A DM may edit anyone's character; a player only their own. An unowned
     * character predates accounts, so only a DM can touch it.
     *
     * This filters views rather than defending them. The code a caller presents
     * is the whole of the check, so this keeps players out of each other's
     * characters by accident, not against someone determined.
     */
    fun canEdit(character: Character, caller: Account): Boolean {
        if (caller.role == AccountRole.DM) return true
        val ownerId = character.playerId ?: return false
        return ownerId == caller.id
    }

    fun deleteCharacter(characterId: Int): Boolean {
        return characterRepository.deleteCharacter(characterId)
    }

    fun getCharacter(characterId: Int): Character? {
        return characterRepository.getCharacter(characterId)
    }

    fun getAllCharacters(): List<Character> {
        return characterRepository.getAllCharacters()
    }

    fun addOrganoid(characterId: Int, x: Int, y: Int, statValue: Int): Organoid? {
        return characterRepository.addOrganoid(characterId, x, y, statValue)
    }

    fun updateOrganoidStat(characterId: Int, organoidId: Long, statValue: Int): Organoid? {
        return characterRepository.updateOrganoidStat(characterId, organoidId, statValue)
    }

    fun removeOrganoid(characterId: Int, organoidId: Long): Boolean {
        return characterRepository.removeOrganoid(characterId, organoidId)
    }

    fun addItem(characterId: Int, name: String): Character? {
        return characterRepository.addItem(characterId, name)
    }

    fun renameItem(characterId: Int, itemId: Long, name: String): Character? {
        return characterRepository.renameItem(characterId, itemId, name)
    }

    fun removeItem(characterId: Int, itemId: Long): Character? {
        return characterRepository.removeItem(characterId, itemId)
    }

    fun clearDiagonalChoices(characterId: Int): Character? {
        return characterRepository.clearDiagonalChoices(characterId)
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
        return characterRepository.lockDiagonalChoice(characterId, firstX, firstY, secondX, secondY, targetX, targetY)
    }
}
