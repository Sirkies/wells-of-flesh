package com.example.wellsofflesh.entities

import org.junit.jupiter.api.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class CharacterHealthTest {

    private fun board(vararg cells: Pair<Int, Int>): Character {
        val character = Character(
            name = "test",
            power = 0, impulse = 0, coordination = 0,
            gnosis = 0, calculation = 0, reception = 0,
        )
        character.organoids.add(Organoid(x = 0, y = 0, statValue = 1, isRed = true))
        cells.forEach { (x, y) -> character.organoids.add(Organoid(x = x, y = y, statValue = 2)) }
        character.recalculateStats()
        return character
    }

    private fun Character.at(x: Int, y: Int): Organoid = organoids.single { it.x == x && it.y == y }

    @Test
    fun `a new board starts at full breaths`() {
        val character = board(1 to 0, 1 to 1)
        character.organoids.forEach { assertEquals(it.health, it.currentHealth) }
        assertEquals(character.health, character.currentHealth)
    }

    @Test
    fun `losing a neighbour caps what is left rather than taking it away`() {
        // (1,0) touches red and (2,0) orthogonally and (2,1) diagonally: 2 + 2 + 1.
        val character = board(1 to 0, 2 to 0, 2 to 1)
        val hit = character.at(1, 0)
        assertEquals(5, hit.health)

        hit.currentHealth = 2
        character.tearOff(character.at(2, 0))
        character.recalculateStats()
        assertEquals(3, hit.health)
        assertEquals(2, hit.currentHealth)
    }

    @Test
    fun `losing a neighbour lowers an unhurt organoid to the new maximum`() {
        val character = board(1 to 0, 2 to 0)
        val hit = character.at(1, 0)
        assertEquals(4, hit.currentHealth)

        character.tearOff(character.at(2, 0))
        character.recalculateStats()
        assertEquals(2, hit.currentHealth)
    }

    @Test
    fun `gaining a neighbour adds its breaths on top of the damage`() {
        val character = board(1 to 0)
        val hit = character.at(1, 0)
        hit.currentHealth = 1

        character.organoids.add(Organoid(x = 2, y = 0, statValue = 3))
        character.recalculateStats()
        assertEquals(4, hit.health)
        assertEquals(3, hit.currentHealth)
    }

    @Test
    fun `tearing off an intermediate organoid takes what hangs beyond it`() {
        // The diagonal chain from the doc's example: (2,2) only reaches red through (1,1).
        val character = board(1 to 1, 2 to 2, 1 to 0)
        character.tearOff(character.at(1, 1))
        character.recalculateStats()
        assertEquals(setOf(0 to 0, 1 to 0), character.organoids.map { it.x to it.y }.toSet())
    }

    @Test
    fun `an organoid held on by another path stays`() {
        // (2,1) hangs on (1,1) but also touches (1,0), which touches red.
        val character = board(1 to 1, 2 to 1, 1 to 0)
        character.tearOff(character.at(1, 1))
        assertEquals(setOf(0 to 0, 1 to 0, 2 to 1), character.organoids.map { it.x to it.y }.toSet())
    }

    @Test
    fun `tearing off recalculates stats and forgets lost synergies`() {
        val character = board(1 to 0, 2 to 0)
        // Two orthogonal 2s are a synergy: 2 dice + 1.
        assertEquals(3, character.coordination)
        character.tearOff(character.at(2, 0))
        character.recalculateStats()
        assertEquals(1, character.coordination)
    }

    @Test
    fun `the red organoid never comes off`() {
        val character = board(1 to 0)
        assertFalse(character.tearOff(character.at(0, 0)))
        assertEquals(2, character.organoids.size)
        assertTrue(character.tearOff(character.at(1, 0)))
    }
}
