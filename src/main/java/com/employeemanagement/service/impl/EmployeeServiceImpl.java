package com.employeemanagement.service.impl;

import com.employeemanagement.dto.DeleteEmployeeResponse;
import com.employeemanagement.dto.EmployeeRequest;
import com.employeemanagement.dto.EmployeeResponse;
import com.employeemanagement.entity.Employee;
import com.employeemanagement.exception.DuplicateEmailException;
import com.employeemanagement.exception.EmployeeNotFoundException;
import com.employeemanagement.repository.EmployeeRepository;
import com.employeemanagement.service.EmployeeService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Default transactional implementation of {@link EmployeeService}.
 */
@Service
@Transactional(readOnly = true)
public class EmployeeServiceImpl implements EmployeeService {

    private static final Logger log = LoggerFactory.getLogger(EmployeeServiceImpl.class);

    private final EmployeeRepository employeeRepository;

    public EmployeeServiceImpl(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    @Override
    @Transactional
    public EmployeeResponse createEmployee(EmployeeRequest request) {
        if (employeeRepository.existsByEmailIgnoreCase(request.email())) {
            throw new DuplicateEmailException(request.email());
        }

        Employee employee = new Employee(
                request.name(),
                request.email(),
                request.department(),
                request.salary()
        );

        Employee savedEmployee = employeeRepository.save(employee);
        log.info("Created employee with id {}", savedEmployee.getId());
        return EmployeeResponse.from(savedEmployee);
    }

    @Override
    public List<EmployeeResponse> getAllEmployees() {
        List<EmployeeResponse> employees = employeeRepository.findAll(Sort.by(Sort.Direction.ASC, "id"))
                .stream()
                .map(EmployeeResponse::from)
                .toList();
        log.debug("Fetched {} employee records", employees.size());
        return employees;
    }

    @Override
    public EmployeeResponse getEmployeeById(Long id) {
        Employee employee = findEmployeeOrThrow(id);
        log.debug("Fetched employee with id {}", id);
        return EmployeeResponse.from(employee);
    }

    @Override
    @Transactional
    public EmployeeResponse updateEmployee(Long id, EmployeeRequest request) {
        Employee existingEmployee = findEmployeeOrThrow(id);

        if (employeeRepository.existsByEmailIgnoreCaseAndIdNot(request.email(), id)) {
            throw new DuplicateEmailException(request.email());
        }

        existingEmployee.setName(request.name());
        existingEmployee.setEmail(request.email());
        existingEmployee.setDepartment(request.department());
        existingEmployee.setSalary(request.salary());

        Employee updatedEmployee = employeeRepository.save(existingEmployee);
        log.info("Updated employee with id {}", updatedEmployee.getId());
        return EmployeeResponse.from(updatedEmployee);
    }

    @Override
    @Transactional
    public DeleteEmployeeResponse deleteEmployee(Long id) {
        Employee existingEmployee = findEmployeeOrThrow(id);
        employeeRepository.delete(existingEmployee);
        log.info("Deleted employee with id {}", id);
        return new DeleteEmployeeResponse(id, "Employee deleted successfully");
    }

    private Employee findEmployeeOrThrow(Long id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new EmployeeNotFoundException(id));
    }
}
