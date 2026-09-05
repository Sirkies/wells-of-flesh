package com.example.wellsofflesh.data

import com.example.wellsofflesh.entities.Account
import org.springframework.data.jpa.repository.JpaRepository

interface AccountJpaRepository : JpaRepository<Account, Long> {
    fun findByCode(code: String): Account?
}
