package com.taskflow.service;

import com.taskflow.model.*;
import com.taskflow.repository.TaskRepository;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class TaskService {
    private final TaskRepository repo;

    public TaskService(TaskRepository repo) {
        this.repo = repo;
    }

    public List<Task> getAll(AppUser owner) { return repo.findByOwner(owner); }
    public Optional<Task> getById(Long id, AppUser owner) {
        return repo.findById(id).filter(task -> task.getOwner().getId().equals(owner.getId()));
    }
    public List<Task> getByStatus(TaskStatus status, AppUser owner) { return repo.findByOwnerAndStatus(owner, status); }
    public List<Task> search(String keyword, AppUser owner) { return repo.findByOwnerAndTitleContainingIgnoreCase(owner, keyword); }

    public Task create(Task task, AppUser owner) {
        task.setOwner(owner);
        return repo.save(task);
    }

    public Task update(Long id, Task updated, AppUser owner) {
        return getById(id, owner).map(task -> {
            task.setTitle(updated.getTitle());
            task.setDescription(updated.getDescription());
            task.setStatus(updated.getStatus());
            task.setPriority(updated.getPriority());
            task.setDueDate(updated.getDueDate());
            return repo.save(task);
        }).orElseThrow(() -> new NoSuchElementException("Task not found: " + id));
    }

    public Task updateStatus(Long id, TaskStatus status, AppUser owner) {
        return getById(id, owner).map(task -> {
            task.setStatus(status);
            return repo.save(task);
        }).orElseThrow(() -> new NoSuchElementException("Task not found: " + id));
    }

    public void delete(Long id, AppUser owner) {
        Task task = getById(id, owner)
                .orElseThrow(() -> new NoSuchElementException("Task not found: " + id));
        repo.delete(task);
    }

    public Map<String, Object> getStats(AppUser owner) {
        List<Task> all = repo.findByOwner(owner);
        long total = all.size();
        long done = all.stream().filter(t -> t.getStatus() == TaskStatus.DONE).count();
        long inProgress = all.stream().filter(t -> t.getStatus() == TaskStatus.IN_PROGRESS).count();
        long todo = all.stream().filter(t -> t.getStatus() == TaskStatus.TODO).count();
        return Map.of(
            "total", total, "done", done,
            "inProgress", inProgress, "todo", todo,
            "completionRate", total > 0 ? Math.round((done * 100.0) / total) : 0
        );
    }
}
