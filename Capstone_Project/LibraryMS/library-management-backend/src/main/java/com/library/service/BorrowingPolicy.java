package com.library.service;

import com.library.config.LibraryProperties;
import com.library.entity.*;
import com.library.exception.BusinessException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.BookIssueRepository;
import com.library.repository.FineRepository;
import com.library.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.LocalDate;

/** The rules that decide whether a student may borrow, shared by issuing and reserving. */
@Component
@RequiredArgsConstructor
public class BorrowingPolicy {
    private final UserRepository users;
    private final BookIssueRepository issues;
    private final FineRepository fines;
    private final LibraryProperties properties;
    private final Clock clock;

    /** Locks the student row, so call it before locking any book. */
    public User lockEligibleStudent(Long studentId, Long bookId) {
        User student = users.findByIdForUpdate(studentId)
                .filter(u -> u.roleName() == RoleName.STUDENT)
                .orElseThrow(() -> new ResourceNotFoundException("Student", studentId));
        if (!student.isEnabled()) {
            throw new BusinessException("This student account is deactivated");
        }
        if (fines.existsByIssueStudentIdAndStatus(studentId, FineStatus.UNPAID)) {
            throw new BusinessException("Unpaid fines must be cleared before borrowing");
        }
        if (issues.existsByStudentIdAndStatusAndDueDateBefore(studentId, IssueStatus.ISSUED, LocalDate.now(clock))) {
            throw new BusinessException("Overdue books must be returned before borrowing");
        }
        int max = properties.borrowing().maxBooks();
        if (issues.countByStudentIdAndStatus(studentId, IssueStatus.ISSUED) >= max) {
            throw new BusinessException("Borrowing limit of " + max + " books reached");
        }
        if (issues.existsByStudentIdAndBookIdAndStatus(studentId, bookId, IssueStatus.ISSUED)) {
            throw new BusinessException("This student already has a copy of this book");
        }
        return student;
    }
}
