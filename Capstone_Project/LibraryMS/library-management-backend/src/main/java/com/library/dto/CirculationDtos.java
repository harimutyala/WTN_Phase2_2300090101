package com.library.dto;

import com.library.entity.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public final class CirculationDtos {
    public record IssueRequest(@NotNull Long bookId, @NotNull Long studentId) {}

    public record ReturnRequest(@Size(max = 255) String remarks) {}

    /** status is ISSUED, OVERDUE or RETURNED. fineAmount is still growing while the status is OVERDUE. */
    public record IssueResponse(Long id, Long bookId, String bookTitle, String isbn, Long studentId,
                                String studentName, String studentCode, LocalDate issueDate, LocalDate dueDate,
                                LocalDate returnDate, String status, int lateDays, BigDecimal fineAmount,
                                FineStatus fineStatus, Long fineId, String coverUrl) {}

    public record ReservationRequest(@NotNull Long bookId, Long studentId) {}

    public record ReservationResponse(Long id, Long bookId, String bookTitle, Long studentId, String studentName,
                                      String studentCode, ReservationStatus status, Instant reservedAt,
                                      Instant expiresAt) {
        public static ReservationResponse from(Reservation r) {
            return new ReservationResponse(r.getId(), r.getBook().getId(), r.getBook().getTitle(),
                    r.getStudent().getId(), r.getStudent().getFullName(), r.getStudent().getStudentCode(),
                    r.getStatus(), r.getReservedAt(), r.getExpiresAt());
        }
    }

    public record FineResponse(Long id, Long issueId, String bookTitle, Long studentId, String studentName,
                               String studentCode, int lateDays, BigDecimal amount, FineStatus status,
                               Instant createdAt, Instant paidAt) {
        public static FineResponse from(Fine f) {
            BookIssue i = f.getIssue();
            return new FineResponse(f.getId(), i.getId(), i.getBook().getTitle(), i.getStudent().getId(),
                    i.getStudent().getFullName(), i.getStudent().getStudentCode(),
                    i.getBookReturn() == null ? 0 : i.getBookReturn().getLateDays(),
                    f.getAmount(), f.getStatus(), f.getCreatedAt(), f.getPaidAt());
        }
    }

    private CirculationDtos() {}
}
