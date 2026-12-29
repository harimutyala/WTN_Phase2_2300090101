package com.library.controller;

import com.library.dto.PageResponse;
import com.library.dto.UserDtos.*;
import com.library.entity.RoleName;
import com.library.security.AppUser;
import com.library.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {
    private final UserService users;

    @GetMapping("/me")
    public UserResponse me(@AuthenticationPrincipal AppUser actor) {
        return users.get(actor.id());
    }

    @PutMapping("/me")
    public UserResponse updateMe(@Valid @RequestBody UpdateUserRequest request,
                                 @AuthenticationPrincipal AppUser actor) {
        return users.updateProfile(actor.id(), request);
    }

    @PutMapping("/me/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@Valid @RequestBody ChangePasswordRequest request,
                               @AuthenticationPrincipal AppUser actor) {
        users.changePassword(actor.id(), request);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN')")
    public PageResponse<UserResponse> list(@RequestParam(required = false) RoleName role,
                                           @RequestParam(required = false) String q,
                                           @RequestParam(defaultValue = "0") int page,
                                           @RequestParam(defaultValue = "10") int size,
                                           @AuthenticationPrincipal AppUser actor) {
        // Librarians may only browse students.
        RoleName effective = actor.role() == RoleName.ADMIN ? role : RoleName.STUDENT;
        return users.search(effective, q, page, size);
    }

    @GetMapping("/{id}")
    public UserResponse get(@PathVariable Long id, @AuthenticationPrincipal AppUser actor) {
        boolean self = actor.id().equals(id);
        if (!self && !actor.isStaff()) {
            throw new AccessDeniedException("Not allowed");
        }
        UserResponse user = users.get(id);
        if (!self && actor.role() == RoleName.LIBRARIAN && user.role() != RoleName.STUDENT) {
            throw new AccessDeniedException("Not allowed");
        }
        return user;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse create(@Valid @RequestBody CreateUserRequest request) {
        return users.create(request);
    }

    @PutMapping("/{id}")
    public UserResponse update(@PathVariable Long id, @Valid @RequestBody UpdateUserRequest request,
                               @AuthenticationPrincipal AppUser actor) {
        if (actor.role() == RoleName.ADMIN) {
            return users.updateByAdmin(id, request, actor.id());
        }
        if (actor.id().equals(id)) {
            return users.updateProfile(id, request);
        }
        throw new AccessDeniedException("Not allowed");
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, @AuthenticationPrincipal AppUser actor) {
        users.delete(id, actor.id());
    }
}
