package com.pathoflow.api.repository;

import com.pathoflow.api.entity.TestResult;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

/** Provides persistence and lookup of the single result attached to an order. */
public interface TestResultRepository extends JpaRepository<TestResult, Long> {

    Optional<TestResult> findByOrder_Id(Long id);
}
