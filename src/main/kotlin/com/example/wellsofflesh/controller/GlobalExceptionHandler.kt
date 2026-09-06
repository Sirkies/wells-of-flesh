package com.example.wellsofflesh.controller

import org.slf4j.LoggerFactory
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.http.converter.HttpMessageNotReadableException
import org.springframework.web.HttpRequestMethodNotSupportedException
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.bind.annotation.RestControllerAdvice
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException
import org.springframework.web.servlet.resource.NoResourceFoundException

/**
 * The catch-all below answers 500, which is right for a fault in this
 * application and wrong for everything the framework raises when a request is
 * simply malformed. Those are named explicitly so a caller's mistake is not
 * reported as ours — and so the log keeps ERROR for things actually worth
 * looking at.
 */
@RestControllerAdvice
class GlobalExceptionHandler {

    private val log = LoggerFactory.getLogger(javaClass)

    @ExceptionHandler(NoSuchElementException::class)
    fun handleNotFound(e: NoSuchElementException): ResponseEntity<ErrorResponse> {
        log.warn("Not found: {}", e.message)
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ErrorResponse(e.message ?: "Not found"))
    }

    @ExceptionHandler(IllegalArgumentException::class)
    fun handleBadRequest(e: IllegalArgumentException): ResponseEntity<ErrorResponse> {
        log.warn("Bad request: {}", e.message)
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ErrorResponse(e.message ?: "Bad request"))
    }

    /**
     * A body that is not the JSON the endpoint expects — unparseable, wrongly
     * encoded, or missing entirely. The parser's own message is not passed back:
     * it describes our types, not anything the caller can act on.
     */
    @ExceptionHandler(HttpMessageNotReadableException::class)
    fun handleUnreadableBody(e: HttpMessageNotReadableException): ResponseEntity<ErrorResponse> {
        log.warn("Malformed request body: {}", e.mostSpecificCause.message)
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ErrorResponse("Malformed request body"))
    }

    /** A path variable that will not convert — /api/characters/abc and the like. */
    @ExceptionHandler(MethodArgumentTypeMismatchException::class)
    fun handleTypeMismatch(e: MethodArgumentTypeMismatchException): ResponseEntity<ErrorResponse> {
        log.warn("Bad path variable {}: {}", e.name, e.value)
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ErrorResponse("Bad request"))
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException::class)
    fun handleWrongMethod(e: HttpRequestMethodNotSupportedException): ResponseEntity<ErrorResponse> {
        log.warn("Method not allowed: {}", e.method)
        return ResponseEntity.status(HttpStatus.METHOD_NOT_ALLOWED).body(ErrorResponse("Method not allowed"))
    }

    /**
     * Nothing is served at that path. Logged at debug because most of these are
     * not ours at all — crawlers and browser extensions probing for files — and
     * at ERROR they drown out the entries that matter.
     */
    @ExceptionHandler(NoResourceFoundException::class)
    fun handleNoResource(e: NoResourceFoundException): ResponseEntity<ErrorResponse> {
        log.debug("No resource at {}", e.resourcePath)
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ErrorResponse("Not found"))
    }

    @ExceptionHandler(Exception::class)
    fun handleUnexpected(e: Exception): ResponseEntity<ErrorResponse> {
        log.error("Unhandled exception", e)
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(ErrorResponse("Internal server error"))
    }
}

data class ErrorResponse(val message: String)
