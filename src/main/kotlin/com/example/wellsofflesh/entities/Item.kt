package com.example.wellsofflesh.entities

import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.Table

/**
 * Something a character carries.
 *
 * Just a name so far. The design doc gives items damage and armour bonuses, so
 * this owns its own foreign key rather than existing only as a collection hung
 * off the character: its repository manages its rows directly, and it has
 * somewhere of its own to grow.
 */
@Entity
@Table(name = "items")
class Item(
    var name: String,
    @Column(name = "character_id")
    var characterId: Long? = null,
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,
)
