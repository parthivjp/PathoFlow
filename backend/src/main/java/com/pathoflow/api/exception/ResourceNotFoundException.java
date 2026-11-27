package com.pathoflow.api.exception;

/** Signals that a requested test, order, or result does not exist. */
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }
}
