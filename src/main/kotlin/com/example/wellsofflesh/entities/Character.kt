package com.example.wellsofflesh.entities

import jakarta.persistence.CascadeType
import jakarta.persistence.Entity
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.JoinColumn
import jakarta.persistence.OneToMany

@Entity
class Character(
    var name: String,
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
    var health: Int = 0,
    @OneToMany(cascade = [CascadeType.ALL], orphanRemoval = true)
    @JoinColumn(name = "character_id")
    var organoids: MutableList<Organoid> = mutableListOf()) {

    fun recalculateStats() {
        val activeOrganoids = organoids.filter { it.active }
        power = activeOrganoids.sumOf { it.power }
        impulse = activeOrganoids.sumOf { it.impulse }
        coordination = activeOrganoids.sumOf { it.coordination }
        gnosis = activeOrganoids.sumOf { it.gnosis }
        calculation = activeOrganoids.sumOf { it.calculation }
        reception = activeOrganoids.sumOf { it.reception }
        damage = activeOrganoids.sumOf { it.damage }
        armorClass = activeOrganoids.sumOf { it.armorClass }
        health = organoids.sumOf { it.health }
    }
}
