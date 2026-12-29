package com.library.service;

import com.library.dto.BookDtos.BookRequest;
import com.library.dto.BookDtos.BookResponse;
import com.library.dto.PageResponse;
import com.library.entity.*;
import com.library.exception.BusinessException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.*;
import com.library.util.Paging;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class BookService {
    /** Only these sort keys are accepted from the client. */
    private static final Map<String, Sort> SORTS = Map.of(
            "title", Sort.by("title"),
            "author", Sort.by("author"),
            "newest", Sort.by(Sort.Direction.DESC, "createdAt", "id"));

    private final BookRepository books;
    private final CategoryRepository categories;
    private final BookIssueRepository issues;
    private final ReservationRepository reservations;
    private final ReservationQueue queue;
    private final CoverStorageService covers;

    @Transactional(readOnly = true)
    public PageResponse<BookResponse> search(String q, String title, String author, String isbn, Long categoryId,
                                             boolean availableOnly, String sort, int page, int size) {
        return PageResponse.of(books.search(Paging.like(q), Paging.like(title), Paging.like(author),
                Paging.like(isbn), categoryId, availableOnly,
                Paging.of(page, size, SORTS.getOrDefault(sort, SORTS.get("title")))), BookResponse::from);
    }

    @Transactional(readOnly = true)
    public BookResponse get(Long id) {
        return BookResponse.from(books.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book", id)));
    }

    @Transactional
    public BookResponse create(BookRequest request) {
        String isbn = normaliseIsbn(request.isbn());
        Book book = books.findByIsbn(isbn).orElse(null);
        if (book != null && book.isActive()) {
            throw new BusinessException("A book with ISBN " + isbn + " already exists");
        }
        if (book == null) {
            book = new Book();
        }
        // A previously removed book is restored; none of its copies can be out.
        apply(book, request, isbn);
        book.setActive(true);
        book.setTotalCopies(request.totalCopies());
        book.setAvailableCopies(request.totalCopies());
        return BookResponse.from(books.save(book));
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public BookResponse update(Long id, BookRequest request) {
        Book book = lockActive(id);
        String isbn = normaliseIsbn(request.isbn());
        books.findByIsbn(isbn).filter(other -> !other.getId().equals(id)).ifPresent(other -> {
            throw new BusinessException("A book with ISBN " + isbn + " already exists");
        });
        int issued = book.getTotalCopies() - book.getAvailableCopies();
        if (request.totalCopies() < issued) {
            throw new BusinessException("Total copies cannot be less than the " + issued + " currently issued");
        }
        apply(book, request, isbn);
        book.setTotalCopies(request.totalCopies());
        book.setAvailableCopies(request.totalCopies() - issued);
        queue.rebalance(book);
        return BookResponse.from(book);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void delete(Long id) {
        Book book = lockActive(id);
        if (issues.countByBookIdAndStatus(id, IssueStatus.ISSUED) > 0) {
            throw new BusinessException("Copies of this book are still issued; they must be returned first");
        }
        reservations.findByBookIdAndStatusIn(id, List.of(ReservationStatus.PENDING, ReservationStatus.READY))
                .forEach(r -> r.setStatus(ReservationStatus.CANCELLED));
        book.setActive(false);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public BookResponse updateCover(Long id, MultipartFile file) {
        Book book = lockActive(id);
        book.setCoverImage(covers.store(file));
        return BookResponse.from(book);
    }

    private Book lockActive(Long id) {
        return books.findByIdForUpdate(id).filter(Book::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Book", id));
    }

    private void apply(Book book, BookRequest r, String isbn) {
        Category category = categories.findById(r.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", r.categoryId()));
        book.setIsbn(isbn);
        book.setTitle(r.title().trim());
        book.setAuthor(r.author().trim());
        book.setPublisher(r.publisher());
        book.setCategory(category);
        book.setPublicationYear(r.publicationYear());
        book.setDescription(r.description());
        book.setShelfLocation(r.shelfLocation());
    }

    /** "978-0-13-468599-1" and "9780134685991" are the same book. */
    private String normaliseIsbn(String raw) {
        String isbn = raw.replaceAll("[\\s-]", "").toUpperCase();
        if (!isbn.matches("\\d{13}|\\d{9}[\\dX]")) {
            throw new BusinessException("ISBN must have 10 or 13 digits");
        }
        return isbn;
    }
}
