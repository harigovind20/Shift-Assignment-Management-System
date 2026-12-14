package com.example.shiftassignment.controller;

import com.example.shiftassignment.dto.common.ApiResponse;
import com.example.shiftassignment.dto.shift.ShiftRequestDto;
import com.example.shiftassignment.dto.shift.ShiftResponseDto;
import com.example.shiftassignment.security.UserPrincipal;
import com.example.shiftassignment.service.ShiftService;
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
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/shifts")
@PreAuthorize("hasRole('MANAGER')")
@SecurityRequirement(name = "csrfToken")
public class ShiftController {
    private final ShiftService shiftService;

    public ShiftController(ShiftService shiftService) {
        this.shiftService = shiftService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ShiftResponseDto>> create(@Valid @RequestBody ShiftRequestDto dto,
                                                                @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Shift created", shiftService.create(dto, principal.getId())));
    }

    @GetMapping
    public ApiResponse<List<ShiftResponseDto>> findAll() {
        return ApiResponse.success("Shifts fetched", shiftService.findAll());
    }

    @GetMapping("/{id}")
    public ApiResponse<ShiftResponseDto> findById(@PathVariable String id) {
        return ApiResponse.success("Shift fetched", shiftService.findById(id));
    }

    @PutMapping("/{id}")
    public ApiResponse<ShiftResponseDto> update(@PathVariable String id, @Valid @RequestBody ShiftRequestDto dto) {
        return ApiResponse.success("Shift updated", shiftService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<String> delete(@PathVariable String id) {
        shiftService.delete(id);
        return ApiResponse.success("Shift deleted", id);
    }
}
