package com.employeemanagement.service;

import com.employeemanagement.dto.leave.LeaveCreateRequest;
import com.employeemanagement.dto.leave.LeaveResponse;
import com.employeemanagement.dto.leave.LeaveReviewRequest;
import com.employeemanagement.entity.*;
import com.employeemanagement.repository.EmployeeRepository;
import com.employeemanagement.repository.LeaveRequestRepository;
import com.employeemanagement.repository.UserAccountRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class LeaveService {

    private final LeaveRequestRepository leaveRepository;
    private final EmployeeRepository employeeRepository;
    private final UserAccountRepository userRepository;

    public LeaveService(
            LeaveRequestRepository leaveRepository,
            EmployeeRepository employeeRepository,
            UserAccountRepository userRepository) {
        this.leaveRepository = leaveRepository;
        this.employeeRepository = employeeRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public LeaveResponse create(LeaveCreateRequest request, UserAccount user) {
        Employee employee = requireEmployee(user);

        if (request.startDate().isBefore(LocalDate.now())) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Leave start date cannot be in the past");
        }

        if (request.endDate().isBefore(request.startDate())) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "End date must be on or after start date");
        }

        boolean overlaps = leaveRepository.hasOverlappingLeave(
            employee.getId(),
            request.startDate(),
            request.endDate(),
            List.of(LeaveStatus.PENDING, LeaveStatus.APPROVED)
        );

        if (overlaps) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT, "You already have a pending or approved leave during these dates");
        }

        LeaveRequest leave = new LeaveRequest(
            employee,
            request.leaveType(),
            request.startDate(),
            request.endDate(),
            request.reason().trim()
        );

        return LeaveResponse.from(leaveRepository.save(leave));
    }

    public List<LeaveResponse> list(UserAccount user) {
        List<LeaveRequest> requests;

        if (user.getRole() == Role.ADMIN) {
            requests = leaveRepository.findAllByOrderByAppliedAtDesc();
        } else if (user.getRole() == Role.MANAGER) {
            Employee manager = requireEmployee(user);
            requests = leaveRepository
                .findByEmployeeDepartmentIgnoreCaseOrderByAppliedAtDesc(
                    manager.getDepartment()
                );
        } else {
            Employee employee = requireEmployee(user);
            requests = leaveRepository
                .findByEmployeeIdOrderByAppliedAtDesc(employee.getId());
        }

        return requests.stream().map(LeaveResponse::from).toList();
    }

    public LeaveResponse get(Long id, UserAccount user) {
        LeaveRequest leave = findLeave(id);
        verifyCanView(leave, user);
        return LeaveResponse.from(leave);
    }

    @Transactional
    public LeaveResponse approve(
            Long id, LeaveReviewRequest request, UserAccount reviewer) {
        return review(id, request, reviewer, LeaveStatus.APPROVED);
    }

    @Transactional
    public LeaveResponse reject(
            Long id, LeaveReviewRequest request, UserAccount reviewer) {
        return review(id, request, reviewer, LeaveStatus.REJECTED);
    }

    @Transactional
    public LeaveResponse cancel(Long id, UserAccount user) {
        LeaveRequest leave = findLeave(id);

        if (user.getRole() != Role.ADMIN) {
            Employee employee = requireEmployee(user);
            if (!leave.getEmployee().getId().equals(employee.getId())) {
                throw new AccessDeniedException("You can only cancel your own leave");
            }
        }

        if (leave.getStatus() != LeaveStatus.PENDING) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT, "Only pending leave requests can be cancelled");
        }

        leave.cancel();
        return LeaveResponse.from(leave);
    }

    private LeaveResponse review(
            Long id,
            LeaveReviewRequest request,
            UserAccount reviewer,
            LeaveStatus newStatus) {

        if (reviewer.getRole() != Role.ADMIN &&
            reviewer.getRole() != Role.MANAGER) {
            throw new AccessDeniedException("Only managers and admins can review leave");
        }

        LeaveRequest leave = findLeave(id);
        Employee applicant = leave.getEmployee();

        if (reviewer.getRole() == Role.MANAGER) {
            Employee manager = requireEmployee(reviewer);

            if (!manager.getDepartment().equalsIgnoreCase(applicant.getDepartment())) {
                throw new AccessDeniedException(
                    "You can only review requests from your assigned department");
            }

            if (manager.getId().equals(applicant.getId())) {
                throw new AccessDeniedException("You cannot approve or reject your own leave");
            }
        }

        if (leave.getStatus() != LeaveStatus.PENDING) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT, "Only pending leave requests can be reviewed");
        }

        leave.review(reviewer, newStatus,
            request == null ? null : request.comment());

        return LeaveResponse.from(leave);
    }

    private void verifyCanView(LeaveRequest leave, UserAccount user) {
        if (user.getRole() == Role.ADMIN) return;

        Employee employee = requireEmployee(user);

        if (user.getRole() == Role.MANAGER) {
            if (!employee.getDepartment()
                    .equalsIgnoreCase(leave.getEmployee().getDepartment())) {
                throw new AccessDeniedException("You cannot view this leave request");
            }
        } else if (!leave.getEmployee().getId().equals(employee.getId())) {
            throw new AccessDeniedException("You can only view your own leave requests");
        }
    }

    private Employee requireEmployee(UserAccount user) {
        if (user.getEmployee() == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "This account is not linked to an employee");
        }
        return employeeRepository.findById(user.getEmployee().getId())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Linked employee record not found"));
    }

    private LeaveRequest findLeave(Long id) {
        return leaveRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Leave request not found"));
    }
}
