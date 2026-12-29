package com.library.dto;

import com.library.entity.RoleName;
import com.library.entity.User;
import jakarta.validation.constraints.*;

import java.time.Instant;

public final class UserDtos {
    /** Deliberately has no password hash. */
    public record UserResponse(Long id, String fullName, String email, RoleName role, String studentCode,
                               String phone, String department, String address, boolean enabled, Instant createdAt) {
        public static UserResponse from(User u) {
            return new UserResponse(u.getId(), u.getFullName(), u.getEmail(), u.roleName(), u.getStudentCode(),
                    u.getPhone(), u.getDepartment(), u.getAddress(), u.isEnabled(), u.getCreatedAt());
        }
    }

    /** Admin creating a librarian, admin or student account. */
    public record CreateUserRequest(
            @NotBlank @Size(max = 100) String fullName,
            @NotBlank @Email @Size(max = 150) String email,
            @NotNull @Pattern(regexp = AuthDtos.PASSWORD_REGEX, message = AuthDtos.PASSWORD_MESSAGE) String password,
            @NotNull RoleName role,
            @Size(max = 30) String studentCode,
            @Pattern(regexp = "^$|^[0-9+ -]{7,20}$", message = "Enter a valid phone number") String phone,
            @Size(max = 80) String department) {}

    public record UpdateUserRequest(
            @NotBlank @Size(max = 100) String fullName,
            @Pattern(regexp = "^$|^[0-9+ -]{7,20}$", message = "Enter a valid phone number") String phone,
            @Size(max = 80) String department,
            @Size(max = 255) String address,
            Boolean enabled) {}

    public record ChangePasswordRequest(
            @NotBlank String currentPassword,
            @NotNull @Pattern(regexp = AuthDtos.PASSWORD_REGEX, message = AuthDtos.PASSWORD_MESSAGE) String newPassword) {}

    private UserDtos() {}
}
