package com.example.shiftassignment.controller;

import com.example.shiftassignment.dto.assignment.AssignShiftRequestDto;
import com.example.shiftassignment.dto.assignment.AssignmentResponseDto;
import com.example.shiftassignment.dto.common.ApiResponse;
import com.example.shiftassignment.security.UserPrincipal;
import com.example.shiftassignment.service.AssignmentService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/assignments")
@SecurityRequirement(name = "csrfToken")
public class AssignmentController {
    private final AssignmentService assignmentService;

    public AssignmentController(AssignmentService assignmentService) {
        this.assignmentService = assignmentService;
    }

    @PostMapping
    @PreAuthorize("hasRole('MANAGER')")
    public ResponseEntity<ApiResponse<AssignmentResponseDto>> assign(@Valid @RequestBody AssignShiftRequestDto dto,
                                                                     @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Shift assigned", assignmentService.assign(dto, principal.getId())));
    }

    @GetMapping
    @PreAuthorize("hasRole('MANAGER')")
    public ApiResponse<List<AssignmentResponseDto>> findAll(@RequestParam(required = false) String staffId) {
        return ApiResponse.success("Assignments fetched", assignmentService.findAll(staffId));
    }

    /** The staff id comes from the JWT, so staff can only ever see their own shifts. */
    @GetMapping("/me")
    @PreAuthorize("hasRole('STAFF')")
    public ApiResponse<List<AssignmentResponseDto>> mine(@AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.success("Your shifts fetched", assignmentService.findForStaff(principal.getId()));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('MANAGER')")
    public ApiResponse<String> unassign(@PathVariable String id) {
        assignmentService.unassign(id);
        return ApiResponse.success("Assignment removed", id);
    }
}
