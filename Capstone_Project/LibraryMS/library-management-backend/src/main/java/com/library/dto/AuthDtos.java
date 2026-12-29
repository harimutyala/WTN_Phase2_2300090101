package com.library.dto;

import jakarta.validation.constraints.*;

public final class AuthDtos {
    public static final String PASSWORD_REGEX = "^(?=.*[A-Za-z])(?=.*\\d).{8,64}$";
    public static final String PASSWORD_MESSAGE = "Use 8-64 characters with at least one letter and one number";

    public record RegisterRequest(
            @NotBlank @Size(max = 100) String fullName,
            @NotBlank @Email @Size(max = 150) String email,
            @NotNull @Pattern(regexp = PASSWORD_REGEX, message = PASSWORD_MESSAGE) String password,
            @NotBlank @Size(max = 30) String studentCode,
            @Pattern(regexp = "^$|^[0-9+ -]{7,20}$", message = "Enter a valid phone number") String phone,
            @Size(max = 80) String department) {}

    public record LoginRequest(@NotBlank String email, @NotBlank String password) {}

    public record AuthResponse(String token, UserDtos.UserResponse user) {}

    private AuthDtos() {}
}
