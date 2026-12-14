package com.example.shiftassignment.exception;

/** HTTP 409: overlapping shift, duplicate email, or changing a shift that is already assigned. */
public class ConflictException extends RuntimeException {
    public ConflictException(String message) { super(message); }
}
