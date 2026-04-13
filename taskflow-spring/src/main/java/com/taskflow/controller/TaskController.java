package com.taskflow.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.taskflow.model.AppUser;
import com.taskflow.model.Task;
import com.taskflow.model.TaskStatus;
import com.taskflow.service.TaskService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "*")
public class TaskController {
    private final TaskService service;

    public TaskController(TaskService service) {
        this.service = service;
    }

    @GetMapping
    public List<Task> getAll(HttpServletRequest request) {
        AppUser user = (AppUser) request.getAttribute("authUser");
        return service.getAll(user);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Task> getById(@PathVariable Long id, HttpServletRequest request) {
        AppUser user = (AppUser) request.getAttribute("authUser");
        return service.getById(id, user).map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/status/{status}")
    public List<Task> getByStatus(@PathVariable TaskStatus status, HttpServletRequest request) {
        AppUser user = (AppUser) request.getAttribute("authUser");
        return service.getByStatus(status, user);
    }

    @GetMapping("/search")
    public List<Task> search(@RequestParam String q, HttpServletRequest request) {
        AppUser user = (AppUser) request.getAttribute("authUser");
        return service.search(q, user);
    }

    @GetMapping("/stats")
    public Map<String, Object> getStats(HttpServletRequest request) {
        AppUser user = (AppUser) request.getAttribute("authUser");
        return service.getStats(user);
    }

    @PostMapping
    public ResponseEntity<Task> create(@Valid @RequestBody Task task, HttpServletRequest request) {
        AppUser user = (AppUser) request.getAttribute("authUser");
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(task, user));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Task> update(@PathVariable Long id, @Valid @RequestBody Task task, HttpServletRequest request) {
        AppUser user = (AppUser) request.getAttribute("authUser");
        return ResponseEntity.ok(service.update(id, task, user));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Task> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body, HttpServletRequest request) {
        AppUser user = (AppUser) request.getAttribute("authUser");
        TaskStatus status = TaskStatus.valueOf(body.get("status"));
        return ResponseEntity.ok(service.updateStatus(id, status, user));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, HttpServletRequest request) {
        AppUser user = (AppUser) request.getAttribute("authUser");
        service.delete(id, user);
        return ResponseEntity.noContent().build();
    }
}
