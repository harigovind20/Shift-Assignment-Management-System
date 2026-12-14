package com.example.shiftassignment.controller;

import com.example.shiftassignment.dto.common.ApiResponse;
import com.example.shiftassignment.dto.user.UserResponseDto;
import com.example.shiftassignment.mapper.DtoMapper;
import com.example.shiftassignment.model.enums.Role;
import com.example.shiftassignment.repository.UserRepository;
import com.example.shiftassignment.security.UserPrincipal;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController {
    private final UserRepository users;

    public UserController(UserRepository users) {
        this.users = users;
    }

    @GetMapping("/me")
    public ApiResponse<UserResponseDto> me(@AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.success("Profile fetched", DtoMapper.user(principal.getUser()));
    }

    /** For the manager's "assign shift" screen. */
    @GetMapping("/staff")
    @PreAuthorize("hasRole('MANAGER')")
    public ApiResponse<List<UserResponseDto>> staff() {
        return ApiResponse.success("Staff fetched",
                users.findByRoleOrderByNameAsc(Role.STAFF).stream().map(DtoMapper::user).toList());
    }
}
