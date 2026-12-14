package com.example.shiftassignment.config;

import com.example.shiftassignment.model.User;
import com.example.shiftassignment.model.enums.Role;
import com.example.shiftassignment.repository.UserRepository;
import java.time.Instant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Creates the MANAGER account from environment variables if that email does not exist yet. */
@Component
public class ManagerSeeder implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(ManagerSeeder.class);

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final String name;
    private final String email;
    private final String password;

    public ManagerSeeder(UserRepository users, PasswordEncoder encoder,
                         @Value("${app.manager.name}") String name,
                         @Value("${app.manager.email}") String email,
                         @Value("${app.manager.password}") String password) {
        this.users = users;
        this.encoder = encoder;
        this.name = name;
        this.email = email.trim().toLowerCase();
        this.password = password;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (email.isBlank() || password.isBlank()) {
            log.warn("MANAGER_EMAIL / MANAGER_PASSWORD not set: no manager account was created");
            return;
        }
        if (password.length() < 8) {
            throw new IllegalStateException("MANAGER_PASSWORD must be at least 8 characters");
        }
        User existing = users.findByEmail(email).orElse(null);
        if (existing != null) {
            if (existing.getRole() != Role.MANAGER) {
                log.warn("MANAGER_EMAIL belongs to a STAFF account; it was not changed. Use another email.");
            }
            return;
        }
        User manager = new User();
        manager.setName(name);
        manager.setEmail(email);
        manager.setPasswordHash(encoder.encode(password));
        manager.setRole(Role.MANAGER);
        manager.setCreatedAt(Instant.now());
        users.save(manager);
        log.info("Manager account created for {}", email);
    }
}
