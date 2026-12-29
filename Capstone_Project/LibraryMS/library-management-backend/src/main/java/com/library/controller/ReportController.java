package com.library.controller;

import com.library.service.ReportService;
import com.library.util.ReportExporter;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class ReportController {
    private final ReportService reports;

    /** type: issues, overdue, fines or inventory. format: json, xlsx or pdf. */
    @GetMapping("/{type}")
    public ResponseEntity<?> report(
            @PathVariable String type,
            @RequestParam(defaultValue = "json") String format,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        ReportService.ReportTable table = reports.build(type, from, to);
        return switch (format) {
            case "xlsx" -> file(ReportExporter.toExcel(table), type + "-report.xlsx",
                    MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
            case "pdf" -> file(ReportExporter.toPdf(table), type + "-report.pdf", MediaType.APPLICATION_PDF);
            default -> ResponseEntity.ok(table);
        };
    }

    private ResponseEntity<byte[]> file(byte[] bytes, String name, MediaType type) {
        return ResponseEntity.ok()
                .contentType(type)
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment().filename(name).build().toString())
                .body(bytes);
    }
}
