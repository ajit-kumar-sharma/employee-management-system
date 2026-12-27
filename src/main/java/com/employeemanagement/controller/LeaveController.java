package com.employeemanagement.controller;

import com.employeemanagement.dto.leave.LeaveCreateRequest;
import com.employeemanagement.dto.leave.LeaveResponse;
import com.employeemanagement.dto.leave.LeaveReviewRequest;
import com.employeemanagement.entity.UserAccount;
import com.employeemanagement.service.LeaveService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leaves")
public class LeaveController {

    private final LeaveService leaveService;

    public LeaveController(LeaveService leaveService) {
        this.leaveService = leaveService;
    }

    @PostMapping
    public ResponseEntity<LeaveResponse> create(
            @Valid @RequestBody LeaveCreateRequest request,
            @AuthenticationPrincipal UserAccount user) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(leaveService.create(request, user));
    }

    @GetMapping
    public ResponseEntity<List<LeaveResponse>> list(
            @AuthenticationPrincipal UserAccount user) {
        return ResponseEntity.ok(leaveService.list(user));
    }

    @GetMapping("/{id}")
    public ResponseEntity<LeaveResponse> get(
            @PathVariable Long id,
            @AuthenticationPrincipal UserAccount user) {
        return ResponseEntity.ok(leaveService.get(id, user));
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<LeaveResponse> approve(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) LeaveReviewRequest request,
            @AuthenticationPrincipal UserAccount user) {
        return ResponseEntity.ok(leaveService.approve(id, request, user));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<LeaveResponse> reject(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) LeaveReviewRequest request,
            @AuthenticationPrincipal UserAccount user) {
        return ResponseEntity.ok(leaveService.reject(id, request, user));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<LeaveResponse> cancel(
            @PathVariable Long id,
            @AuthenticationPrincipal UserAccount user) {
        return ResponseEntity.ok(leaveService.cancel(id, user));
    }
}
