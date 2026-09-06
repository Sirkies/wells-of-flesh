package com.example.wellsofflesh.service

import com.example.wellsofflesh.data.AccountJpaRepository
import com.example.wellsofflesh.entities.Account
import com.example.wellsofflesh.entities.AccountRole
import java.security.SecureRandom
import org.springframework.stereotype.Service

/**
 * Characters that are easy to read back from a scrap of paper or a chat
 * message: no O/0 or I/1/L, since the code exists to be retyped by hand.
 */
private const val CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
private const val CODE_LENGTH = 6
private const val CODE_ATTEMPTS = 20

@Service
class AccountService(private val accountRepository: AccountJpaRepository) {

    private val random = SecureRandom()

    fun createAccount(name: String, role: AccountRole): Account? {
        val trimmed = name.trim()
        if (trimmed.isEmpty()) return null
        val code = generateUnusedCode() ?: return null
        return accountRepository.save(Account(name = trimmed, role = role, code = code))
    }

    fun listAccounts(): List<Account> {
        return accountRepository.findAll()
    }

    /** Resolves the code a caller presents. Null means no such account. */
    fun findByCode(code: String?): Account? {
        val trimmed = code?.trim()?.uppercase() ?: return null
        if (trimmed.isEmpty()) return null
        return accountRepository.findByCode(trimmed)
    }

    /**
     * Six characters is a small space, so a collision is unlikely but not
     * impossible. Retry rather than hand out a code that already belongs to
     * someone — presenting it would sign the new user in as them.
     */
    private fun generateUnusedCode(): String? {
        repeat(CODE_ATTEMPTS) {
            val code = (1..CODE_LENGTH)
                .map { CODE_ALPHABET[random.nextInt(CODE_ALPHABET.length)] }
                .joinToString("")
            if (accountRepository.findByCode(code) == null) return code
        }
        return null
    }
}
