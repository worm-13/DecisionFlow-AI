package com.learning.repository;

import com.learning.entity.DecisionHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DecisionHistoryRepository extends JpaRepository<DecisionHistory, Long> {
    List<DecisionHistory> findAllByOrderByCreatedAtDesc();
}