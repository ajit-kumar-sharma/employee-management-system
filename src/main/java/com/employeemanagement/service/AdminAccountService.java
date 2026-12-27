
package com.employeemanagement.service;

import com.employeemanagement.dto.admin.CreateEmployeeAccountRequest;
import com.employeemanagement.entity.Employee;
import com.employeemanagement.entity.Role;
import com.employeemanagement.entity.UserAccount;
import com.employeemanagement.repository.EmployeeRepository;
import com.employeemanagement.repository.UserAccountRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AdminAccountService {

    private final EmployeeRepository employeeRepository;
    private final UserAccountRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminAccountService(
            EmployeeRepository employeeRepository,
            UserAccountRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.employeeRepository = employeeRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public AccountCreatedResponse createAccount(
            CreateEmployeeAccountRequest request) {

        if (request.role() != Role.EMPLOYEE &&
                request.role() != Role.MANAGER) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only EMPLOYEE and MANAGER roles can be assigned");
        }

        Employee employee = employeeRepository.findById(request.employeeId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Employee not found"));

        if (userRepository.existsByEmailIgnoreCase(employee.getEmail())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An account already exists for this employee email");
        }

        if (request.role() == Role.MANAGER &&
                employee.getDepartment() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Manager must belong to a department");
        }

        UserAccount account = new UserAccount(
                employee.getEmail(),
                passwordEncoder.encode(request.password()),
                request.role(),
                employee
        );

        UserAccount saved = userRepository.save(account);

        return new AccountCreatedResponse(
                saved.getId(),
                employee.getId(),
                employee.getName(),
                saved.getEmail(),
                saved.getRole().name(),
                employee.getDepartment()
        );
    }

    public record AccountCreatedResponse(
            Long accountId,
            Long employeeId,
            String employeeName,
            String email,
            String role,
            String department
    ) {}
}
