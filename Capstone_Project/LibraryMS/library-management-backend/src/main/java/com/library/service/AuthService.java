package com.library.service;

import com.library.dto.AuthDtos.*;
import com.library.dto.UserDtos.CreateUserRequest;
import com.library.dto.UserDtos.UserResponse;
import com.library.entity.RoleName;
import com.library.entity.User;
import com.library.repository.UserRepository;
import com.library.security.AppUser;
import com.library.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserService userService;
    private final UserRepository users;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    /** Public registration always creates a STUDENT; the role is never taken from the request. */
    public AuthResponse register(RegisterRequest r) {
        User user = userService.createAccount(new CreateUserRequest(r.fullName(), r.email(), r.password(),
                RoleName.STUDENT, r.studentCode(), r.phone(), r.department()));
        return respond(user);
    }

    public AuthResponse login(LoginRequest r) {
        String email = r.email().trim().toLowerCase();
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, r.password()));
        return respond(users.findByEmail(email).orElseThrow());
    }

    private AuthResponse respond(User user) {
        return new AuthResponse(jwtService.createToken(AppUser.from(user)), UserResponse.from(user));
    }
}
