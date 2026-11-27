package com.pathoflow.api.repository;

import com.pathoflow.api.entity.TestOrder;
import jakarta.persistence.LockModeType;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/** Provides order persistence, date queries, and a lock for result entry. */
public interface TestOrderRepository extends JpaRepository<TestOrder, Long> {

    List<TestOrder> findByOrderDate(LocalDate orderDate, Sort sort);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select testOrder from TestOrder testOrder where testOrder.id = :id")
    Optional<TestOrder> findByIdForUpdate(@Param("id") Long id);
}
