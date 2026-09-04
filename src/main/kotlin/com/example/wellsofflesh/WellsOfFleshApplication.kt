package com.example.wellsofflesh

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication
import org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration



@SpringBootApplication
class WellsOfFleshApplication

fun main(args: Array<String>) {
    runApplication<WellsOfFleshApplication>(*args)
}
