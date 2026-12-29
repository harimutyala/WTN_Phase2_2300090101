package com.library.security;

import com.library.entity.RoleName;
import com.library.entity.User;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

/** The logged-in user as Spring Security sees it. Controllers receive it via @AuthenticationPrincipal. */
public record AppUser(Long id, String email, String passwordHash, RoleName role, boolean enabled)
        implements UserDetails {

    public static AppUser from(User u) {
        return new AppUser(u.getId(), u.getEmail(), u.getPasswordHash(), u.roleName(), u.isEnabled());
    }

    public boolean isStaff() {
        return role != RoleName.STUDENT;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getPassword() {
        return passwordHash;
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isEnabled() {
        return enabled;
    }
}
