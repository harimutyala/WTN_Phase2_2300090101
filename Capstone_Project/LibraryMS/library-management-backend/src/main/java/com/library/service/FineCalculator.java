package com.library.service;

import com.library.config.LibraryProperties;
import com.library.dto.CirculationDtos.IssueResponse;
import com.library.entity.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

@Component
@RequiredArgsConstructor
public class FineCalculator {
    private final LibraryProperties properties;
    private final Clock clock;

    public int lateDays(LocalDate dueDate, LocalDate returnDate) {
        return (int) Math.max(0, ChronoUnit.DAYS.between(dueDate, returnDate));
    }

    public BigDecimal amount(int lateDays) {
        return properties.fine().perDay().multiply(BigDecimal.valueOf(lateDays));
    }

    /** For open issues the fine is computed live; for returned ones the stored figures are used. */
    public IssueResponse toResponse(BookIssue issue) {
        BookReturn returned = issue.getBookReturn();
        Fine fine = issue.getFine();
        String status = issue.getStatus().name();
        int lateDays;
        BigDecimal amount;
        if (returned != null) {
            lateDays = returned.getLateDays();
            amount = fine == null ? BigDecimal.ZERO : fine.getAmount();
        } else {
            lateDays = lateDays(issue.getDueDate(), LocalDate.now(clock));
            amount = amount(lateDays);
            if (lateDays > 0) {
                status = "OVERDUE";
            }
        }
        Book book = issue.getBook();
        User student = issue.getStudent();
        return new IssueResponse(issue.getId(), book.getId(), book.getTitle(), book.getIsbn(), student.getId(),
                student.getFullName(), student.getStudentCode(), issue.getIssueDate(), issue.getDueDate(),
                returned == null ? null : returned.getReturnDate(), status, lateDays, amount,
                fine == null ? null : fine.getStatus(), fine == null ? null : fine.getId(),
                book.getCoverImage() == null ? null : "/api/covers/" + book.getCoverImage());
    }
}
