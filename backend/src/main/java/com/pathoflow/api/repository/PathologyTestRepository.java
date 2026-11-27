package com.pathoflow.api.repository;

import com.pathoflow.api.entity.PathologyTest;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;

/** Provides persistence and sorted name searches for pathology tests. */
public interface PathologyTestRepository extends JpaRepository<PathologyTest, Long> {

    boolean existsByCodeIgnoreCase(String code);

    List<PathologyTest> findByNameContainingIgnoreCase(String name, Sort sort);
}
