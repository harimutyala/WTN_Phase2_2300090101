package com.library.dto;

import java.math.BigDecimal;
import java.util.List;

public final class DashboardDtos {
    public record ChartPoint(String label, long value) {}

    public record AdminDashboard(long totalBooks, long availableBooks, long issuedBooks, long totalStudents,
                                 long overdueBooks, BigDecimal totalFineCollection,
                                 List<ChartPoint> monthlyIssues, List<ChartPoint> booksByCategory,
                                 List<CirculationDtos.IssueResponse> recentIssues,
                                 List<BookDtos.BookResponse> recentBooks,
                                 List<CirculationDtos.IssueResponse> overdue) {}

    public record StudentDashboard(long totalBorrowed, long currentlyIssued, long overdueBooks,
                                   BigDecimal outstandingFines, int borrowLimit,
                                   List<CirculationDtos.IssueResponse> currentIssues) {}

    private DashboardDtos() {}
}
