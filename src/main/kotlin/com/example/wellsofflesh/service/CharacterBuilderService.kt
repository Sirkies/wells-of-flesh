package com.example.wellsofflesh.service

import com.example.wellsofflesh.data.CharacterRepository
import com.example.wellsofflesh.entities.Character
import com.example.wellsofflesh.entities.Organoid
import org.springframework.stereotype.Service

@Service
class CharacterBuilderService(private val characterRepository: CharacterRepository) {

    fun createCharacter(name: String): Character {
        return characterRepository.createCharacter(name)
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
