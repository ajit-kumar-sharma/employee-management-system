package com.employeemanagement.dto.admin;

import com.employeemanagement.entity.Role;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateEmployeeAccountRequest(

        @NotNull(message = "Employee ID is required")
        Long employeeId,

        @NotNull(message = "Role is required")
        Role role,

        @NotBlank(message = "Password is required")
        @Size(min = 8, max = 72,
                message = "Password must be between 8 and 72 characters")
        String password

) {}
