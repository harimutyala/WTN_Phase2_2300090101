package com.library.exception;

/** A request that is well-formed but breaks a library rule (HTTP 409). */
public class BusinessException extends RuntimeException {
    public BusinessException(String message) {
        super(message);
    }
}
