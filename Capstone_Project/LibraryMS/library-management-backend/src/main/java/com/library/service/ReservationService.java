package com.library.service;

import com.library.config.LibraryProperties;
import com.library.dto.CirculationDtos.ReservationResponse;
import com.library.dto.PageResponse;
import com.library.entity.*;
import com.library.exception.BusinessException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.BookRepository;
import com.library.repository.ReservationRepository;
import com.library.security.AppUser;
import com.library.util.Paging;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReservationService {
    private static final List<ReservationStatus> OPEN = List.of(ReservationStatus.PENDING, ReservationStatus.READY);

    private final ReservationRepository reservations;
    private final BookRepository books;
    private final BorrowingPolicy policy;
    private final ReservationQueue queue;
    private final LibraryProperties properties;
    private final Clock clock;

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ReservationResponse reserve(Long bookId, Long studentId) {
        User student = policy.lockEligibleStudent(studentId, bookId);
        Book book = books.findByIdForUpdate(bookId)
                .filter(Book::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Book", bookId));
        if (reservations.findByStudentIdAndBookIdAndStatusIn(studentId, bookId, OPEN).isPresent()) {
            throw new BusinessException("There is already an active request for this book");
        }
        int max = properties.reservation().maxActive();
        if (reservations.countByStudentIdAndStatusIn(studentId, OPEN) >= max) {
            throw new BusinessException("Only " + max + " active requests are allowed");
        }
        Reservation reservation = new Reservation();
        reservation.setBook(book);
        reservation.setStudent(student);
        reservation.setReservedAt(clock.instant());
        reservations.save(reservation);
        queue.rebalance(book);
        return ReservationResponse.from(reservation);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ReservationResponse cancel(Long id, AppUser actor) {
        Long bookId = reservations.findBookIdByReservationId(id)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation", id));
        Book book = books.findByIdForUpdate(bookId).orElseThrow();
        Reservation reservation = reservations.findById(id).orElseThrow();
        if (!actor.isStaff() && !reservation.getStudent().getId().equals(actor.id())) {
            throw new AccessDeniedException("Not your reservation");
        }
        if (!OPEN.contains(reservation.getStatus())) {
            throw new BusinessException("This request is no longer active");
        }
        reservation.setStatus(ReservationStatus.CANCELLED);
        queue.rebalance(book);
        return ReservationResponse.from(reservation);
    }

    /** Used when an account is deactivated. */
    @Transactional
    public void cancelAllForStudent(Long studentId) {
        for (Reservation reservation : reservations.findByStudentIdAndStatusIn(studentId, OPEN)) {
            Book book = books.findByIdForUpdate(reservation.getBook().getId()).orElseThrow();
            reservation.setStatus(ReservationStatus.CANCELLED);
            queue.rebalance(book);
        }
    }

    /** Releases holds nobody collected and passes the copy to the next student. */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void expireHolds() {
        for (Long bookId : reservations.findBookIdsWithExpiredHolds(clock.instant())) {
            queue.rebalance(books.findByIdForUpdate(bookId).orElseThrow());
        }
    }

    @Transactional(readOnly = true)
    public PageResponse<ReservationResponse> search(Long studentId, ReservationStatus status, int page, int size) {
        return PageResponse.of(reservations.search(studentId, status, Paging.newestFirst(page, size)),
                ReservationResponse::from);
    }
}
