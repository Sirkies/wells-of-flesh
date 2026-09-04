package com.example.wellsofflesh.controller

import com.example.wellsofflesh.entities.Character
import com.example.wellsofflesh.entities.Organoid
import com.example.wellsofflesh.service.CharacterBuilderService
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@RequestMapping("/api/characters")
class CharacterBuilderController(private val characterBuilderService: CharacterBuilderService) {

    @GetMapping
    fun getAllCharacters(): List<Character> {
        return characterBuilderService.getAllCharacters()
    }

    @GetMapping("/{characterId}")
    fun getCharacter(@PathVariable characterId: Int): ResponseEntity<Character> {
        val character = characterBuilderService.getCharacter(characterId)
            ?: return ResponseEntity.notFound().build()
        return ResponseEntity.ok(character)
    }

    @PostMapping
    fun createCharacter(@RequestBody character: Character): Boolean {
        return characterBuilderService.createCharacter(character)
    }

    @PostMapping("/{characterId}/delete")
    fun deleteCharacter(@PathVariable characterId: Int): Boolean {
        return characterBuilderService.deleteCharacter(characterId)
    }

    @PostMapping("/{characterId}/organoids")
    fun addOrganoid(@PathVariable characterId: Int, @RequestBody organoid: Organoid): ResponseEntity<Organoid> {
        val created = characterBuilderService.addOrganoid(characterId, organoid)
            ?: return ResponseEntity.notFound().build()
        return ResponseEntity.ok(created)
    }

    @PostMapping("/{characterId}/organoids/remove")
    fun removeOrganoid(@PathVariable characterId: Int, @RequestBody organoid: Organoid): Boolean {
        return characterBuilderService.removeOrganoid(characterId, organoid)
    }

    @PostMapping("/{characterId}/organoids/freeze")
    fun freezeOrganoid(@PathVariable characterId: Int, @RequestBody organoid: Organoid): Boolean {
        return characterBuilderService.freezeOrganoid(characterId, organoid)
    }
}
