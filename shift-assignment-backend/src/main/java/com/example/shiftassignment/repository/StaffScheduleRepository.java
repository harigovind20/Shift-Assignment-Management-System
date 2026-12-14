package com.example.shiftassignment.repository;

import com.example.shiftassignment.model.StaffSchedule;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

public interface StaffScheduleRepository extends MongoRepository<StaffSchedule, String> {
    @Query("{ 'assignments.assignmentId': ?0 }")
    Optional<StaffSchedule> findByAssignmentId(String assignmentId);
}
