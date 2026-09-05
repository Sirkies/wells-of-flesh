package com.example.wellsofflesh.entities

import jakarta.persistence.Entity
import jakarta.persistence.GeneratedValue
import jakarta.persistence.GenerationType
import jakarta.persistence.Id
import jakarta.persistence.Table

@Entity
@Table(name = "organoids")
class Organoid(
    var x: Int,
    var y: Int,
    var statValue: Int,
    var isRed: Boolean = false,
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,
    var health: Int = 0,
)
