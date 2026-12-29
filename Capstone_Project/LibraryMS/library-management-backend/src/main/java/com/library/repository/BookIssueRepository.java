package com.library.repository;

import com.library.entity.BookIssue;
import com.library.entity.IssueStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface BookIssueRepository extends JpaRepository<BookIssue, Long> {
    String[] GRAPH = {"book", "student", "bookReturn", "fine"};

    @Query("select i.book.id from BookIssue i where i.id = :id")
    Optional<Long> findBookIdByIssueId(@Param("id") Long id);

    @Query("select i.student.id from BookIssue i where i.id = :id")
    Long findStudentIdByIssueId(@Param("id") Long id);

    long countByStudentIdAndStatus(Long studentId, IssueStatus status);

    long countByBookIdAndStatus(Long bookId, IssueStatus status);

    long countByStatus(IssueStatus status);

    long countByStudentId(Long studentId);

    boolean existsByStudentIdOrIssuedById(Long studentId, Long issuedById);

    boolean existsByStudentIdAndBookIdAndStatus(Long studentId, Long bookId, IssueStatus status);

    boolean existsByStudentIdAndStatusAndDueDateBefore(Long studentId, IssueStatus status, LocalDate date);

    long countByStatusAndDueDateBefore(IssueStatus status, LocalDate date);

    @EntityGraph(attributePaths = {"book", "student", "bookReturn", "fine"})
    @Query("""
            select i from BookIssue i
            where (:studentId is null or i.student.id = :studentId)
              and (:status is null or i.status = :status)
              and (:overdueBefore is null or (i.status = com.library.entity.IssueStatus.ISSUED and i.dueDate < :overdueBefore))
              and (:q is null or lower(i.book.title) like :q escape '!' or lower(i.book.isbn) like :q escape '!'
                   or lower(i.student.fullName) like :q escape '!' or lower(i.student.studentCode) like :q escape '!')
            """)
    Page<BookIssue> search(@Param("studentId") Long studentId, @Param("status") IssueStatus status,
                           @Param("overdueBefore") LocalDate overdueBefore, @Param("q") String q, Pageable pageable);

    @EntityGraph(attributePaths = {"book", "student", "bookReturn", "fine"})
    List<BookIssue> findTop5ByOrderByCreatedAtDescIdDesc();

    @EntityGraph(attributePaths = {"book", "student", "bookReturn", "fine"})
    List<BookIssue> findByStudentIdAndStatusOrderByDueDate(Long studentId, IssueStatus status);

    @EntityGraph(attributePaths = {"book", "student", "bookReturn", "fine"})
    List<BookIssue> findByStatusAndDueDateBeforeOrderByDueDate(IssueStatus status, LocalDate date);

    @EntityGraph(attributePaths = {"book", "student"})
    List<BookIssue> findByStatusAndDueDateBetween(IssueStatus status, LocalDate from, LocalDate to);

    @EntityGraph(attributePaths = {"book", "student", "bookReturn", "fine"})
    List<BookIssue> findByIssueDateBetweenOrderByIssueDateDescIdDesc(LocalDate from, LocalDate to);

    @Query("select i.issueDate from BookIssue i where i.issueDate >= :from")
    List<LocalDate> findIssueDatesSince(@Param("from") LocalDate from);
}
