package com.library.controller;

import com.library.dto.CirculationDtos.FineResponse;
import com.library.dto.PageResponse;
import com.library.entity.FineStatus;
import com.library.security.AppUser;
import com.library.service.FineService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/fines")
@RequiredArgsConstructor
public class FineController {
    private final FineService fines;

    @GetMapping
    public PageResponse<FineResponse> list(@RequestParam(required = false) FineStatus status,
                                           @RequestParam(defaultValue = "0") int page,
                                           @RequestParam(defaultValue = "10") int size,
                                           @AuthenticationPrincipal AppUser actor) {
        return fines.search(actor.isStaff() ? null : actor.id(), status, page, size);
    }

    /** Staff only: students cannot mark their own fines as paid. */
    @PutMapping("/{id}/pay")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN')")
    public FineResponse pay(@PathVariable Long id, @AuthenticationPrincipal AppUser actor) {
        return fines.pay(id, actor.id());
    }
}
