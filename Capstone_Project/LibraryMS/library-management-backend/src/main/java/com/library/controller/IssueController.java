package com.library.controller;

import com.library.dto.CirculationDtos.*;
import com.library.dto.PageResponse;
import com.library.security.AppUser;
import com.library.service.IssueService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/issues")
@RequiredArgsConstructor
public class IssueController {
    private final IssueService issues;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN')")
    @ResponseStatus(HttpStatus.CREATED)
    public IssueResponse issue(@Valid @RequestBody IssueRequest request, @AuthenticationPrincipal AppUser actor) {
        return issues.issue(request, actor.id());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN')")
    public PageResponse<IssueResponse> list(@RequestParam(required = false) String status,
                                            @RequestParam(required = false) String q,
                                            @RequestParam(defaultValue = "0") int page,
                                            @RequestParam(defaultValue = "10") int size) {
        return issues.search(null, status, q, page, size);
    }

    @PutMapping("/{id}/return")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN')")
    public IssueResponse returnBook(@PathVariable Long id,
                                    @Valid @RequestBody(required = false) ReturnRequest request,
                                    @AuthenticationPrincipal AppUser actor) {
        return issues.returnBook(id, request == null ? null : request.remarks(), actor.id());
    }

    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN') or #studentId == authentication.principal.id")
    public PageResponse<IssueResponse> forStudent(@PathVariable Long studentId,
                                                  @RequestParam(required = false) String status,
                                                  @RequestParam(defaultValue = "0") int page,
                                                  @RequestParam(defaultValue = "10") int size) {
        return issues.search(studentId, status, null, page, size);
    }
}
