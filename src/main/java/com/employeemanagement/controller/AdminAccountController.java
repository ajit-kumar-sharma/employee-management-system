
package com.employeemanagement.controller;

import com.employeemanagement.dto.admin.CreateEmployeeAccountRequest;
import com.employeemanagement.service.AdminAccountService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/accounts")
@PreAuthorize("hasRole('ADMIN')")
public class AdminAccountController {

    private final AdminAccountService accountService;

    public AdminAccountController(AdminAccountService accountService) {
        this.accountService = accountService;
    }

    @PostMapping
    public ResponseEntity<AdminAccountService.AccountCreatedResponse>
    createAccount(@Valid @RequestBody CreateEmployeeAccountRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(accountService.createAccount(request));
    }
}
