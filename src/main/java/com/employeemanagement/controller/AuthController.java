package com.employeemanagement.controller;

import com.employeemanagement.dto.auth.LoginRequest;
import com.employeemanagement.dto.auth.LoginResponse;
import com.employeemanagement.entity.UserAccount;
import com.employeemanagement.security.JwtService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthController(
            AuthenticationManager authenticationManager,
            JwtService jwtService) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.email().trim().toLowerCase(),
                        request.password()));

        UserAccount user = (UserAccount) authentication.getPrincipal();
        var employee = user.getEmployee();

        LoginResponse.UserInfo info = new LoginResponse.UserInfo(
                user.getId(),
                user.getEmail(),
                user.getRole().name(),
                employee == null ? null : employee.getId(),
                employee == null ? null : employee.getName(),
                employee == null ? null : employee.getDepartment()
        );

        return ResponseEntity.ok(new LoginResponse(
                jwtService.generateToken(user),
                "Bearer",
                jwtService.getExpirationMs(),
                info
        ));
    }
}
