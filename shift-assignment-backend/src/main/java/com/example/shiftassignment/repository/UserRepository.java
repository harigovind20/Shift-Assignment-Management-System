package com.example.shiftassignment.repository;

import com.example.shiftassignment.model.User;
import com.example.shiftassignment.model.enums.Role;
import java.util.List;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    List<User> findByRoleOrderByNameAsc(Role role);
}
