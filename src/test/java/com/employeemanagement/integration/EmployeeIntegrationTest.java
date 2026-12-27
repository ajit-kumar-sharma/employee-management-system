package com.employeemanagement.integration;

import com.employeemanagement.dto.EmployeeRequest;
import com.employeemanagement.repository.EmployeeRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import org.springframework.security.test.context.support.WithMockUser;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@WithMockUser
class EmployeeIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private EmployeeRepository employeeRepository;

    @BeforeEach
    void setUp() {
        employeeRepository.deleteAll();
    }

    @Test
    void fullEmployeeCrudLifecycle_shouldSucceedEndToEnd() throws Exception {
        EmployeeRequest createRequest = new EmployeeRequest(
                "Alice Johnson",
                "Alice.Johnson@Example.com",
                "Engineering",
                new BigDecimal("95000.00")
        );

        MvcResult createResult = mockMvc.perform(post("/api/employees")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.name").value("Alice Johnson"))
                .andExpect(jsonPath("$.email").value("alice.johnson@example.com"))
                .andExpect(jsonPath("$.department").value("Engineering"))
                .andExpect(jsonPath("$.salary").value(95000.00))
                .andReturn();

        JsonNode createdJson = objectMapper.readTree(createResult.getResponse().getContentAsString());
        long employeeId = createdJson.get("id").asLong();
        assertThat(createResult.getResponse().getHeader("Location")).endsWith("/api/employees/" + employeeId);

        mockMvc.perform(get("/api/employees"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(employeeId));

        mockMvc.perform(get("/api/employees/{id}", employeeId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(employeeId))
                .andExpect(jsonPath("$.email").value("alice.johnson@example.com"));

        EmployeeRequest updateRequest = new EmployeeRequest(
                "Alice M. Johnson",
                "alice.johnson@example.com",
                "Platform Engineering",
                new BigDecimal("110000.00")
        );

        mockMvc.perform(put("/api/employees/{id}", employeeId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(employeeId))
                .andExpect(jsonPath("$.name").value("Alice M. Johnson"))
                .andExpect(jsonPath("$.department").value("Platform Engineering"))
                .andExpect(jsonPath("$.salary").value(110000.00));

        mockMvc.perform(get("/api/employees/{id}", employeeId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Alice M. Johnson"))
                .andExpect(jsonPath("$.department").value("Platform Engineering"))
                .andExpect(jsonPath("$.salary").value(110000.00));

        mockMvc.perform(delete("/api/employees/{id}", employeeId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(employeeId))
                .andExpect(jsonPath("$.message").value("Employee deleted successfully"));

        mockMvc.perform(get("/api/employees/{id}", employeeId))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("Employee not found with id: " + employeeId));
    }

    @Test
    void createEmployee_shouldReturn409Conflict_whenDuplicateEmailProvided() throws Exception {
        EmployeeRequest first = new EmployeeRequest(
                "Alice Johnson",
                "alice@example.com",
                "Engineering",
                new BigDecimal("95000.00")
        );
        EmployeeRequest duplicate = new EmployeeRequest(
                "Alice Clone",
                "ALICE@EXAMPLE.COM",
                "Operations",
                new BigDecimal("80000.00")
        );

        mockMvc.perform(post("/api/employees")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(first)))
                .andExpect(status().isCreated())
                .andExpect(header().exists("Location"));

        mockMvc.perform(post("/api/employees")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(duplicate)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.message").value("An employee with email 'alice@example.com' already exists"));
    }

    @Test
    void updateEmployee_shouldReturn409Conflict_whenEmailConflictsWithAnotherEmployee() throws Exception {
        EmployeeRequest aliceRequest = new EmployeeRequest(
                "Alice Johnson",
                "alice@example.com",
                "Engineering",
                new BigDecimal("95000.00")
        );
        EmployeeRequest bobRequest = new EmployeeRequest(
                "Bob Smith",
                "bob@example.com",
                "Finance",
                new BigDecimal("85000.00")
        );

        mockMvc.perform(post("/api/employees")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(aliceRequest)))
                .andExpect(status().isCreated());

        MvcResult bobResult = mockMvc.perform(post("/api/employees")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(bobRequest)))
                .andExpect(status().isCreated())
                .andReturn();

        long bobId = objectMapper.readTree(bobResult.getResponse().getContentAsString()).get("id").asLong();

        EmployeeRequest conflictingUpdate = new EmployeeRequest(
                "Bob Smith",
                "alice@example.com",
                "Finance",
                new BigDecimal("85000.00")
        );

        mockMvc.perform(put("/api/employees/{id}", bobId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(conflictingUpdate)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));
    }

    @Test
    void createEmployee_shouldReturn400BadRequest_whenRequestIsInvalid() throws Exception {
        String invalidPayload = """
                {
                  "name": "A",
                  "email": "invalid-email",
                  "department": "",
                  "salary": 0
                }
                """;

        mockMvc.perform(post("/api/employees")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidPayload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.validationErrors.name").exists())
                .andExpect(jsonPath("$.validationErrors.email").exists())
                .andExpect(jsonPath("$.validationErrors.department").exists())
                .andExpect(jsonPath("$.validationErrors.salary").exists());

        assertThat(employeeRepository.count()).isZero();
    }

    @Test
    void operationsOnNonExistentEmployee_shouldReturn404NotFound() throws Exception {
        long missingId = 9999L;
        EmployeeRequest updateRequest = new EmployeeRequest(
                "Ghost Employee",
                "ghost@example.com",
                "Engineering",
                new BigDecimal("70000.00")
        );

        mockMvc.perform(get("/api/employees/{id}", missingId))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("Employee not found with id: 9999"));

        mockMvc.perform(put("/api/employees/{id}", missingId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateRequest)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("Employee not found with id: 9999"));

        mockMvc.perform(delete("/api/employees/{id}", missingId))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("Employee not found with id: 9999"));
    }
}
