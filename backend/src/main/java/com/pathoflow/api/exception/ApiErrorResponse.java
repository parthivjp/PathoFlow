package com.pathoflow.api.exception;

import java.time.Instant;
import java.util.Map;

/** Defines the consistent JSON body returned for API errors. */
public record ApiErrorResponse(
        Instant timestamp,
        int status,
        String error,
        String message,
        Map<String, String> fieldErrors) {
}
