package com.employeemanagement.dto.leave;

import jakarta.validation.constraints.Size;

public record LeaveReviewRequest(
    @Size(max = 1000) String comment
) {}
