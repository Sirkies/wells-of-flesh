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

    /** Lets a stored code be re-checked on load, so a deleted account signs out. */
    @GetMapping("/me")
    fun me(@RequestHeader(PLAYER_CODE_HEADER, required = false) code: String?): ResponseEntity<Account> {
        val account = accountService.findByCode(code)
            ?: return ResponseEntity.status(401).build()
        return ResponseEntity.ok(account)
    }
}
