package com.example.shiftassignment.dto.auth;

import com.example.shiftassignment.dto.user.UserResponseDto;

/** The JWT is NOT in the body - it is sent only in the HttpOnly "accessToken" cookie. */
public record LoginResponseDto(UserResponseDto user) {
}
