package com.example.wellsofflesh.service

import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.transaction.annotation.Transactional
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertNull

/** Transactional because requests get their session from open-in-view, which tests lack. */
@SpringBootTest
@Transactional
class OrganoidHealthServiceTest(
    @Autowired private val builder: CharacterBuilderService,
    @Autowired private val health: OrganoidHealthService,
) {

    /** Red at the origin, then (1,0) and (2,0) in a row. */
    private fun row(): Triple<Long, Long, Long> {
        val character = builder.createCharacter("row", null)
        val id = character.id!!.toInt()
        val near = builder.addOrganoid(id, 1, 0, 2)!!
        val far = builder.addOrganoid(id, 2, 0, 3)!!
        return Triple(character.id!!, near.id!!, far.id!!)
    }

    @Test
    fun `setting a value persists it`() {
        val (characterId, near, _) = row()
        health.set(characterId, near, 1)
        val stored = builder.getCharacter(characterId.toInt())!!.organoids.single { it.id == near }
        assertEquals(1, stored.currentHealth)
        assertEquals(4, stored.health)
    }

    @Test
    fun `values outside the range are refused`() {
        val (characterId, near, _) = row()
        assertNull(health.set(characterId, near, 5))
        assertNull(health.set(characterId, near, -1))
    }

    @Test
    fun `reaching zero tears off the organoid and everything beyond it`() {
        val (characterId, near, _) = row()
        val updated = health.set(characterId, near, 0)
        assertNotNull(updated)
        assertEquals(listOf(true), updated.organoids.map { it.isRed })
        assertEquals(1, builder.getCharacter(characterId.toInt())!!.organoids.size)
    }

    @Test
    fun `adjusting stops at the maximum and tears off at zero`() {
        val (characterId, _, far) = row()
        val healed = health.adjust(characterId, far, 10)!!
        assertEquals(2, healed.organoids.single { it.id == far }.currentHealth)

        health.adjust(characterId, far, -1)
        val torn = health.adjust(characterId, far, -1)!!
        assertEquals(2, torn.organoids.size)
    }

    @Test
    fun `the red organoid is invulnerable`() {
        val (characterId, _, _) = row()
        val red = builder.getCharacter(characterId.toInt())!!.organoids.single { it.isRed }
        assertNull(health.adjust(characterId, red.id!!, -1))
        assertNull(health.set(characterId, red.id!!, 0))
    }
}
