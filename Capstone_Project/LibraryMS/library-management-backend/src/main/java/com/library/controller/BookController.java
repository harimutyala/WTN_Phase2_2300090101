package com.library.controller;

import com.library.dto.BookDtos.BookRequest;
import com.library.dto.BookDtos.BookResponse;
import com.library.dto.PageResponse;
import com.library.service.BookService;
import com.library.service.CoverStorageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class BookController {
    private final BookService books;
    private final CoverStorageService covers;

    @GetMapping("/books")
    public PageResponse<BookResponse> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String author,
            @RequestParam(required = false) String isbn,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(defaultValue = "false") boolean availableOnly,
            @RequestParam(defaultValue = "title") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return books.search(q, title, author, isbn, categoryId, availableOnly, sort, page, size);
    }

    @GetMapping("/books/{id}")
    public BookResponse get(@PathVariable Long id) {
        return books.get(id);
    }

    @PostMapping("/books")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public BookResponse create(@Valid @RequestBody BookRequest request) {
        return books.create(request);
    }

    @PutMapping("/books/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public BookResponse update(@PathVariable Long id, @Valid @RequestBody BookRequest request) {
        return books.update(id, request);
    }

    @DeleteMapping("/books/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        books.delete(id);
    }

    @PostMapping(value = "/books/{id}/cover", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public BookResponse uploadCover(@PathVariable Long id, @RequestPart("file") MultipartFile file) {
        return books.updateCover(id, file);
    }

    @GetMapping("/covers/{name}")
    public ResponseEntity<Resource> cover(@PathVariable String name) {
        Resource image = covers.load(name);
        return ResponseEntity.ok()
                .contentType(covers.typeOf(name))
                .cacheControl(CacheControl.maxAge(7, TimeUnit.DAYS))
                .body(image);
    }
}
