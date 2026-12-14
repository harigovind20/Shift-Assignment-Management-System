package com.example.shiftassignment.dto.user;

import com.example.shiftassignment.model.enums.Role;

public record UserResponseDto(String id, String name, String email, Role role) {
}
