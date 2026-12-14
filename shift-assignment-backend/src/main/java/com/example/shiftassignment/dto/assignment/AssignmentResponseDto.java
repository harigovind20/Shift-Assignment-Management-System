package com.example.shiftassignment.dto.assignment;

import java.time.Instant;

public record AssignmentResponseDto(String id, String shiftId, String shiftTitle, String staffId, String staffName,
                                    Instant startTime, Instant endTime, Instant assignedAt) {
}
