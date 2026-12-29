package com.library.service;

import com.library.dto.PageResponse;
import com.library.dto.UserDtos.*;
import com.library.entity.*;
import com.library.exception.BusinessException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.*;
import com.library.util.Paging;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class UserService {
    private final UserRepository users;
    private final RoleRepository roles;
    private final BookIssueRepository issues;
    private final BookReturnRepository returns;
    private final FineRepository fines;
    private final ReservationRepository reservations;
    private final ReservationService reservationService;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public PageResponse<UserResponse> search(RoleName role, String q, int page, int size) {
        return PageResponse.of(users.search(role, Paging.like(q), Paging.newestFirst(page, size)), UserResponse::from);
    }

    @Transactional(readOnly = true)
    public UserResponse get(Long id) {
        return UserResponse.from(find(id));
    }

    /** Single place that creates accounts, so hashing and uniqueness rules cannot be skipped. */
    public User createAccount(CreateUserRequest r) {
        String email = r.email().trim().toLowerCase();
        if (users.existsByEmail(email)) {
            throw new BusinessException("An account with this email already exists");
        }
        String studentCode = r.role() == RoleName.STUDENT ? blankToNull(r.studentCode()) : null;
        if (r.role() == RoleName.STUDENT && studentCode == null) {
            throw new BusinessException("Student ID is required for students");
        }
        if (studentCode != null && users.existsByStudentCode(studentCode)) {
            throw new BusinessException("This student ID is already registered");
        }
        User user = new User();
        user.setRole(roles.findByName(r.role()).orElseThrow());
        user.setFullName(r.fullName().trim());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(r.password()));
        user.setStudentCode(studentCode);
        user.setPhone(blankToNull(r.phone()));
        user.setDepartment(blankToNull(r.department()));
        return users.save(user);
    }

    public UserResponse create(CreateUserRequest request) {
        return UserResponse.from(createAccount(request));
    }

    public UserResponse updateProfile(Long id, UpdateUserRequest r) {
        User user = find(id);
        applyProfile(user, r);
        return UserResponse.from(user);
    }

    public UserResponse updateByAdmin(Long id, UpdateUserRequest r, Long adminId) {
        User user = find(id);
        applyProfile(user, r);
        if (r.enabled() != null && r.enabled() != user.isEnabled()) {
            if (r.enabled()) {
                user.setEnabled(true);
            } else {
                deactivate(user, adminId);
            }
        }
        return UserResponse.from(user);
    }

    public void changePassword(Long id, ChangePasswordRequest r) {
        User user = find(id);
        if (!passwordEncoder.matches(r.currentPassword(), user.getPasswordHash())) {
            throw new BusinessException("Current password is incorrect");
        }
        user.setPasswordHash(passwordEncoder.encode(r.newPassword()));
    }

    /** Accounts with history are deactivated instead of removed, so records stay complete. */
    public void delete(Long id, Long adminId) {
        User user = find(id);
        boolean hasHistory = issues.existsByStudentIdOrIssuedById(id, id) || reservations.existsByStudentId(id)
                || returns.existsByReceivedById(id) || fines.existsByCollectedById(id);
        if (hasHistory || id.equals(adminId)) {
            deactivate(user, adminId);
        } else {
            users.delete(user);
        }
    }

    private void deactivate(User user, Long actorId) {
        if (user.getId().equals(actorId)) {
            throw new BusinessException("You cannot deactivate or delete your own account");
        }
        if (issues.countByStudentIdAndStatus(user.getId(), IssueStatus.ISSUED) > 0) {
            throw new BusinessException("This student still has books out; process the returns first");
        }
        reservationService.cancelAllForStudent(user.getId());
        user.setEnabled(false);
    }

    private void applyProfile(User user, UpdateUserRequest r) {
        user.setFullName(r.fullName().trim());
        user.setPhone(blankToNull(r.phone()));
        user.setDepartment(blankToNull(r.department()));
        user.setAddress(blankToNull(r.address()));
    }

    private User find(Long id) {
        return users.findById(id).orElseThrow(() -> new ResourceNotFoundException("User", id));
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
