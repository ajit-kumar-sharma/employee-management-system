package com.employeemanagement.service;

import com.employeemanagement.dto.DeleteEmployeeResponse;
import com.employeemanagement.dto.EmployeeRequest;
import com.employeemanagement.dto.EmployeeResponse;
import com.employeemanagement.entity.Employee;
import com.employeemanagement.exception.DuplicateEmailException;
import com.employeemanagement.exception.EmployeeNotFoundException;
import com.employeemanagement.repository.EmployeeRepository;
import com.employeemanagement.service.impl.EmployeeServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EmployeeServiceImplTest {

    @Mock
    private EmployeeRepository employeeRepository;

    @InjectMocks
    private EmployeeServiceImpl employeeService;

    @Test
    void createEmployee_shouldNormalizeAndSave_whenEmailIsUnique() {
        EmployeeRequest request = new EmployeeRequest(
                "  Alice Johnson  ",
                "  Alice.Johnson@Example.com ",
                "  Engineering ",
                new BigDecimal("95000.00")
        );

        when(employeeRepository.existsByEmailIgnoreCase("alice.johnson@example.com")).thenReturn(false);
        when(employeeRepository.save(any(Employee.class))).thenAnswer(invocation -> {
            Employee saved = invocation.getArgument(0);
            saved.setId(1L);
            return saved;
        });

        EmployeeResponse response = employeeService.createEmployee(request);

        ArgumentCaptor<Employee> employeeCaptor = ArgumentCaptor.forClass(Employee.class);
        verify(employeeRepository).save(employeeCaptor.capture());

        Employee captured = employeeCaptor.getValue();
        assertThat(captured.getName()).isEqualTo("Alice Johnson");
        assertThat(captured.getEmail()).isEqualTo("alice.johnson@example.com");
        assertThat(captured.getDepartment()).isEqualTo("Engineering");
        assertThat(captured.getSalary()).isEqualByComparingTo("95000.00");

        assertThat(response.id()).isEqualTo(1L);
        assertThat(response.name()).isEqualTo("Alice Johnson");
        assertThat(response.email()).isEqualTo("alice.johnson@example.com");
        assertThat(response.department()).isEqualTo("Engineering");
        assertThat(response.salary()).isEqualByComparingTo("95000.00");
    }

    @Test
    void createEmployee_shouldThrowDuplicateEmailException_whenEmailAlreadyExists() {
        EmployeeRequest request = new EmployeeRequest(
                "Alice Johnson",
                "alice.johnson@example.com",
                "Engineering",
                new BigDecimal("95000.00")
        );

        when(employeeRepository.existsByEmailIgnoreCase("alice.johnson@example.com")).thenReturn(true);

        assertThatThrownBy(() -> employeeService.createEmployee(request))
                .isInstanceOf(DuplicateEmailException.class)
                .hasMessageContaining("alice.johnson@example.com");

        verify(employeeRepository, never()).save(any(Employee.class));
    }

    @Test
    void getAllEmployees_shouldReturnSortedEmployees() {
        Employee first = createPersistedEmployee(1L, "Alice Johnson", "alice@example.com", "Engineering", "95000.00");
        Employee second = createPersistedEmployee(2L, "Bob Smith", "bob@example.com", "Finance", "82000.00");

        when(employeeRepository.findAll(Sort.by(Sort.Direction.ASC, "id"))).thenReturn(List.of(first, second));

        List<EmployeeResponse> result = employeeService.getAllEmployees();

        assertThat(result).hasSize(2);
        assertThat(result.get(0).id()).isEqualTo(1L);
        assertThat(result.get(0).name()).isEqualTo("Alice Johnson");
        assertThat(result.get(1).id()).isEqualTo(2L);
        assertThat(result.get(1).department()).isEqualTo("Finance");
    }

    @Test
    void getAllEmployees_shouldReturnEmptyList_whenNoEmployeesExist() {
        when(employeeRepository.findAll(Sort.by(Sort.Direction.ASC, "id"))).thenReturn(List.of());

        List<EmployeeResponse> result = employeeService.getAllEmployees();

        assertThat(result).isEmpty();
    }

    @Test
    void getEmployeeById_shouldReturnEmployee_whenFound() {
        Employee employee = createPersistedEmployee(1L, "Alice Johnson", "alice@example.com", "Engineering", "95000.00");
        when(employeeRepository.findById(1L)).thenReturn(Optional.of(employee));

        EmployeeResponse response = employeeService.getEmployeeById(1L);

        assertThat(response.id()).isEqualTo(1L);
        assertThat(response.name()).isEqualTo("Alice Johnson");
        assertThat(response.email()).isEqualTo("alice@example.com");
        assertThat(response.department()).isEqualTo("Engineering");
        assertThat(response.salary()).isEqualByComparingTo("95000.00");
    }

    @Test
    void getEmployeeById_shouldThrowEmployeeNotFoundException_whenMissing() {
        when(employeeRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> employeeService.getEmployeeById(99L))
                .isInstanceOf(EmployeeNotFoundException.class)
                .hasMessage("Employee not found with id: 99");
    }

    @Test
    void updateEmployee_shouldUpdateAndReturnEmployee_whenValid() {
        Employee existing = createPersistedEmployee(1L, "Alice Johnson", "alice@example.com", "Engineering", "95000.00");
        EmployeeRequest updateRequest = new EmployeeRequest(
                "Alice M. Johnson",
                "alice.updated@example.com",
                "Platform Engineering",
                new BigDecimal("105000.00")
        );

        when(employeeRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(employeeRepository.existsByEmailIgnoreCaseAndIdNot("alice.updated@example.com", 1L)).thenReturn(false);
        when(employeeRepository.save(any(Employee.class))).thenAnswer(invocation -> invocation.getArgument(0));

        EmployeeResponse response = employeeService.updateEmployee(1L, updateRequest);

        assertThat(response.id()).isEqualTo(1L);
        assertThat(response.name()).isEqualTo("Alice M. Johnson");
        assertThat(response.email()).isEqualTo("alice.updated@example.com");
        assertThat(response.department()).isEqualTo("Platform Engineering");
        assertThat(response.salary()).isEqualByComparingTo("105000.00");
    }

    @Test
    void updateEmployee_shouldThrowEmployeeNotFoundException_whenMissing() {
        EmployeeRequest updateRequest = new EmployeeRequest(
                "Alice Johnson",
                "alice@example.com",
                "Engineering",
                new BigDecimal("95000.00")
        );

        when(employeeRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> employeeService.updateEmployee(99L, updateRequest))
                .isInstanceOf(EmployeeNotFoundException.class)
                .hasMessage("Employee not found with id: 99");

        verify(employeeRepository, never()).save(any(Employee.class));
    }

    @Test
    void updateEmployee_shouldThrowDuplicateEmailException_whenEmailBelongsToAnotherEmployee() {
        Employee existing = createPersistedEmployee(1L, "Alice Johnson", "alice@example.com", "Engineering", "95000.00");
        EmployeeRequest updateRequest = new EmployeeRequest(
                "Alice Johnson",
                "bob@example.com",
                "Engineering",
                new BigDecimal("95000.00")
        );

        when(employeeRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(employeeRepository.existsByEmailIgnoreCaseAndIdNot("bob@example.com", 1L)).thenReturn(true);

        assertThatThrownBy(() -> employeeService.updateEmployee(1L, updateRequest))
                .isInstanceOf(DuplicateEmailException.class)
                .hasMessageContaining("bob@example.com");

        verify(employeeRepository, never()).save(any(Employee.class));
    }

    @Test
    void deleteEmployee_shouldDeleteEmployee_whenFound() {
        Employee existing = createPersistedEmployee(1L, "Alice Johnson", "alice@example.com", "Engineering", "95000.00");
        when(employeeRepository.findById(1L)).thenReturn(Optional.of(existing));

        DeleteEmployeeResponse response = employeeService.deleteEmployee(1L);

        verify(employeeRepository).delete(existing);
        assertThat(response.id()).isEqualTo(1L);
        assertThat(response.message()).isEqualTo("Employee deleted successfully");
    }

    @Test
    void deleteEmployee_shouldThrowEmployeeNotFoundException_whenMissing() {
        when(employeeRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> employeeService.deleteEmployee(99L))
                .isInstanceOf(EmployeeNotFoundException.class)
                .hasMessage("Employee not found with id: 99");

        verify(employeeRepository, never()).delete(any(Employee.class));
    }

    private Employee createPersistedEmployee(Long id, String name, String email, String department, String salary) {
        Employee employee = new Employee(name, email, department, new BigDecimal(salary));
        employee.setId(id);
        return employee;
    }
}
