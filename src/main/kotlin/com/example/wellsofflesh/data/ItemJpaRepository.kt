package com.example.wellsofflesh.data

import com.example.wellsofflesh.entities.Item
import org.springframework.data.jpa.repository.JpaRepository

interface ItemJpaRepository : JpaRepository<Item, Long> {
    fun findByCharacterIdOrderById(characterId: Long): List<Item>
}
