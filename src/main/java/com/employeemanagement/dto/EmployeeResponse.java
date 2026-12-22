package com.employeemanagement.dto;

import com.employeemanagement.entity.Employee;

import java.math.BigDecimal;

/**
 * Response payload representing an employee resource.
 */
public record EmployeeResponse(
        Long id,
        String name,
        String email,
        String department,
        BigDecimal salary
) {
    /**
     * Maps a persistence {@link Employee} entity to an API response DTO.
     */
    public static EmployeeResponse from(Employee employee) {
        return new EmployeeResponse(
                employee.getId(),
                employee.getName(),
                employee.getEmail(),
                employee.getDepartment(),
                employee.getSalary()
        );
    }
}
