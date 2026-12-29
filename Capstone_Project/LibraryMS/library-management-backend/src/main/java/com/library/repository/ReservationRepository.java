package com.library.repository;

import com.library.entity.Reservation;
import com.library.entity.ReservationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    @Query("select r.book.id from Reservation r where r.id = :id")
    Optional<Long> findBookIdByReservationId(@Param("id") Long id);

    List<Reservation> findByBookIdAndStatusOrderByReservedAtAscIdAsc(Long bookId, ReservationStatus status);

    Optional<Reservation> findByStudentIdAndBookIdAndStatusIn(Long studentId, Long bookId,
                                                              Collection<ReservationStatus> statuses);

    List<Reservation> findByStudentIdAndStatusIn(Long studentId, Collection<ReservationStatus> statuses);

    List<Reservation> findByBookIdAndStatusIn(Long bookId, Collection<ReservationStatus> statuses);

    long countByStudentIdAndStatusIn(Long studentId, Collection<ReservationStatus> statuses);

    boolean existsByStudentId(Long studentId);

    @Query("select distinct r.book.id from Reservation r where r.status = com.library.entity.ReservationStatus.READY and r.expiresAt < :now")
    List<Long> findBookIdsWithExpiredHolds(@Param("now") Instant now);

    @EntityGraph(attributePaths = {"book", "student"})
    @Query("""
            select r from Reservation r
            where (:studentId is null or r.student.id = :studentId)
              and (:status is null or r.status = :status)
            """)
    Page<Reservation> search(@Param("studentId") Long studentId, @Param("status") ReservationStatus status,
                             Pageable pageable);
}
