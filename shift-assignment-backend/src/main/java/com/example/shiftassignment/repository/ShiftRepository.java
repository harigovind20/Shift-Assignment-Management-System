package com.example.shiftassignment.repository;

import com.example.shiftassignment.model.Shift;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ShiftRepository extends MongoRepository<Shift, String> {
}
