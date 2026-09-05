package com.example.wellsofflesh.entities

import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.Enumerated
import jakarta.persistence.EnumType
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.Table

enum class AccountRole {
    PLAYER,
    DM,
}

/**
 * Someone using the app, identified by a short code instead of a password.
 *
 * The code is the whole of the sign-in mechanism: whoever presents it is
 * treated as this account. That is deliberate for a game tool holding no
 * sensitive data, but it is worth being plain that this is not a security
 * boundary — it keeps players out of each other's characters by accident, not
 * against anyone who is actually trying.
 */
@Entity
@Table(name = "accounts")
class Account(
    var name: String,
    @Enumerated(EnumType.STRING)
    @Column(name = "account_role")
    var role: AccountRole,
    var code: String,
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,
)
