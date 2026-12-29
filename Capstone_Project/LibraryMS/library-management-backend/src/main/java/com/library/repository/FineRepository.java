package com.library.repository;

import com.library.entity.Fine;
import com.library.entity.FineStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public interface FineRepository extends JpaRepository<Fine, Long> {
    boolean existsByIssueStudentIdAndStatus(Long studentId, FineStatus status);

    boolean existsByCollectedById(Long userId);

    @Query("select coalesce(sum(f.amount), 0) from Fine f where f.status = :status")
    BigDecimal sumByStatus(@Param("status") FineStatus status);

    @Query("select coalesce(sum(f.amount), 0) from Fine f where f.status = :status and f.issue.student.id = :studentId")
    BigDecimal sumByStudentAndStatus(@Param("studentId") Long studentId, @Param("status") FineStatus status);

    @EntityGraph(attributePaths = {"issue", "issue.book", "issue.student", "issue.bookReturn"})
    @Query("""
            select f from Fine f
            where (:studentId is null or f.issue.student.id = :studentId)
              and (:status is null or f.status = :status)
            """)
    Page<Fine> search(@Param("studentId") Long studentId, @Param("status") FineStatus status, Pageable pageable);

    @EntityGraph(attributePaths = {"issue", "issue.book", "issue.student", "issue.bookReturn"})
    List<Fine> findByCreatedAtBetweenOrderByCreatedAtDesc(Instant from, Instant to);
}
