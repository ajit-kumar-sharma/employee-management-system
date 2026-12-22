package com.employeemanagement.service;

import com.employeemanagement.dto.DeleteEmployeeResponse;
import com.employeemanagement.dto.EmployeeRequest;
import com.employeemanagement.dto.EmployeeResponse;

import java.util.List;

/**
 * Service contract for core Employee Management operations.
 */
public interface EmployeeService {

    EmployeeResponse createEmployee(EmployeeRequest request);

    List<EmployeeResponse> getAllEmployees();

    EmployeeResponse getEmployeeById(Long id);

    EmployeeResponse updateEmployee(Long id, EmployeeRequest request);

    DeleteEmployeeResponse deleteEmployee(Long id);
}
