package com.library.service;

import com.library.config.LibraryProperties;
import com.library.dto.CirculationDtos.IssueRequest;
import com.library.dto.CirculationDtos.IssueResponse;
import com.library.dto.PageResponse;
import com.library.entity.*;
import com.library.exception.BusinessException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.*;
import com.library.util.Paging;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class IssueService {
    private final BookIssueRepository issues;
    private final BookReturnRepository returns;
    private final FineRepository fines;
    private final BookRepository books;
    private final UserRepository users;
    private final ReservationRepository reservations;
    private final BorrowingPolicy policy;
    private final ReservationQueue queue;
    private final FineCalculator calculator;
    private final NotificationService notifications;
    private final LibraryProperties properties;
    private final Clock clock;

    /** All checks and writes succeed together or not at all. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public IssueResponse issue(IssueRequest request, Long staffId) {
        User student = policy.lockEligibleStudent(request.studentId(), request.bookId());
        Book book = books.findByIdForUpdate(request.bookId())
                .filter(Book::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Book", request.bookId()));
        queue.rebalance(book);

        Reservation own = reservations.findByStudentIdAndBookIdAndStatusIn(student.getId(), book.getId(),
                List.of(ReservationStatus.PENDING, ReservationStatus.READY)).orElse(null);
        boolean holding = own != null && own.getStatus() == ReservationStatus.READY;
        long held = reservations.findByBookIdAndStatusIn(book.getId(), List.of(ReservationStatus.READY)).size();
        if (!holding && book.getAvailableCopies() - held <= 0) {
            throw new BusinessException(book.getAvailableCopies() == 0
                    ? "No copies of this book are available"
                    : "All free copies are reserved for other students");
        }
        if (own != null) {
            own.setStatus(ReservationStatus.FULFILLED);
        }

        LocalDate today = LocalDate.now(clock);
        BookIssue issue = new BookIssue();
        issue.setBook(book);
        issue.setStudent(student);
        issue.setIssuedBy(users.getReferenceById(staffId));
        issue.setIssueDate(today);
        issue.setDueDate(today.plusDays(properties.borrowing().loanDays()));
        book.setAvailableCopies(book.getAvailableCopies() - 1);
        issues.save(issue);
        notifications.send(student, NotificationType.BOOK_ISSUED, issue.getId(),
                "'" + book.getTitle() + "' was issued to you. Due on " + issue.getDueDate() + ".");
        return calculator.toResponse(issue);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public IssueResponse returnBook(Long issueId, String remarks, Long staffId) {
        // Read only the ids first, then lock student and book in the same order as issue() to avoid deadlocks.
        Long bookId = issues.findBookIdByIssueId(issueId)
                .orElseThrow(() -> new ResourceNotFoundException("Issue", issueId));
        users.findByIdForUpdate(issues.findStudentIdByIssueId(issueId));
        Book book = books.findByIdForUpdate(bookId).orElseThrow();
        BookIssue issue = issues.findById(issueId).orElseThrow();
        if (issue.getStatus() == IssueStatus.RETURNED) {
            throw new BusinessException("This book has already been returned");
        }

        LocalDate today = LocalDate.now(clock);
        BookReturn bookReturn = new BookReturn();
        bookReturn.setIssue(issue);
        bookReturn.setReceivedBy(users.getReferenceById(staffId));
        bookReturn.setReturnDate(today);
        bookReturn.setLateDays(calculator.lateDays(issue.getDueDate(), today));
        bookReturn.setRemarks(remarks);
        returns.save(bookReturn);
        issue.setBookReturn(bookReturn);
        issue.setStatus(IssueStatus.RETURNED);

        if (calculator.amount(bookReturn.getLateDays()).signum() > 0) {
            Fine fine = new Fine();
            fine.setIssue(issue);
            fine.setAmount(calculator.amount(bookReturn.getLateDays()));
            fines.save(fine);
            issue.setFine(fine);
            notifications.send(issue.getStudent(), NotificationType.FINE, issue.getId(),
                    "A late fine of ₹" + fine.getAmount() + " was added for '" + book.getTitle() + "'.");
        }

        book.setAvailableCopies(book.getAvailableCopies() + 1);
        if (book.isActive()) {
            queue.rebalance(book);
        }
        return calculator.toResponse(issue);
    }

    /** filter: null, ISSUED, RETURNED or OVERDUE. */
    @Transactional(readOnly = true)
    public PageResponse<IssueResponse> search(Long studentId, String filter, String q, int page, int size) {
        IssueStatus status = null;
        LocalDate overdueBefore = null;
        if ("OVERDUE".equalsIgnoreCase(filter)) {
            overdueBefore = LocalDate.now(clock);
        } else if (filter != null && !filter.isBlank()) {
            status = "RETURNED".equalsIgnoreCase(filter) ? IssueStatus.RETURNED : IssueStatus.ISSUED;
        }
        return PageResponse.of(issues.search(studentId, status, overdueBefore, Paging.like(q),
                Paging.newestFirst(page, size)), calculator::toResponse);
    }
}
