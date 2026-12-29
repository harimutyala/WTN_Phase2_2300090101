package com.library.controller;

import com.library.dto.CirculationDtos.*;
import com.library.dto.PageResponse;
import com.library.entity.ReservationStatus;
import com.library.exception.BusinessException;
import com.library.security.AppUser;
import com.library.service.ReservationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reservations")
@RequiredArgsConstructor
public class ReservationController {
    private final ReservationService reservations;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReservationResponse reserve(@Valid @RequestBody ReservationRequest request,
                                       @AuthenticationPrincipal AppUser actor) {
        // A student can only reserve for themself, whatever the request body says.
        Long studentId = actor.isStaff() ? request.studentId() : actor.id();
        if (studentId == null) {
            throw new BusinessException("Choose a student for this reservation");
        }
        return reservations.reserve(request.bookId(), studentId);
    }

    @GetMapping
    public PageResponse<ReservationResponse> list(@RequestParam(required = false) ReservationStatus status,
                                                  @RequestParam(defaultValue = "0") int page,
                                                  @RequestParam(defaultValue = "10") int size,
                                                  @AuthenticationPrincipal AppUser actor) {
        return reservations.search(actor.isStaff() ? null : actor.id(), status, page, size);
    }

    @PutMapping("/{id}/cancel")
    public ReservationResponse cancel(@PathVariable Long id, @AuthenticationPrincipal AppUser actor) {
        return reservations.cancel(id, actor);
    }
}
