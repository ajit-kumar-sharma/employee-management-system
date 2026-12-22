package com.employeemanagement.exception;

/**
 * Thrown when attempting to create or update an employee with an email already assigned to another record.
 */
public class DuplicateEmailException extends RuntimeException {

    public DuplicateEmailException(String email) {
        super("An employee with email '" + email + "' already exists");
    }
}
