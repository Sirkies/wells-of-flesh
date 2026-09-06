package com.example.wellsofflesh.entities

import jakarta.persistence.Entity
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.Table

/**
 * Something a character carries. Just a name for now — the design doc gives
 * items damage and armour bonuses, so this is a row rather than a line in a
 * text field, to leave somewhere for those to go.
 */
@Entity
@Table(name = "items")
class Item(
    var name: String,
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,
)
