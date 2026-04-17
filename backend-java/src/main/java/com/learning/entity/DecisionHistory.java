package com.learning.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "decision_history")
public class DecisionHistory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_input", nullable = false, length = 1000)
    private String userInput;

    @Column(name = "result", columnDefinition = "JSON")
    private String result;

    @Column(name = "task_result", columnDefinition = "JSON")
    private String taskResult;

    @Column(name = "plans", columnDefinition = "JSON")
    private String plans;

    @Column(name = "evaluation", columnDefinition = "JSON")
    private String evaluation;

    @Column(name = "decision", columnDefinition = "JSON")
    private String decision;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}