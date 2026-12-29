package com.library.controller;

import com.library.dto.DashboardDtos.AdminDashboard;
import com.library.dto.DashboardDtos.StudentDashboard;
import com.library.security.AppUser;
import com.library.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {
    private final DashboardService dashboard;

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public AdminDashboard admin() {
        return dashboard.staffDashboard(true);
    }

    /** Same figures without money totals. */
    @GetMapping("/librarian")
    @PreAuthorize("hasAnyRole('ADMIN','LIBRARIAN')")
    public AdminDashboard librarian() {
        return dashboard.staffDashboard(false);
    }

    @GetMapping("/student")
    @PreAuthorize("hasRole('STUDENT')")
    public StudentDashboard student(@AuthenticationPrincipal AppUser actor) {
        return dashboard.studentDashboard(actor.id());
    }
}
