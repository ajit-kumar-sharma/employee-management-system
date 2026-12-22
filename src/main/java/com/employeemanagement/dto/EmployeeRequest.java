package com.employeemanagement.dto;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.Locale;

/**
 * Request payload for creating or updating an employee.
 */
public record EmployeeRequest(
        @NotBlank(message = "Name is required")
        @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters")
        String name,

        @NotBlank(message = "Email is required")
        @Email(message = "Email must be a valid email address")
        @Size(max = 150, message = "Email must not exceed 150 characters")
        String email,

        @NotBlank(message = "Department is required")
        @Size(min = 2, max = 100, message = "Department must be between 2 and 100 characters")
        String department,

        @NotNull(message = "Salary is required")
        @Positive(message = "Salary must be greater than zero")
        @Digits(integer = 13, fraction = 2, message = "Salary must have up to 13 integer digits and 2 decimal places")
        BigDecimal salary
) {
    /**
     * Normalizes incoming text fields prior to validation and persistence.
     */
    public EmployeeRequest {
        name = name != null ? name.trim() : null;
        email = email != null ? email.trim().toLowerCase(Locale.ROOT) : null;
        department = department != null ? department.trim() : null;
    }
}
