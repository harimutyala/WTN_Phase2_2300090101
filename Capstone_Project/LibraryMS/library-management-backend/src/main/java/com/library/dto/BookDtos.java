package com.library.dto;

import com.library.entity.Book;
import com.library.entity.Category;
import jakarta.validation.constraints.*;

import java.time.Instant;

public final class BookDtos {
    public record BookRequest(
            @NotBlank @Pattern(regexp = "^[0-9Xx -]{10,20}$", message = "ISBN must be 10-13 digits (hyphens allowed)") String isbn,
            @NotBlank @Size(max = 200) String title,
            @NotBlank @Size(max = 150) String author,
            @Size(max = 150) String publisher,
            @NotNull Long categoryId,
            @Min(1000) @Max(2100) Integer publicationYear,
            @Size(max = 4000) String description,
            @NotNull @Min(0) @Max(10000) Integer totalCopies,
            @Size(max = 50) String shelfLocation) {}

    public record BookResponse(Long id, String isbn, String title, String author, String publisher,
                               Long categoryId, String categoryName, Integer publicationYear, String description,
                               int totalCopies, int availableCopies, String shelfLocation, String coverUrl,
                               Instant createdAt) {
        public static BookResponse from(Book b) {
            return new BookResponse(b.getId(), b.getIsbn(), b.getTitle(), b.getAuthor(), b.getPublisher(),
                    b.getCategory().getId(), b.getCategory().getName(), b.getPublicationYear(), b.getDescription(),
                    b.getTotalCopies(), b.getAvailableCopies(), b.getShelfLocation(),
                    b.getCoverImage() == null ? null : "/api/covers/" + b.getCoverImage(), b.getCreatedAt());
        }
    }

    public record CategoryRequest(@NotBlank @Size(max = 80) String name, @Size(max = 255) String description) {}

    public record CategoryResponse(Long id, String name, String description) {
        public static CategoryResponse from(Category c) {
            return new CategoryResponse(c.getId(), c.getName(), c.getDescription());
        }
    }

    private BookDtos() {}
}
