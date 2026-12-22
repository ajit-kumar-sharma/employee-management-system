# Employee Management System

A production-grade RESTful Employee Management System built with **Java 21**, **Spring Boot**, **Maven**, **Spring Data JPA**, **Hibernate**, and **PostgreSQL**.

---

## Project Overview

This service provides a clean layered backend API supporting the five core Employee Management operations:

1. Add an employee
2. View all employees
3. Search an employee by ID
4. Update employee details
5. Delete an employee

Key production qualities included:
- Strict layered separation (`entity`, `repository`, `dto`, `service`, `controller`, `exception`)
- Immutable Java 21 `record` DTOs decoupled from JPA entities
- Jakarta Bean Validation on request payloads and JPA constraints
- Centralized `@RestControllerAdvice` global exception handling with consistent JSON error responses
- Case-insensitive email normalization and uniqueness validation
- Environment-based PostgreSQL configuration with zero hardcoded credentials
- Unit, repository, controller slice, and end-to-end integration tests

---

## Technology Stack

- **Language:** Java 21
- **Framework:** Spring Boot 3.4.1 (Spring Web, Spring Data JPA, Spring Validation)
- **Build Tool:** Maven
- **ORM:** Hibernate
- **Database (Runtime):** PostgreSQL
- **Database (Automated Tests):** H2 (PostgreSQL compatibility mode)
- **Testing:** JUnit 5, Mockito, Spring MockMvc, AssertJ

---

## Project Structure

```text
employee-management-system/
├── .gitignore
├── pom.xml
├── README.md
└── src/
    ├── main/
    │   ├── java/com/employeemanagement/
    │   │   ├── EmployeeManagementApplication.java
    │   │   ├── controller/
    │   │   │   └── EmployeeController.java
    │   │   ├── dto/
    │   │   │   ├── DeleteEmployeeResponse.java
    │   │   │   ├── EmployeeRequest.java
    │   │   │   └── EmployeeResponse.java
    │   │   ├── entity/
    │   │   │   └── Employee.java
    │   │   ├── exception/
    │   │   │   ├── DuplicateEmailException.java
    │   │   │   ├── EmployeeNotFoundException.java
    │   │   │   ├── ErrorResponse.java
    │   │   │   └── GlobalExceptionHandler.java
    │   │   ├── repository/
    │   │   │   └── EmployeeRepository.java
    │   │   └── service/
    │   │       ├── EmployeeService.java
    │   │       └── impl/
    │   │           └── EmployeeServiceImpl.java
    │   └── resources/
    │       └── application.yml
    └── test/
        ├── java/com/employeemanagement/
        │   ├── EmployeeManagementApplicationTests.java
        │   ├── controller/
        │   │   └── EmployeeControllerTest.java
        │   ├── integration/
        │   │   └── EmployeeIntegrationTest.java
        │   ├── repository/
        │   │   └── EmployeeRepositoryTest.java
        │   └── service/
        │       └── EmployeeServiceImplTest.java
        └── resources/
            └── application-test.yml
```

---

## Database Configuration

The application uses **PostgreSQL** in `src/main/resources/application.yml` configured via environment variables. No database password is hardcoded; `DB_PASSWORD` is mandatory at startup.

| Environment Variable | Description | Default |
| :--- | :--- | :--- |
| `DB_URL` | PostgreSQL JDBC URL | `jdbc:postgresql://localhost:5432/employee_management` |
| `DB_USERNAME` | PostgreSQL username | `postgres` |
| `DB_PASSWORD` | PostgreSQL password | *(Required, no default)* |
| `DB_DDL_AUTO` | Hibernate schema DDL mode (`update`, `validate`, etc.) | `update` |
| `DB_POOL_MAX_SIZE` | HikariCP maximum connection pool size | `10` |
| `DB_POOL_MIN_IDLE` | HikariCP minimum idle connections | `2` |
| `SERVER_PORT` | HTTP server port | `8080` |
| `LOG_LEVEL` | Application log level | `INFO` |
| `SQL_LOG_LEVEL` | Hibernate SQL log level | `WARN` |

### PostgreSQL Setup Example

Create the database in PostgreSQL:

```sql
CREATE DATABASE employee_management;
```

---

## How to Run the Application

### Prerequisites

- Java 21 JDK
- Maven 3.9+
- Running PostgreSQL instance

