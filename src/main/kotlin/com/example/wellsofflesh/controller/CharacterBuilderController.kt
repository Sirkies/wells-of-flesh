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

data class CreateCharacterRequest(val name: String)
data class AddOrganoidRequest(val x: Int, val y: Int, val statValue: Int)
data class UpdateOrganoidRequest(val statValue: Int)
data class LockDiagonalChoiceRequest(
    val firstX: Int,
    val firstY: Int,
    val secondX: Int,
    val secondY: Int,
    val targetX: Int,
    val targetY: Int,
)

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
    fun createCharacter(@RequestBody request: CreateCharacterRequest): Character {
        return characterBuilderService.createCharacter(request.name)
    }

    @PostMapping("/{characterId}/delete")
    fun deleteCharacter(@PathVariable characterId: Int): Boolean {
        return characterBuilderService.deleteCharacter(characterId)
    }

    @PostMapping("/{characterId}/organoids")
    fun addOrganoid(
        @PathVariable characterId: Int,
        @RequestBody request: AddOrganoidRequest,
    ): ResponseEntity<Organoid> {
        val created = characterBuilderService.addOrganoid(characterId, request.x, request.y, request.statValue)
            ?: return ResponseEntity.badRequest().build()
        return ResponseEntity.ok(created)
    }

    @PostMapping("/{characterId}/organoids/{organoidId}/update")
    fun updateOrganoid(
        @PathVariable characterId: Int,
        @PathVariable organoidId: Long,
        @RequestBody request: UpdateOrganoidRequest,
    ): ResponseEntity<Organoid> {
        val updated = characterBuilderService.updateOrganoidStat(characterId, organoidId, request.statValue)
            ?: return ResponseEntity.badRequest().build()
        return ResponseEntity.ok(updated)
    }

    @PostMapping("/{characterId}/organoids/{organoidId}/remove")
    fun removeOrganoid(@PathVariable characterId: Int, @PathVariable organoidId: Long): Boolean {
        return characterBuilderService.removeOrganoid(characterId, organoidId)
    }

    @PostMapping("/{characterId}/diagonal-choices")
    fun lockDiagonalChoice(
        @PathVariable characterId: Int,
        @RequestBody request: LockDiagonalChoiceRequest,
    ): ResponseEntity<Character> {
        val updated = characterBuilderService.lockDiagonalChoice(
            characterId,
            request.firstX,
            request.firstY,
            request.secondX,
            request.secondY,
            request.targetX,
            request.targetY,
        ) ?: return ResponseEntity.badRequest().build()
        return ResponseEntity.ok(updated)
    }
}
