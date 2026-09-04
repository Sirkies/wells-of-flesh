package com.example.wellsofflesh.service

import com.example.wellsofflesh.data.CharacterRepository
import com.example.wellsofflesh.entities.Character
import com.example.wellsofflesh.entities.Organoid
import org.springframework.stereotype.Service

@Service
class CharacterBuilderService(private val characterRepository: CharacterRepository) {


    fun createCharacter(character: Character): Boolean {
        return characterRepository.createCharacter(character)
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

    fun addOrganoid(characterId: Int, organoid: Organoid): Organoid? {
        return characterRepository.addOrganoid(characterId, organoid)
    }

    fun removeOrganoid(characterId: Int, organoid: Organoid): Boolean {
        return characterRepository.removeOrganoid(characterId, organoid)
    }

    fun freezeOrganoid(characterId: Int, organoid: Organoid): Boolean {
        return characterRepository.setOrganoidActive(characterId, organoid)
    }


}
