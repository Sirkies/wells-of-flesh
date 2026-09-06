package com.example.wellsofflesh.controller

import com.example.wellsofflesh.entities.Account
import com.example.wellsofflesh.entities.AccountRole
import com.example.wellsofflesh.service.AccountService
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.bind.annotation.RequestHeader
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

const val PLAYER_CODE_HEADER = "X-Player-Code"

data class CreateAccountRequest(val name: String, val role: AccountRole)
data class SignInRequest(val code: String)

/**
 * An account as somebody else may see it. Deliberately without the code: it is
 * the whole of the sign-in mechanism, so a roster that carried it would let any
 * DM sign in as any of their players.
 */
data class AccountSummary(val id: Long?, val name: String, val role: AccountRole)

@RestController
@RequestMapping("/api/accounts")
class AccountController(private val accountService: AccountService) {

    /** Signing up hands back the code, which is the only way back in later. */
    @PostMapping
    fun createAccount(@RequestBody request: CreateAccountRequest): ResponseEntity<Account> {
        val account = accountService.createAccount(request.name, request.role)
            ?: return ResponseEntity.badRequest().build()
        return ResponseEntity.ok(account)
    }

    @PostMapping("/sign-in")
    fun signIn(@RequestBody request: SignInRequest): ResponseEntity<Account> {
        val account = accountService.findByCode(request.code)
            ?: return ResponseEntity.notFound().build()
        return ResponseEntity.ok(account)
    }

    /** The roster a DM needs to say whose character is whose. DMs only. */
    @GetMapping
    fun listAccounts(
        @RequestHeader(PLAYER_CODE_HEADER, required = false) code: String?,
    ): ResponseEntity<List<AccountSummary>> {
        val caller = accountService.findByCode(code) ?: return ResponseEntity.status(401).build()
        if (caller.role != AccountRole.DM) return ResponseEntity.status(403).build()
        val summaries = accountService.listAccounts()
            .map { AccountSummary(it.id, it.name, it.role) }
        return ResponseEntity.ok(summaries)
    }

    /** Lets a stored code be re-checked on load, so a deleted account signs out. */
    @GetMapping("/me")
    fun me(@RequestHeader(PLAYER_CODE_HEADER, required = false) code: String?): ResponseEntity<Account> {
        val account = accountService.findByCode(code)
            ?: return ResponseEntity.status(401).build()
        return ResponseEntity.ok(account)
    }
}
