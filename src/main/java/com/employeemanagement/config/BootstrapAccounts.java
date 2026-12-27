package com.employeemanagement.config;

import com.employeemanagement.entity.*;
import com.employeemanagement.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.context.annotation.Profile;

@Configuration
@Profile("!test")
public class BootstrapAccounts {

    @Bean
    CommandLineRunner createInitialAccounts(
            UserAccountRepository users,
            EmployeeRepository employees,
            PasswordEncoder encoder,
            @Value("${BOOTSTRAP_ADMIN_EMAIL:}") String adminEmail,
            @Value("${BOOTSTRAP_ADMIN_PASSWORD:}") String adminPassword,
            @Value("${BOOTSTRAP_MANAGER_EMAIL:}") String managerEmail,
            @Value("${BOOTSTRAP_MANAGER_PASSWORD:}") String managerPassword) {

        return args -> {
            if (adminEmail.isBlank() || adminPassword.isBlank()
                    || managerEmail.isBlank() || managerPassword.isBlank()) {
                throw new IllegalStateException(
                        "Bootstrap account environment variables are required.");
            }

            if (!users.existsByEmailIgnoreCase(adminEmail)) {
                users.save(new UserAccount(
                        adminEmail, encoder.encode(adminPassword), Role.ADMIN, null));
                System.out.println("Initial Admin account created.");
            }

            if (!users.existsByEmailIgnoreCase(managerEmail)) {
                Employee manager = employees.findAll().stream()
                        .filter(e -> e.getEmail().equalsIgnoreCase(managerEmail))
                        .findFirst()
                        .orElseThrow(() -> new IllegalStateException(
                                "Manager employee record not found: " + managerEmail));

                users.save(new UserAccount(
                        managerEmail, encoder.encode(managerPassword),
                        Role.MANAGER, manager));
                System.out.println("Initial Manager account created.");
            }
        };
    }
}
