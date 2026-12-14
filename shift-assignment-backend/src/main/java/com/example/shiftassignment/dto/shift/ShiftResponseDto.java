package com.example.shiftassignment.dto.shift;

import java.time.Instant;

public record ShiftResponseDto(String id, String title, Instant startTime, Instant endTime, int assignmentCount) {
}
