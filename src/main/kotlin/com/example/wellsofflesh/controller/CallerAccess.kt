package com.example.wellsofflesh.controller

import com.example.wellsofflesh.entities.Account
import com.example.wellsofflesh.service.AccountService
import com.example.wellsofflesh.service.CharacterBuilderService
import org.springframework.stereotype.Component

const val PLAYER_CODE_HEADER = "X-Player-Code"

/**
 * Who is calling, and may they touch this character.
 *
 * Shared rather than repeated: every controller that edits something belonging
 * to a character asks the same two questions, and answering them in each one
 * would either duplicate the rules or push unrelated concerns together.
 */
@Component
class CallerAccess(
    private val accountService: AccountService,
    private val characterBuilderService: CharacterBuilderService,
) {

    fun caller(code: String?): Account? = accountService.findByCode(code)

    /** False for a character that does not exist as well as one the caller may not touch. */
    fun mayEdit(characterId: Int, caller: Account): Boolean {
        val character = characterBuilderService.getCharacter(characterId) ?: return false
        return characterBuilderService.canEdit(character, caller)
    }
}
