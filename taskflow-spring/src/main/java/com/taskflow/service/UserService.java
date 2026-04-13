package com.taskflow.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.taskflow.dto.PasswordChangeRequest;
import com.taskflow.dto.ProfileUpdateRequest;
import com.taskflow.dto.RegisterRequest;
import com.taskflow.model.AppUser;
import com.taskflow.model.Role;
import com.taskflow.repository.UserRepository;
import com.taskflow.security.PasswordUtil;

@Service
public class UserService {
    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public AppUser register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already in use");
        }

        AppUser user = new AppUser();
        user.setName(request.getName());
        user.setEmail(request.getEmail().toLowerCase());
        user.setPassword(PasswordUtil.hash(request.getPassword()));
        user.setRole(Role.USER);

        return userRepository.save(user);
    }

    public AppUser getByEmail(String email) {
        return userRepository.findByEmail(email.toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }

    public AppUser authenticate(String email, String password) {
        AppUser user = getByEmail(email);
        if (!PasswordUtil.matches(password, user.getPassword())) {
            throw new IllegalArgumentException("Invalid email or password");
        }
        return user;
    }

    public AppUser updateProfile(String email, ProfileUpdateRequest request) {
        AppUser user = getByEmail(email);

        String requestedEmail = request.getEmail().toLowerCase();
        if (!requestedEmail.equals(user.getEmail()) && userRepository.existsByEmail(requestedEmail)) {
            throw new IllegalArgumentException("Email already in use");
        }

        user.setName(request.getName());
        user.setEmail(requestedEmail);
        return userRepository.save(user);
    }

    public void changePassword(String email, PasswordChangeRequest request) {
        AppUser user = getByEmail(email);

        if (!PasswordUtil.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Current password is incorrect");
        }

        user.setPassword(PasswordUtil.hash(request.getNewPassword()));
        userRepository.save(user);
    }

    public List<AppUser> getAllUsers() {
        return userRepository.findAll();
    }
}