### 1. Export Environment Variables

**Linux / macOS / WSL:**

```bash
export DB_URL=jdbc:postgresql://localhost:5432/employee_management
export DB_USERNAME=postgres
export DB_PASSWORD=your_secure_password
```

**Windows PowerShell:**

```powershell
$env:DB_URL = "jdbc:postgresql://localhost:5432/employee_management"
$env:DB_USERNAME = "postgres"
$env:DB_PASSWORD = "your_secure_password"
```

### 2. Build and Run

```bash
mvn spring-boot:run
```

Or build an executable JAR and run it:

```bash
mvn clean package -DskipTests
java -jar target/employee-management-system-1.0.0.jar
```

The API will be available at `http://localhost:8080/api/employees`.

---

## API Endpoints

Base path: `/api/employees`

### 1. Add Employee
- **Endpoint:** `POST /api/employees`
- **Status:** `201 Created` (includes `Location` header)

**Request Body:**
```json
{
  "name": "Alice Johnson",
  "email": "alice.johnson@example.com",
  "department": "Engineering",
  "salary": 95000.00
}
```

**Response (`201 Created`):**
```json
{
  "id": 1,
  "name": "Alice Johnson",
  "email": "alice.johnson@example.com",
  "department": "Engineering",
  "salary": 95000.00
}
```

### 2. View All Employees
- **Endpoint:** `GET /api/employees`
- **Status:** `200 OK`

**Response (`200 OK`):**
```json
[
  {
    "id": 1,
    "name": "Alice Johnson",
    "email": "alice.johnson@example.com",
    "department": "Engineering",
    "salary": 95000.00
  }
]
```

### 3. Search Employee by ID
- **Endpoint:** `GET /api/employees/{id}`
- **Status:** `200 OK`

**Response (`200 OK`):**
```json
{
  "id": 1,
  "name": "Alice Johnson",
  "email": "alice.johnson@example.com",
  "department": "Engineering",
  "salary": 95000.00
}
```

### 4. Update Employee Details
- **Endpoint:** `PUT /api/employees/{id}`
- **Status:** `200 OK`

**Request Body:**
```json
{
  "name": "Alice M. Johnson",
  "email": "alice.johnson@example.com",
  "department": "Platform Engineering",
  "salary": 110000.00
}
```

**Response (`200 OK`):**
```json
{
  "id": 1,
  "name": "Alice M. Johnson",
  "email": "alice.johnson@example.com",
  "department": "Platform Engineering",
  "salary": 110000.00
}
```

### 5. Delete Employee
- **Endpoint:** `DELETE /api/employees/{id}`
- **Status:** `200 OK`

**Response (`200 OK`):**
```json
{
  "id": 1,
  "message": "Employee deleted successfully"
}
```

### Error Responses

**Validation Error (`400 Bad Request`):**
```json
{
  "timestamp": "2026-12-21T05:30:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed for one or more fields",
  "path": "/api/employees",
  "validationErrors": {
    "email": "Email must be a valid email address",
    "salary": "Salary must be greater than zero"
  }
}
```

**Employee Not Found (`404 Not Found`):**
```json
{
  "timestamp": "2026-12-21T05:30:00Z",
  "status": 404,
  "error": "Not Found",
  "message": "Employee not found with id: 99",
  "path": "/api/employees/99"
}
```

**Duplicate Email (`409 Conflict`):**
```json
{
  "timestamp": "2026-12-21T05:30:00Z",
  "status": 409,
  "error": "Conflict",
  "message": "An employee with email 'alice.johnson@example.com' already exists",
  "path": "/api/employees"
}
```

---

## How to Run Tests

Automated tests run against an in-memory **H2** database configured in PostgreSQL compatibility mode (`src/test/resources/application-test.yml`), so no external PostgreSQL server is needed to run the test suite:

```bash
mvn clean test
```

The test suite includes:
- `EmployeeServiceImplTest` — JUnit 5 + Mockito unit tests for service business logic
- `EmployeeControllerTest` — `@WebMvcTest` controller slice tests for endpoints, HTTP statuses, and validation
- `EmployeeRepositoryTest` — `@DataJpaTest` persistence and unique constraint tests
- `EmployeeIntegrationTest` — Full `@SpringBootTest` + `MockMvc` end-to-end API tests
- `EmployeeManagementApplicationTests` — Spring context verification
