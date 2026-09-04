package com.example.wellsofflesh.entities

import jakarta.persistence.Entity
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id

@Entity
class Organoid(
    var power: Int,
    var impulse: Int,
    var coordination: Int,
    var gnosis: Int,
    var calculation: Int,
    var reception: Int,
    var damage: Int,
    var armorClass: Int,
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,
    var active: Boolean = true,
    initialHealth: Int = 3,
) {
    var health: Int = 0
        set(value) {
            field = value
            if (value <= 0) {
                active = false
            }
        }

    init {
        health = initialHealth
    }
}
