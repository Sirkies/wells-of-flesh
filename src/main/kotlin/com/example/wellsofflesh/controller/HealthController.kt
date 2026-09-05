package com.example.wellsofflesh.controller

import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RestController

/**
 * Liveness probe for the keep-alive ping that stops the instance spinning down.
 *
 * It deliberately depends on nothing and touches nothing. The database is on a
 * serverless plan that suspends when idle and meters compute by the hour, so a
 * ping that ran a query every few minutes would hold the database awake around
 * the clock and burn through its monthly allowance. Waking the database on the
 * first real request costs about a second, while waking a cold JVM costs about
 * a minute — so this keeps the expensive half warm and lets the cheap half
 * sleep.
 *
 * Anything added here that reaches for a repository defeats the point.
 */
@RestController
class HealthController {

    @GetMapping("/api/health")
    fun health(): Map<String, String> {
        return mapOf("status" to "ok")
    }
}
