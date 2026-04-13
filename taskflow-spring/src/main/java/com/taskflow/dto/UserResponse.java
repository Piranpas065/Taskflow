package com.taskflow.dto;

import com.taskflow.model.AppUser;

public class UserResponse {
    private Long id;
    private String name;
    private String email;
    private String role;

    public UserResponse(AppUser user) {
        this.id = user.getId();
        this.name = user.getName();
        this.email = user.getEmail();
        this.role = user.getRole().name();
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }
}
