package com.taskflow.config;

import java.time.LocalDate;
import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.taskflow.model.AppUser;
import com.taskflow.model.Role;
import com.taskflow.model.Task;
import com.taskflow.model.TaskPriority;
import com.taskflow.model.TaskStatus;
import com.taskflow.repository.TaskRepository;
import com.taskflow.repository.UserRepository;
import com.taskflow.security.PasswordUtil;

@Component
public class DataSeeder implements CommandLineRunner {
    private final TaskRepository repo;
    private final UserRepository userRepository;

    public DataSeeder(TaskRepository repo, UserRepository userRepository) {
        this.repo = repo;
        this.userRepository = userRepository;
    }

    @Override
    public void run(String... args) {
        AppUser admin = userRepository.findByEmail("admin@taskflow.com").orElseGet(() -> {
            AppUser user = new AppUser();
            user.setName("Admin");
            user.setEmail("admin@taskflow.com");
            user.setPassword(PasswordUtil.hash("admin123"));
            user.setRole(Role.ADMIN);
            return userRepository.save(user);
        });

        AppUser demoUser = userRepository.findByEmail("user@taskflow.com").orElseGet(() -> {
            AppUser user = new AppUser();
            user.setName("Demo User");
            user.setEmail("user@taskflow.com");
            user.setPassword(PasswordUtil.hash("user123"));
            user.setRole(Role.USER);
            return userRepository.save(user);
        });

        if (repo.count() == 0) {
            repo.saveAll(List.of(
                createTask("Design landing page", "Create wireframes and mockups", TaskStatus.TODO, TaskPriority.HIGH, LocalDate.of(2026, 4, 15), demoUser),
                createTask("Set up CI/CD pipeline", "Configure GitHub Actions", TaskStatus.TODO, TaskPriority.MEDIUM, null, demoUser),
                createTask("Write API docs", "Document REST endpoints", TaskStatus.IN_PROGRESS, TaskPriority.HIGH, LocalDate.of(2026, 4, 13), demoUser),
                createTask("User authentication", "Implement OAuth 2.0 flow", TaskStatus.IN_PROGRESS, TaskPriority.HIGH, null, demoUser),
                createTask("Database schema", "Design PostgreSQL tables", TaskStatus.DONE, TaskPriority.MEDIUM, null, admin),
                createTask("Project setup", "Initialize repo and dependencies", TaskStatus.DONE, TaskPriority.LOW, null, admin)
            ));
        }
    }

    private Task createTask(String title, String description, TaskStatus status, TaskPriority priority, LocalDate dueDate, AppUser owner) {
        Task task = new Task();
        task.setTitle(title);
        task.setDescription(description);
        task.setStatus(status);
        task.setPriority(priority);
        task.setDueDate(dueDate);
        task.setOwner(owner);
        return task;
    }
}
