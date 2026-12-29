package com.library.config;

import com.library.dto.AuthDtos;
import com.library.dto.UserDtos.CreateUserRequest;
import com.library.entity.Role;
import com.library.entity.RoleName;
import com.library.repository.RoleRepository;
import com.library.repository.UserRepository;
import com.library.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

/** Guarantees the roles exist and creates the first admin from ADMIN_EMAIL / ADMIN_PASSWORD. */
@Slf4j
@Component
@Order(1)
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {
    private final RoleRepository roles;
    private final UserRepository users;
    private final UserService userService;
    private final LibraryProperties properties;
    private final Environment environment;

    @Override
    public void run(ApplicationArguments args) {
        for (RoleName name : RoleName.values()) {
            if (roles.findByName(name).isEmpty()) {
                roles.save(new Role(name));
            }
        }
        if (users.existsByRoleName(RoleName.ADMIN)) {
            return;
        }
        var admin = properties.admin();
        if (admin == null || admin.email() == null || admin.email().isBlank()) {
            if (!environment.matchesProfiles("demo")) {   // the demo seeder creates its own admin
                log.warn("No admin account exists. Set ADMIN_EMAIL and ADMIN_PASSWORD, then restart.");
            }
            return;
        }
        if (admin.password() == null || !admin.password().matches(AuthDtos.PASSWORD_REGEX)) {
            throw new IllegalStateException("ADMIN_PASSWORD: " + AuthDtos.PASSWORD_MESSAGE);
        }
        userService.createAccount(new CreateUserRequest(admin.name(), admin.email(), admin.password(),
                RoleName.ADMIN, null, null, null));
        log.info("Created the first admin account.");
    }
}
