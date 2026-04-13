package com.taskflow.controller;

import com.taskflow.dto.*;
import com.taskflow.model.AppUser;
import com.taskflow.security.JwtService;
import com.taskflow.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {
    private final UserService userService;
    private final JwtService jwtService;

    public AuthController(UserService userService, JwtService jwtService) {
        this.userService = userService;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        AppUser user = userService.register(request);
        String token = jwtService.generateToken(user.getEmail(), "ROLE_" + user.getRole().name());
        return ResponseEntity.ok(new AuthResponse(token, new UserResponse(user)));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest request) {
        AppUser user = userService.authenticate(request.getEmail(), request.getPassword());
        String token = jwtService.generateToken(user.getEmail(), "ROLE_" + user.getRole().name());

        return ResponseEntity.ok(new AuthResponse(token, new UserResponse(user)));
    }
}
