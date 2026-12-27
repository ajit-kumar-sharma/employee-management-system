package com.employeemanagement.dto.auth;

public record LoginResponse(
        String token,
        String tokenType,
        long expiresIn,
        UserInfo user
) {
    public record UserInfo(
            Long id,
            String email,
            String role,
            Long employeeId,
            String employeeName,
            String department
    ) {}
}
