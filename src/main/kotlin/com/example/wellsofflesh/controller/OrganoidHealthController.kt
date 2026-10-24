package com.example.wellsofflesh.controller

import com.example.wellsofflesh.entities.Character
import com.example.wellsofflesh.service.OrganoidHealthService
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestHeader
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

data class SetHealthRequest(val value: Int)
data class AdjustHealthRequest(val delta: Int)

/**
 * Both endpoints answer with the whole character: running out of breaths can
 * tear off more than the organoid that was hit, and take stats and synergies
 * with it, so the caller needs the board as it now stands.
 */
@RestController
@RequestMapping("/api/characters/{characterId}/organoids/{organoidId}/health")
class OrganoidHealthController(
    private val organoidHealthService: OrganoidHealthService,
    private val callerAccess: CallerAccess,
) {

    @PostMapping
    fun set(
        @PathVariable characterId: Int,
        @PathVariable organoidId: Long,
        @RequestBody request: SetHealthRequest,
        @RequestHeader(PLAYER_CODE_HEADER, required = false) code: String?,
    ): ResponseEntity<Character> {
        val caller = callerAccess.caller(code) ?: return ResponseEntity.status(401).build()
        if (!callerAccess.mayEdit(characterId, caller)) return ResponseEntity.status(403).build()
        val updated = organoidHealthService.set(characterId.toLong(), organoidId, request.value)
            ?: return ResponseEntity.badRequest().build()
        return ResponseEntity.ok(updated)
    }

    @PostMapping("/adjust")
    fun adjust(
        @PathVariable characterId: Int,
        @PathVariable organoidId: Long,
        @RequestBody request: AdjustHealthRequest,
        @RequestHeader(PLAYER_CODE_HEADER, required = false) code: String?,
    ): ResponseEntity<Character> {
        val caller = callerAccess.caller(code) ?: return ResponseEntity.status(401).build()
        if (!callerAccess.mayEdit(characterId, caller)) return ResponseEntity.status(403).build()
        val updated = organoidHealthService.adjust(characterId.toLong(), organoidId, request.delta)
            ?: return ResponseEntity.badRequest().build()
        return ResponseEntity.ok(updated)
    }
}
