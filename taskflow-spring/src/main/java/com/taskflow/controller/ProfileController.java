package com.taskflow.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.taskflow.dto.PasswordChangeRequest;
import com.taskflow.dto.ProfileUpdateRequest;
import com.taskflow.dto.UserResponse;
import com.taskflow.model.AppUser;
import com.taskflow.service.UserService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/profile")
@CrossOrigin(origins = "*")
public class ProfileController {
    private final UserService userService;

    public ProfileController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public UserResponse getProfile(HttpServletRequest request) {
        AppUser user = (AppUser) request.getAttribute("authUser");
        return new UserResponse(user);
    }

    @PutMapping
    public UserResponse updateProfile(HttpServletRequest authRequest, @Valid @RequestBody ProfileUpdateRequest request) {
        AppUser currentUser = (AppUser) authRequest.getAttribute("authUser");
        AppUser user = userService.updateProfile(currentUser.getEmail(), request);
        return new UserResponse(user);
    }

    @PutMapping("/password")
    public ResponseEntity<Void> changePassword(HttpServletRequest authRequest, @Valid @RequestBody PasswordChangeRequest request) {
        AppUser currentUser = (AppUser) authRequest.getAttribute("authUser");
        userService.changePassword(currentUser.getEmail(), request);
        return ResponseEntity.noContent().build();
    }
}
