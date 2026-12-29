package com.library.service;

import com.library.dto.CirculationDtos.FineResponse;
import com.library.dto.CirculationDtos.IssueResponse;
import com.library.entity.IssueStatus;
import com.library.exception.BusinessException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;

/** Each report is just a title, column names and rows; JSON, Excel and PDF share it. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReportService {
    private final BookIssueRepository issues;
    private final BookRepository books;
    private final FineRepository fines;
    private final FineCalculator calculator;
    private final Clock clock;

    public record ReportTable(String title, List<String> columns, List<List<String>> rows) {}

    public ReportTable build(String type, LocalDate from, LocalDate to) {
        LocalDate end = to != null ? to : LocalDate.now(clock);
        LocalDate start = from != null ? from : end.minusMonths(1);
        if (start.isAfter(end)) {
            throw new BusinessException("The 'from' date must not be after the 'to' date");
        }
        String range = " (" + start + " to " + end + ")";
        return switch (type) {
            case "issues" -> new ReportTable("Borrowing report" + range,
                    List.of("Book", "ISBN", "Student", "Student ID", "Issued", "Due", "Returned", "Status"),
                    issues.findByIssueDateBetweenOrderByIssueDateDescIdDesc(start, end).stream()
                            .map(calculator::toResponse).map(this::issueRow).toList());
            case "overdue" -> new ReportTable("Overdue books as of " + LocalDate.now(clock),
                    List.of("Book", "Student", "Student ID", "Due", "Days late", "Fine (Rs)"),
                    issues.findByStatusAndDueDateBeforeOrderByDueDate(IssueStatus.ISSUED, LocalDate.now(clock)).stream()
                            .map(calculator::toResponse)
                            .map(i -> List.of(i.bookTitle(), i.studentName(), text(i.studentCode()), text(i.dueDate()),
                                    text(i.lateDays()), i.fineAmount().toPlainString()))
                            .toList());
            case "fines" -> new ReportTable("Fine report" + range,
                    List.of("Book", "Student", "Student ID", "Days late", "Amount (Rs)", "Status"),
                    fines.findByCreatedAtBetweenOrderByCreatedAtDesc(
                                    start.atStartOfDay(clock.getZone()).toInstant(),
                                    end.plusDays(1).atStartOfDay(clock.getZone()).toInstant()).stream()
                            .map(FineResponse::from)
                            .map(f -> List.of(f.bookTitle(), f.studentName(), text(f.studentCode()), text(f.lateDays()),
                                    f.amount().toPlainString(), f.status().name()))
                            .toList());
            case "inventory" -> new ReportTable("Inventory report",
                    List.of("ISBN", "Title", "Author", "Category", "Total", "Available", "Shelf"),
                    books.findByActiveTrueOrderByTitle().stream()
                            .map(b -> List.of(b.getIsbn(), b.getTitle(), b.getAuthor(), b.getCategory().getName(),
                                    text(b.getTotalCopies()), text(b.getAvailableCopies()), text(b.getShelfLocation())))
                            .toList());
            default -> throw new ResourceNotFoundException("Report", type);
        };
    }

    private List<String> issueRow(IssueResponse i) {
        return List.of(i.bookTitle(), i.isbn(), i.studentName(), text(i.studentCode()), text(i.issueDate()),
                text(i.dueDate()), text(i.returnDate()), i.status());
    }

    private static String text(Object value) {
        return value == null ? "" : value.toString();
    }
}
