package com.employeemanagement.dto.attendance;

import com.employeemanagement.entity.AttendanceStatus;
import com.employeemanagement.entity.WorkingMode;

import java.time.LocalDate;
import java.time.LocalTime;

public record AttendanceResponse(
        Long id,
        Long employeeId,
        String employeeName,
        String department,
        LocalDate attendanceDate,
        LocalTime checkIn,
        LocalTime checkOut,
        AttendanceStatus status,
        WorkingMode workingMode
) {
}
