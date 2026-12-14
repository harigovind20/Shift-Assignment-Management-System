package com.example.shiftassignment.model;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * "staff_schedules" collection: ONE document per staff member (_id = user id) holding all assignments.
 * Keeping them in one document lets MongoDB check for overlap and insert in a single atomic update.
 */
@Data
@NoArgsConstructor
@Document(collection = "staff_schedules")
public class StaffSchedule {
    @Id
    private String staffId;
    private List<Assignment> assignments = new ArrayList<>();

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Assignment {
        @Indexed
        private String assignmentId;
        private String shiftId;
        private Instant startTime;
        private Instant endTime;
        private String assignedBy;
        private Instant assignedAt;
    }
}
