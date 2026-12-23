package com.employeemanagement.dto.attendance;

import com.employeemanagement.entity.AttendanceStatus;
import com.employeemanagement.entity.WorkingMode;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalTime;

public record AttendanceRequest(

        @NotNull(message = "Employee ID is required")
        Long employeeId,

        @NotNull(message = "Attendance date is required")
        LocalDate attendanceDate,

        LocalTime checkIn,

        LocalTime checkOut,

        @NotNull(message = "Attendance status is required")
        AttendanceStatus status,

        WorkingMode workingMode

) {
}
