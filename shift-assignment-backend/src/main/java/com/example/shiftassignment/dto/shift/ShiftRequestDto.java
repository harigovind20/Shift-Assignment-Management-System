package com.example.shiftassignment.dto.shift;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;

/** Times are ISO-8601 with an offset, e.g. 2026-12-15T09:00:00+05:30. */
public record ShiftRequestDto(
        @NotBlank @Size(max = 100) String title,
        @NotNull Instant startTime,
        @NotNull Instant endTime) {
}
