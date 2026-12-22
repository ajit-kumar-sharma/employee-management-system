package com.employeemanagement.repository;

import com.employeemanagement.entity.Employee;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@DataJpaTest
@ActiveProfiles("test")
class EmployeeRepositoryTest {

    @Autowired
    private EmployeeRepository employeeRepository;

    @Test
    void save_shouldPersistEmployeeWithGeneratedId() {
        Employee employee = new Employee(
                "Alice Johnson",
                "alice@example.com",
                "Engineering",
                new BigDecimal("95000.00")
        );

        Employee saved = employeeRepository.saveAndFlush(employee);

        assertThat(saved.getId()).isNotNull();
        assertThat(saved.getName()).isEqualTo("Alice Johnson");
        assertThat(saved.getEmail()).isEqualTo("alice@example.com");
    }

    @Test
    void existsByEmailIgnoreCase_shouldMatchRegardlessOfCase() {
        employeeRepository.saveAndFlush(new Employee(
                "Alice Johnson",
                "alice@example.com",
                "Engineering",
                new BigDecimal("95000.00")
        ));

        assertThat(employeeRepository.existsByEmailIgnoreCase("ALICE@EXAMPLE.COM")).isTrue();
        assertThat(employeeRepository.existsByEmailIgnoreCase("bob@example.com")).isFalse();
    }

    @Test
    void existsByEmailIgnoreCaseAndIdNot_shouldDistinguishOwnerFromOtherEmployees() {
        Employee alice = employeeRepository.saveAndFlush(new Employee(
                "Alice Johnson",
                "alice@example.com",
                "Engineering",
                new BigDecimal("95000.00")
        ));
        Employee bob = employeeRepository.saveAndFlush(new Employee(
                "Bob Smith",
                "bob@example.com",
                "Finance",
                new BigDecimal("82000.00")
        ));

        assertThat(employeeRepository.existsByEmailIgnoreCaseAndIdNot("alice@example.com", alice.getId())).isFalse();
        assertThat(employeeRepository.existsByEmailIgnoreCaseAndIdNot("ALICE@example.com", bob.getId())).isTrue();
    }

    @Test
    void save_shouldEnforceUniqueEmailConstraint() {
        employeeRepository.saveAndFlush(new Employee(
                "Alice Johnson",
                "alice@example.com",
                "Engineering",
                new BigDecimal("95000.00")
        ));

        Employee duplicate = new Employee(
                "Alice Duplicate",
                "alice@example.com",
                "Operations",
                new BigDecimal("70000.00")
        );

        assertThatThrownBy(() -> employeeRepository.saveAndFlush(duplicate))
                .isInstanceOf(DataIntegrityViolationException.class);
    }
}
