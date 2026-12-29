package com.library.service;

import com.library.config.LibraryProperties;
import com.library.dto.BookDtos.BookResponse;
import com.library.dto.DashboardDtos.*;
import com.library.entity.*;
import com.library.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {
    private static final DateTimeFormatter MONTH = DateTimeFormatter.ofPattern("MMM yy", Locale.ENGLISH);

    private final BookRepository books;
    private final BookIssueRepository issues;
    private final UserRepository users;
    private final FineRepository fines;
    private final FineCalculator calculator;
    private final LibraryProperties properties;
    private final Clock clock;

    public AdminDashboard staffDashboard(boolean includeFines) {
        LocalDate today = LocalDate.now(clock);
        var overdue = issues.findByStatusAndDueDateBeforeOrderByDueDate(IssueStatus.ISSUED, today);
        return new AdminDashboard(
                books.sumTotalCopies(),
                books.sumAvailableCopies(),
                issues.countByStatus(IssueStatus.ISSUED),
                users.countByRoleNameAndEnabledTrue(RoleName.STUDENT),
                overdue.size(),
                includeFines ? fines.sumByStatus(FineStatus.PAID) : null,
                monthlyIssues(today),
                books.copiesByCategory().stream()
                        .map(row -> new ChartPoint((String) row[0], ((Number) row[1]).longValue())).toList(),
                issues.findTop5ByOrderByCreatedAtDescIdDesc().stream().map(calculator::toResponse).toList(),
                books.findTop5ByActiveTrueOrderByCreatedAtDescIdDesc().stream().map(BookResponse::from).toList(),
                overdue.stream().limit(5).map(calculator::toResponse).toList());
    }

    public StudentDashboard studentDashboard(Long studentId) {
        var current = issues.findByStudentIdAndStatusOrderByDueDate(studentId, IssueStatus.ISSUED).stream()
                .map(calculator::toResponse).toList();
        // Outstanding = fines already recorded + the amount still growing on overdue books.
        var accruing = current.stream().map(i -> i.fineAmount()).reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add);
        return new StudentDashboard(
                issues.countByStudentId(studentId),
                current.size(),
                current.stream().filter(i -> "OVERDUE".equals(i.status())).count(),
                fines.sumByStudentAndStatus(studentId, FineStatus.UNPAID).add(accruing),
                properties.borrowing().maxBooks(),
                current);
    }

    private List<ChartPoint> monthlyIssues(LocalDate today) {
        YearMonth first = YearMonth.from(today).minusMonths(5);
        Map<YearMonth, Long> counts = issues.findIssueDatesSince(first.atDay(1)).stream()
                .collect(Collectors.groupingBy(YearMonth::from, Collectors.counting()));
        List<ChartPoint> points = new ArrayList<>();
        for (int i = 0; i < 6; i++) {
            YearMonth month = first.plusMonths(i);
            points.add(new ChartPoint(MONTH.format(month), counts.getOrDefault(month, 0L)));
        }
        return points;
    }
}
