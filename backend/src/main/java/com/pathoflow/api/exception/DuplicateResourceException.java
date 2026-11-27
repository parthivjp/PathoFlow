package com.pathoflow.api.exception;

/** Signals that a unique resource value is already in use. */
public class DuplicateResourceException extends RuntimeException {

    public DuplicateResourceException(String message) {
        super(message);
    }
}
