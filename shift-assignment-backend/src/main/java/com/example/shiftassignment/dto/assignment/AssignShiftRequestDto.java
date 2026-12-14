package com.example.shiftassignment.dto.assignment;

import jakarta.validation.constraints.NotBlank;

public record AssignShiftRequestDto(@NotBlank String shiftId, @NotBlank String staffId) {
}
