
package com.employeemanagement.service.impl;

import com.employeemanagement.dto.attendance.AttendanceRequest;
import com.employeemanagement.dto.attendance.AttendanceResponse;
import com.employeemanagement.entity.Attendance;
import com.employeemanagement.entity.Employee;
import com.employeemanagement.exception.EmployeeNotFoundException;
import com.employeemanagement.repository.AttendanceRepository;
import com.employeemanagement.repository.EmployeeRepository;
import com.employeemanagement.service.AttendanceService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class AttendanceServiceImpl implements AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;

    public AttendanceServiceImpl(
            AttendanceRepository attendanceRepository,
            EmployeeRepository employeeRepository) {
        this.attendanceRepository = attendanceRepository;
        this.employeeRepository = employeeRepository;
    }

    @Override
    public AttendanceResponse createAttendance(AttendanceRequest request) {

        Employee employee = employeeRepository.findById(request.employeeId())
                .orElseThrow(() ->
                        new EmployeeNotFoundException(request.employeeId()));

        attendanceRepository
                .findByEmployeeIdAndAttendanceDate(
                        request.employeeId(), request.attendanceDate())
                .ifPresent(existing -> {
                    throw new IllegalArgumentException(
                            "Attendance already exists for this employee on this date.");
                });

        Attendance attendance = new Attendance(
                employee,
                request.attendanceDate(),
                request.checkIn(),
                request.checkOut(),
                request.status(),
                request.workingMode()
        );

        return toResponse(attendanceRepository.save(attendance));
    }

    @Override
    @Transactional(readOnly = true)
    public List<AttendanceResponse> getAllAttendance() {
        return attendanceRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<AttendanceResponse> getAttendanceByDate(LocalDate date) {
        return attendanceRepository.findByAttendanceDate(date)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<AttendanceResponse> getAttendanceByEmployee(Long employeeId) {

        if (!employeeRepository.existsById(employeeId)) {
            throw new EmployeeNotFoundException(employeeId);
        }

        return attendanceRepository.findByEmployeeId(employeeId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    public AttendanceResponse updateAttendance(
            Long id, AttendanceRequest request) {

        Attendance attendance = attendanceRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Attendance not found with ID: " + id));

        Employee employee = employeeRepository.findById(request.employeeId())
                .orElseThrow(() ->
                        new EmployeeNotFoundException(request.employeeId()));

        attendanceRepository
                .findByEmployeeIdAndAttendanceDate(
                        request.employeeId(), request.attendanceDate())
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new IllegalArgumentException(
                            "Attendance already exists for this employee on this date.");
                });

        attendance.setEmployee(employee);
        attendance.setAttendanceDate(request.attendanceDate());
        attendance.setCheckIn(request.checkIn());
        attendance.setCheckOut(request.checkOut());
        attendance.setStatus(request.status());
        attendance.setWorkingMode(request.workingMode());

        return toResponse(attendanceRepository.save(attendance));
    }

    @Override
    public void deleteAttendance(Long id) {
        Attendance attendance = attendanceRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Attendance not found with ID: " + id));

        attendanceRepository.delete(attendance);
    }

    private AttendanceResponse toResponse(Attendance attendance) {
        Employee employee = attendance.getEmployee();

        return new AttendanceResponse(
                attendance.getId(),
                employee.getId(),
                employee.getName(),
                employee.getDepartment(),
                attendance.getAttendanceDate(),
                attendance.getCheckIn(),
                attendance.getCheckOut(),
                attendance.getStatus(),
                attendance.getWorkingMode()
        );
    }
}
