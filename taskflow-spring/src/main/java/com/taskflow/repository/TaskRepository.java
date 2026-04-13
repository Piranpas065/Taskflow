package com.taskflow.repository;

import com.taskflow.model.AppUser;
import com.taskflow.model.Task;
import com.taskflow.model.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByOwner(AppUser owner);
    List<Task> findByOwnerAndStatus(AppUser owner, TaskStatus status);
    List<Task> findByOwnerAndTitleContainingIgnoreCase(AppUser owner, String keyword);
}
