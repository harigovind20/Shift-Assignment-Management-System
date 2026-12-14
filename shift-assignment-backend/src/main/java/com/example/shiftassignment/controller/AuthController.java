package com.example.shiftassignment.controller;

import com.example.shiftassignment.dto.auth.LoginRequestDto;
import com.example.shiftassignment.dto.auth.LoginResponseDto;
import com.example.shiftassignment.dto.auth.RegisterRequestDto;
import com.example.shiftassignment.dto.common.ApiResponse;
import com.example.shiftassignment.dto.user.UserResponseDto;
import com.example.shiftassignment.mapper.DtoMapper;
import com.example.shiftassignment.security.JwtAuthenticationFilter;
import com.example.shiftassignment.security.JwtService;
import com.example.shiftassignment.security.UserPrincipal;
import com.example.shiftassignment.service.AuthService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import java.time.Duration;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@SecurityRequirement(name = "csrfToken")
public class AuthController {
    private final AuthService authService;
    private final JwtService jwtService;
    private final boolean secureCookie;
    private final String sameSite;

    public AuthController(AuthService authService, JwtService jwtService,
                          @Value("${app.cookie.secure}") boolean secureCookie,
                          @Value("${app.cookie.same-site}") String sameSite) {
        this.authService = authService;
        this.jwtService = jwtService;
        this.secureCookie = secureCookie;
        this.sameSite = sameSite;
    }

    /** Call once first: sets the XSRF-TOKEN cookie and returns the value for the X-XSRF-TOKEN header. */
    @GetMapping("/csrf")
    public Map<String, String> csrf(CsrfToken token) {
        return Map.of("headerName", token.getHeaderName(), "token", token.getToken());
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<UserResponseDto>> register(@Valid @RequestBody RegisterRequestDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Registration successful", DtoMapper.user(authService.register(dto))));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponseDto>> login(@Valid @RequestBody LoginRequestDto dto) {
        UserPrincipal principal = authService.login(dto);
        ResponseCookie cookie = accessTokenCookie(jwtService.generateToken(principal),
                Duration.ofMillis(jwtService.getExpirationMs()));
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(ApiResponse.success("Login successful",
                        new LoginResponseDto(DtoMapper.user(principal.getUser()))));
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<String>> logout() {
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, accessTokenCookie("", Duration.ZERO).toString())
                .body(ApiResponse.success("Logged out", "Access cookie cleared"));
    }

    private ResponseCookie accessTokenCookie(String value, Duration maxAge) {
        return ResponseCookie.from(JwtAuthenticationFilter.ACCESS_TOKEN_COOKIE, value)
                .httpOnly(true)
                .secure(secureCookie)
                .sameSite(sameSite)
                .path("/")
                .maxAge(maxAge)
                .build();
    }
}
