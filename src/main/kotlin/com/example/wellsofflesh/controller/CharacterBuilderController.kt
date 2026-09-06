package com.example.wellsofflesh.controller

import com.example.wellsofflesh.entities.Account
import com.example.wellsofflesh.entities.Character
import com.example.wellsofflesh.entities.Organoid
import com.example.wellsofflesh.service.AccountService
import com.example.wellsofflesh.service.CharacterBuilderService
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestHeader
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

data class CreateCharacterRequest(val name: String)
data class AddOrganoidRequest(val x: Int, val y: Int, val statValue: Int)
data class UpdateOrganoidRequest(val statValue: Int)
data class ItemRequest(val name: String)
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
class CharacterBuilderController(
    private val characterBuilderService: CharacterBuilderService,
    private val accountService: AccountService,
) {

    @GetMapping
    fun getAllCharacters(
        @RequestHeader(PLAYER_CODE_HEADER, required = false) code: String?,
    ): ResponseEntity<List<Character>> {
        val caller = caller(code) ?: return ResponseEntity.status(401).build()
        return ResponseEntity.ok(characterBuilderService.getVisibleCharacters(caller))
    }

    @GetMapping("/{characterId}")
    fun getCharacter(
        @PathVariable characterId: Int,
        @RequestHeader(PLAYER_CODE_HEADER, required = false) code: String?,
    ): ResponseEntity<Character> {
        val caller = caller(code) ?: return ResponseEntity.status(401).build()
        val character = characterBuilderService.getCharacter(characterId)
            ?: return ResponseEntity.notFound().build()
        if (!characterBuilderService.canEdit(character, caller)) return ResponseEntity.status(403).build()
        return ResponseEntity.ok(character)
    }

    @PostMapping
    fun createCharacter(
        @RequestBody request: CreateCharacterRequest,
        @RequestHeader(PLAYER_CODE_HEADER, required = false) code: String?,
    ): ResponseEntity<Character> {
        val caller = caller(code) ?: return ResponseEntity.status(401).build()
        return ResponseEntity.ok(characterBuilderService.createCharacter(request.name, caller.id))
    }

    @PostMapping("/{characterId}/delete")
    fun deleteCharacter(
        @PathVariable characterId: Int,
        @RequestHeader(PLAYER_CODE_HEADER, required = false) code: String?,
    ): ResponseEntity<Boolean> {
        val caller = caller(code) ?: return ResponseEntity.status(401).build()
        if (!mayEdit(characterId, caller)) return ResponseEntity.status(403).build()
        return ResponseEntity.ok(characterBuilderService.deleteCharacter(characterId))
    }

    @PostMapping("/{characterId}/organoids")
    fun addOrganoid(
        @PathVariable characterId: Int,
        @RequestBody request: AddOrganoidRequest,
        @RequestHeader(PLAYER_CODE_HEADER, required = false) code: String?,
    ): ResponseEntity<Organoid> {
        val caller = caller(code) ?: return ResponseEntity.status(401).build()
        if (!mayEdit(characterId, caller)) return ResponseEntity.status(403).build()
        val created = characterBuilderService.addOrganoid(characterId, request.x, request.y, request.statValue)
            ?: return ResponseEntity.badRequest().build()
        return ResponseEntity.ok(created)
    }

    @PostMapping("/{characterId}/organoids/{organoidId}/update")
    fun updateOrganoid(
        @PathVariable characterId: Int,
        @PathVariable organoidId: Long,
        @RequestBody request: UpdateOrganoidRequest,
        @RequestHeader(PLAYER_CODE_HEADER, required = false) code: String?,
    ): ResponseEntity<Organoid> {
        val caller = caller(code) ?: return ResponseEntity.status(401).build()
        if (!mayEdit(characterId, caller)) return ResponseEntity.status(403).build()
        val updated = characterBuilderService.updateOrganoidStat(characterId, organoidId, request.statValue)
            ?: return ResponseEntity.badRequest().build()
        return ResponseEntity.ok(updated)
    }

    @PostMapping("/{characterId}/organoids/{organoidId}/remove")
    fun removeOrganoid(
        @PathVariable characterId: Int,
        @PathVariable organoidId: Long,
        @RequestHeader(PLAYER_CODE_HEADER, required = false) code: String?,
    ): ResponseEntity<Boolean> {
        val caller = caller(code) ?: return ResponseEntity.status(401).build()
        if (!mayEdit(characterId, caller)) return ResponseEntity.status(403).build()
        return ResponseEntity.ok(characterBuilderService.removeOrganoid(characterId, organoidId))
    }

    @PostMapping("/{characterId}/diagonal-choices")
    fun lockDiagonalChoice(
        @PathVariable characterId: Int,
        @RequestBody request: LockDiagonalChoiceRequest,
        @RequestHeader(PLAYER_CODE_HEADER, required = false) code: String?,
    ): ResponseEntity<Character> {
        val caller = caller(code) ?: return ResponseEntity.status(401).build()
        if (!mayEdit(characterId, caller)) return ResponseEntity.status(403).build()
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

    @PostMapping("/{characterId}/items")
    fun addItem(
        @PathVariable characterId: Int,
        @RequestBody request: ItemRequest,
        @RequestHeader(PLAYER_CODE_HEADER, required = false) code: String?,
    ): ResponseEntity<Character> {
        val caller = caller(code) ?: return ResponseEntity.status(401).build()
        if (!mayEdit(characterId, caller)) return ResponseEntity.status(403).build()
        val updated = characterBuilderService.addItem(characterId, request.name)
            ?: return ResponseEntity.badRequest().build()
        return ResponseEntity.ok(updated)
    }

    @PostMapping("/{characterId}/items/{itemId}/update")
    fun renameItem(
        @PathVariable characterId: Int,
        @PathVariable itemId: Long,
        @RequestBody request: ItemRequest,
        @RequestHeader(PLAYER_CODE_HEADER, required = false) code: String?,
    ): ResponseEntity<Character> {
        val caller = caller(code) ?: return ResponseEntity.status(401).build()
        if (!mayEdit(characterId, caller)) return ResponseEntity.status(403).build()
        val updated = characterBuilderService.renameItem(characterId, itemId, request.name)
            ?: return ResponseEntity.badRequest().build()
        return ResponseEntity.ok(updated)
    }

    @PostMapping("/{characterId}/items/{itemId}/remove")
    fun removeItem(
        @PathVariable characterId: Int,
        @PathVariable itemId: Long,
        @RequestHeader(PLAYER_CODE_HEADER, required = false) code: String?,
    ): ResponseEntity<Character> {
        val caller = caller(code) ?: return ResponseEntity.status(401).build()
        if (!mayEdit(characterId, caller)) return ResponseEntity.status(403).build()
        val updated = characterBuilderService.removeItem(characterId, itemId)
            ?: return ResponseEntity.badRequest().build()
        return ResponseEntity.ok(updated)
    }

    @PostMapping("/{characterId}/diagonal-choices/reset")
    fun resetDiagonalChoices(
        @PathVariable characterId: Int,
        @RequestHeader(PLAYER_CODE_HEADER, required = false) code: String?,
    ): ResponseEntity<Character> {
        val caller = caller(code) ?: return ResponseEntity.status(401).build()
        if (!mayEdit(characterId, caller)) return ResponseEntity.status(403).build()
        val updated = characterBuilderService.clearDiagonalChoices(characterId)
            ?: return ResponseEntity.notFound().build()
        return ResponseEntity.ok(updated)
    }

    private fun caller(code: String?): Account? = accountService.findByCode(code)

    /** False for a character that does not exist as well as one the caller may not touch. */
    private fun mayEdit(characterId: Int, caller: Account): Boolean {
        val character = characterBuilderService.getCharacter(characterId) ?: return false
        return characterBuilderService.canEdit(character, caller)
    }
}
