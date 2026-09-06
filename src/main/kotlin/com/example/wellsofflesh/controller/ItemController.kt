package com.example.wellsofflesh.controller

import com.example.wellsofflesh.entities.Item
import com.example.wellsofflesh.service.ItemService
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestHeader
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

data class ItemRequest(val name: String)

/**
 * Items live under a character in the URL because that is what they belong to,
 * but they are served by their own controller: what an item is allowed to be is
 * an item question, and the character endpoints should not grow every time the
 * answer changes.
 */
@RestController
@RequestMapping("/api/characters/{characterId}/items")
class ItemController(
    private val itemService: ItemService,
    private val callerAccess: CallerAccess,
) {

    @GetMapping
    fun list(
        @PathVariable characterId: Int,
        @RequestHeader(PLAYER_CODE_HEADER, required = false) code: String?,
    ): ResponseEntity<List<Item>> {
        val caller = callerAccess.caller(code) ?: return ResponseEntity.status(401).build()
        if (!callerAccess.mayEdit(characterId, caller)) return ResponseEntity.status(403).build()
        return ResponseEntity.ok(itemService.listFor(characterId.toLong()))
    }

    @PostMapping
    fun add(
        @PathVariable characterId: Int,
        @RequestBody request: ItemRequest,
        @RequestHeader(PLAYER_CODE_HEADER, required = false) code: String?,
    ): ResponseEntity<List<Item>> {
        val caller = callerAccess.caller(code) ?: return ResponseEntity.status(401).build()
        if (!callerAccess.mayEdit(characterId, caller)) return ResponseEntity.status(403).build()
        itemService.add(characterId.toLong(), request.name)
            ?: return ResponseEntity.badRequest().build()
        return ResponseEntity.ok(itemService.listFor(characterId.toLong()))
    }

    @PostMapping("/{itemId}/update")
    fun rename(
        @PathVariable characterId: Int,
        @PathVariable itemId: Long,
        @RequestBody request: ItemRequest,
        @RequestHeader(PLAYER_CODE_HEADER, required = false) code: String?,
    ): ResponseEntity<List<Item>> {
        val caller = callerAccess.caller(code) ?: return ResponseEntity.status(401).build()
        if (!callerAccess.mayEdit(characterId, caller)) return ResponseEntity.status(403).build()
        itemService.rename(characterId.toLong(), itemId, request.name)
            ?: return ResponseEntity.badRequest().build()
        return ResponseEntity.ok(itemService.listFor(characterId.toLong()))
    }

    @PostMapping("/{itemId}/remove")
    fun remove(
        @PathVariable characterId: Int,
        @PathVariable itemId: Long,
        @RequestHeader(PLAYER_CODE_HEADER, required = false) code: String?,
    ): ResponseEntity<List<Item>> {
        val caller = callerAccess.caller(code) ?: return ResponseEntity.status(401).build()
        if (!callerAccess.mayEdit(characterId, caller)) return ResponseEntity.status(403).build()
        if (!itemService.remove(characterId.toLong(), itemId)) {
            return ResponseEntity.badRequest().build()
        }
        return ResponseEntity.ok(itemService.listFor(characterId.toLong()))
    }
}
