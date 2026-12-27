package com.employeemanagement.dto.leave;

import com.employeemanagement.entity.LeaveRequest;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record LeaveResponse(
    Long id,
    Long employeeId,
    String employeeName,
    String department,
    String leaveType,
    LocalDate startDate,
    LocalDate endDate,
    long days,
    String reason,
    String status,
    LocalDateTime appliedAt,
    String reviewerEmail,
    LocalDateTime reviewedAt,
    String reviewComment
) {
    public static LeaveResponse from(LeaveRequest leave) {
        return new LeaveResponse(
            leave.getId(),
            leave.getEmployee().getId(),
            leave.getEmployee().getName(),
            leave.getEmployee().getDepartment(),
            leave.getLeaveType().name(),
            leave.getStartDate(),
            leave.getEndDate(),
            java.time.temporal.ChronoUnit.DAYS.between(
                leave.getStartDate(), leave.getEndDate()) + 1,
            leave.getReason(),
            leave.getStatus().name(),
            leave.getAppliedAt(),
            leave.getReviewedBy() == null ? null : leave.getReviewedBy().getEmail(),
            leave.getReviewedAt(),
            leave.getReviewComment()
        );
    }
}
