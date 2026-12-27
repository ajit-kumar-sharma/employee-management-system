package com.employeemanagement.controller;

import com.employeemanagement.dto.DeleteEmployeeResponse;
import com.employeemanagement.dto.EmployeeRequest;
import com.employeemanagement.dto.EmployeeResponse;
import com.employeemanagement.exception.DuplicateEmailException;
import com.employeemanagement.exception.EmployeeNotFoundException;
import com.employeemanagement.exception.GlobalExceptionHandler;
import com.employeemanagement.service.EmployeeService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.List;

import static org.hamcrest.Matchers.endsWith;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import com.employeemanagement.security.JwtAuthenticationFilter;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;

@WebMvcTest(EmployeeController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(GlobalExceptionHandler.class)
class EmployeeControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private EmployeeService employeeService;

    @MockitoBean
    private JwtAuthenticationFilter jwtAuthenticationFilter;

    @Test
    void createEmployee_shouldReturn201Created() throws Exception {
        EmployeeRequest request = new EmployeeRequest(
                "Alice Johnson",
                "alice@example.com",
                "Engineering",
                new BigDecimal("95000.00")
        );
        EmployeeResponse response = new EmployeeResponse(
                1L,
                "Alice Johnson",
                "alice@example.com",
                "Engineering",
                new BigDecimal("95000.00")
        );

        when(employeeService.createEmployee(any(EmployeeRequest.class))).thenReturn(response);

        mockMvc.perform(post("/api/employees")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", endsWith("/api/employees/1")))
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.name").value("Alice Johnson"))
                .andExpect(jsonPath("$.email").value("alice@example.com"))
                .andExpect(jsonPath("$.department").value("Engineering"))
                .andExpect(jsonPath("$.salary").value(95000.00));
    }


    @Test
    void createEmployee_shouldReturn400BadRequest_whenValidationFails() throws Exception {
        String invalidPayload = """
                {
                  "name": "",
                  "email": "not-an-email",
                  "department": " ",
                  "salary": -500
                }
                """;

        mockMvc.perform(post("/api/employees")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidPayload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Validation failed for one or more fields"))
                .andExpect(jsonPath("$.validationErrors.name").exists())
                .andExpect(jsonPath("$.validationErrors.email").exists())
                .andExpect(jsonPath("$.validationErrors.department").exists())
                .andExpect(jsonPath("$.validationErrors.salary").exists());
    }

    @Test
    void createEmployee_shouldReturn400BadRequest_whenJsonIsMalformed() throws Exception {
        mockMvc.perform(post("/api/employees")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{invalid-json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Malformed JSON request or invalid field value"));
    }

    @Test
    void createEmployee_shouldReturn409Conflict_whenEmailAlreadyExists() throws Exception {
        EmployeeRequest request = new EmployeeRequest(
                "Alice Johnson",
                "alice@example.com",
                "Engineering",
                new BigDecimal("95000.00")
        );

        when(employeeService.createEmployee(any(EmployeeRequest.class)))
                .thenThrow(new DuplicateEmailException("alice@example.com"));

        mockMvc.perform(post("/api/employees")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.message").value("An employee with email 'alice@example.com' already exists"));
    }

    @Test
    void getAllEmployees_shouldReturn200Ok() throws Exception {
        List<EmployeeResponse> employees = List.of(
                new EmployeeResponse(1L, "Alice Johnson", "alice@example.com", "Engineering", new BigDecimal("95000.00")),
                new EmployeeResponse(2L, "Bob Smith", "bob@example.com", "Finance", new BigDecimal("82000.00"))
        );

        when(employeeService.getAllEmployees()).thenReturn(employees);

        mockMvc.perform(get("/api/employees"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].name").value("Alice Johnson"))
                .andExpect(jsonPath("$[1].department").value("Finance"));
    }

    @Test
    void getEmployeeById_shouldReturn200Ok_whenFound() throws Exception {
        EmployeeResponse response = new EmployeeResponse(
                1L,
                "Alice Johnson",
                "alice@example.com",
                "Engineering",
                new BigDecimal("95000.00")
        );

        when(employeeService.getEmployeeById(1L)).thenReturn(response);

        mockMvc.perform(get("/api/employees/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.email").value("alice@example.com"));
    }

    @Test
    void getEmployeeById_shouldReturn404NotFound_whenMissing() throws Exception {
        when(employeeService.getEmployeeById(99L)).thenThrow(new EmployeeNotFoundException(99L));

        mockMvc.perform(get("/api/employees/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("Employee not found with id: 99"))
                .andExpect(jsonPath("$.path").value("/api/employees/99"));
    }

    @Test
    void getEmployeeById_shouldReturn400BadRequest_whenIdIsNotNumeric() throws Exception {
        mockMvc.perform(get("/api/employees/abc"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Invalid value 'abc' for parameter 'id'"));
    }

    @Test
    void updateEmployee_shouldReturn200Ok_whenValid() throws Exception {
        EmployeeRequest request = new EmployeeRequest(
                "Alice M. Johnson",
                "alice@example.com",
                "Platform Engineering",
                new BigDecimal("105000.00")
        );
        EmployeeResponse response = new EmployeeResponse(
                1L,
                "Alice M. Johnson",
                "alice@example.com",
                "Platform Engineering",
                new BigDecimal("105000.00")
        );

        when(employeeService.updateEmployee(eq(1L), any(EmployeeRequest.class))).thenReturn(response);

        mockMvc.perform(put("/api/employees/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Alice M. Johnson"))
                .andExpect(jsonPath("$.department").value("Platform Engineering"))
                .andExpect(jsonPath("$.salary").value(105000.00));
    }

    @Test
    void updateEmployee_shouldReturn404NotFound_whenMissing() throws Exception {
        EmployeeRequest request = new EmployeeRequest(
                "Alice M. Johnson",
                "alice@example.com",
                "Platform Engineering",
                new BigDecimal("105000.00")
        );

        when(employeeService.updateEmployee(eq(99L), any(EmployeeRequest.class)))
                .thenThrow(new EmployeeNotFoundException(99L));

        mockMvc.perform(put("/api/employees/99")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("Employee not found with id: 99"));
    }

    @Test
    void updateEmployee_shouldReturn409Conflict_whenEmailConflicts() throws Exception {
        EmployeeRequest request = new EmployeeRequest(
                "Alice Johnson",
                "bob@example.com",
                "Engineering",
                new BigDecimal("95000.00")
        );

        when(employeeService.updateEmployee(eq(1L), any(EmployeeRequest.class)))
                .thenThrow(new DuplicateEmailException("bob@example.com"));

        mockMvc.perform(put("/api/employees/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));
    }

    @Test
    void deleteEmployee_shouldReturn200Ok_whenFound() throws Exception {
        when(employeeService.deleteEmployee(1L))
                .thenReturn(new DeleteEmployeeResponse(1L, "Employee deleted successfully"));

        mockMvc.perform(delete("/api/employees/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.message").value("Employee deleted successfully"));
    }

    @Test
    void deleteEmployee_shouldReturn404NotFound_whenMissing() throws Exception {
        when(employeeService.deleteEmployee(99L)).thenThrow(new EmployeeNotFoundException(99L));

        mockMvc.perform(delete("/api/employees/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("Employee not found with id: 99"));
    }
}
