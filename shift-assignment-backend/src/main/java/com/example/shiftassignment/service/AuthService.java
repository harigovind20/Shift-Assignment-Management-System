package com.example.shiftassignment.service;

import com.example.shiftassignment.dto.auth.LoginRequestDto;
import com.example.shiftassignment.dto.auth.RegisterRequestDto;
import com.example.shiftassignment.exception.ConflictException;
import com.example.shiftassignment.model.User;
import com.example.shiftassignment.model.enums.Role;
import com.example.shiftassignment.repository.UserRepository;
import com.example.shiftassignment.security.UserPrincipal;
import java.time.Instant;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;

    public AuthService(UserRepository users, PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
    }

    public User register(RegisterRequestDto dto) {
        String email = dto.email().trim().toLowerCase();
        if (users.existsByEmail(email)) {
            throw new ConflictException("Email is already registered");
        }
        User user = new User();
        user.setName(dto.name().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(dto.password()));
        user.setRole(Role.STAFF);
        user.setCreatedAt(Instant.now());
        return users.save(user);
    }

    public UserPrincipal login(LoginRequestDto dto) {
        return (UserPrincipal) authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(dto.email(), dto.password())).getPrincipal();
    }
}
