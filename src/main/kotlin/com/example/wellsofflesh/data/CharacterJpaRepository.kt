package com.example.wellsofflesh.data

import com.example.wellsofflesh.entities.Character
import org.springframework.data.jpa.repository.JpaRepository

interface CharacterJpaRepository : JpaRepository<Character, Long>
