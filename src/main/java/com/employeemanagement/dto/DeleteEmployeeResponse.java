package com.employeemanagement.dto;

/**
 * Confirmation payload returned after deleting an employee.
 */
public record DeleteEmployeeResponse(
        Long id,
        String message
) {
}
