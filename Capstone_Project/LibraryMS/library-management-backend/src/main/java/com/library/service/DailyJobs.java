package com.library.service;

import com.library.config.LibraryProperties;
import com.library.entity.*;
import com.library.repository.BookIssueRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Clock;
import java.time.LocalDate;

/** Overdue detection: runs every morning and once at startup (in case the server was off). */
@Component
@RequiredArgsConstructor
public class DailyJobs {
    private final BookIssueRepository issues;
    private final NotificationService notifications;
    private final ReservationService reservations;
    private final LibraryProperties properties;
    private final TransactionTemplate transaction;
    private final Clock clock;

    @EventListener(ApplicationReadyEvent.class)
    @Scheduled(cron = "${library.jobs.daily-cron}", zone = "${library.time-zone}")
    public void run() {
        reservations.expireHolds();
        transaction.executeWithoutResult(status -> {
            LocalDate today = LocalDate.now(clock);
            issues.findByStatusAndDueDateBeforeOrderByDueDate(IssueStatus.ISSUED, today).forEach(i ->
                    notifications.sendOnce(i.getStudent(), NotificationType.OVERDUE, i.getId(),
                            "'" + i.getBook().getTitle() + "' is overdue since " + i.getDueDate() + "."));
            issues.findByStatusAndDueDateBetween(IssueStatus.ISSUED, today,
                    today.plusDays(properties.borrowing().dueSoonDays())).forEach(i ->
                    notifications.sendOnce(i.getStudent(), NotificationType.DUE_SOON, i.getId(),
                            "'" + i.getBook().getTitle() + "' is due on " + i.getDueDate() + "."));
        });
    }
}
