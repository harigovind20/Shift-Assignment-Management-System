package com.example.shiftassignment.model;

import java.time.Instant;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

/** "shifts" collection. */
@Data
@NoArgsConstructor
@Document(collection = "shifts")
public class Shift {
    @Id
    private String id;
    private String title;
    private Instant startTime;
    private Instant endTime;
    /** How many staff hold this shift. While above 0 the shift cannot be edited or deleted. */
    private int assignmentCount;
    private String createdBy;
    private Instant createdAt;
    private Instant updatedAt;
}
