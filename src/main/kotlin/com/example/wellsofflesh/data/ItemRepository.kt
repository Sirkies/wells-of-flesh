package com.example.wellsofflesh.data

import com.example.wellsofflesh.entities.Item
import org.springframework.stereotype.Repository

/**
 * Items are stored and read on their own terms rather than through the
 * character that carries them, so that giving them properties of their own
 * later touches only this side of the app.
 */
@Repository
class ItemRepository(private val jpaRepository: ItemJpaRepository) {

    fun listFor(characterId: Long): List<Item> {
        return jpaRepository.findByCharacterIdOrderById(characterId)
    }

    fun add(characterId: Long, name: String): Item {
        return jpaRepository.save(Item(name = name, characterId = characterId))
    }

    /** Null when the item does not exist, or belongs to a different character. */
    fun find(characterId: Long, itemId: Long): Item? {
        return jpaRepository.findById(itemId).orElse(null)?.takeIf { it.characterId == characterId }
    }

    fun save(item: Item): Item {
        return jpaRepository.save(item)
    }

    fun remove(item: Item) {
        jpaRepository.delete(item)
    }
}
