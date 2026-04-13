package com.taskflow.controller;

import com.taskflow.dto.UserResponse;
import com.taskflow.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {
    private final UserService userService;

    public AdminController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/users")
    public List<UserResponse> getAllUsers(HttpServletRequest request) {
        if (!"ADMIN".equals(String.valueOf(request.getAttribute("authRole")))) {
            throw new IllegalArgumentException("Admin access required");
        }
        return userService.getAllUsers().stream().map(UserResponse::new).toList();
    }
}
