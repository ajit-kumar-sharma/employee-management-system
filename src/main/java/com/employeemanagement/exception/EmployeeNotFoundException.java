package com.employeemanagement.exception;

/**
 * Thrown when an employee lookup, update, or deletion targets a non-existent ID.
 */
public class EmployeeNotFoundException extends RuntimeException {

    public EmployeeNotFoundException(Long id) {
        super("Employee not found with id: " + id);
    }
}
