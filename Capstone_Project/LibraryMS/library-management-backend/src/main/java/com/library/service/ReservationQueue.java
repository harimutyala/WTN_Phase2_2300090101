package com.library.service;

import com.library.config.LibraryProperties;
import com.library.entity.*;
import com.library.repository.ReservationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * Keeps one invariant: the number of READY holds never exceeds the free copies, and free copies
 * go to the longest-waiting student. Call it with the book row already locked.
 */
@Component
@RequiredArgsConstructor
public class ReservationQueue {
    private final ReservationRepository reservations;
    private final NotificationService notifications;
    private final LibraryProperties properties;
    private final Clock clock;

    @Transactional(propagation = Propagation.MANDATORY)
    public void rebalance(Book book) {
        Instant now = clock.instant();
        List<Reservation> ready = new ArrayList<>(
                reservations.findByBookIdAndStatusOrderByReservedAtAscIdAsc(book.getId(), ReservationStatus.READY));

        ready.removeIf(r -> {
            boolean expired = r.getExpiresAt() != null && r.getExpiresAt().isBefore(now);
            if (expired) {
                r.setStatus(ReservationStatus.EXPIRED);
            }
            return expired;
        });

        // Copies were removed from stock: the newest holds go back to the queue.
        while (ready.size() > book.getAvailableCopies()) {
            Reservation newest = ready.remove(ready.size() - 1);
            newest.setStatus(ReservationStatus.PENDING);
            newest.setExpiresAt(null);
        }

        for (Reservation next : reservations.findByBookIdAndStatusOrderByReservedAtAscIdAsc(
                book.getId(), ReservationStatus.PENDING)) {
            if (ready.size() >= book.getAvailableCopies()) {
                break;
            }
            next.setStatus(ReservationStatus.READY);
            next.setExpiresAt(now.plus(Duration.ofDays(properties.reservation().holdDays())));
            ready.add(next);
            notifications.send(next.getStudent(), NotificationType.RESERVATION_READY, next.getId(),
                    "'" + book.getTitle() + "' is being held for you. Collect it within "
                            + properties.reservation().holdDays() + " days.");
        }
    }
}
