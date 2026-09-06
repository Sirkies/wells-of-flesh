package com.example.wellsofflesh.service

import com.example.wellsofflesh.data.ItemRepository
import com.example.wellsofflesh.entities.Item
import org.springframework.stereotype.Service

/**
 * Everything an item can have done to it. Deliberately knows nothing about
 * characters beyond the id it files rows under, so the rules items grow later —
 * damage, armour, whatever the design doc settles on — land here rather than
 * swelling the character service.
 */
@Service
class ItemService(private val itemRepository: ItemRepository) {

    fun listFor(characterId: Long): List<Item> {
        return itemRepository.listFor(characterId)
    }

    /** Null for a name that is blank once trimmed; naming is the item's own rule. */
    fun add(characterId: Long, name: String): Item? {
        val trimmed = name.trim()
        if (trimmed.isEmpty()) return null
        return itemRepository.add(characterId, trimmed)
    }

    fun rename(characterId: Long, itemId: Long, name: String): Item? {
        val trimmed = name.trim()
        if (trimmed.isEmpty()) return null
        val item = itemRepository.find(characterId, itemId) ?: return null
        item.name = trimmed
        return itemRepository.save(item)
    }

    fun remove(characterId: Long, itemId: Long): Boolean {
        val item = itemRepository.find(characterId, itemId) ?: return false
        itemRepository.remove(item)
        return true
    }
}
