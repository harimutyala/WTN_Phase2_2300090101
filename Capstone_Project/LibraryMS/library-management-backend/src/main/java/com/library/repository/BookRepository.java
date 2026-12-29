package com.library.repository;

import com.library.entity.Book;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BookRepository extends JpaRepository<Book, Long> {
    Optional<Book> findByIsbn(String isbn);

    boolean existsByCategoryId(Long categoryId);

    @EntityGraph(attributePaths = "category")
    Optional<Book> findByIdAndActiveTrue(Long id);

    /** Row lock: only one transaction at a time may change a book's available copies. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select b from Book b where b.id = :id")
    Optional<Book> findByIdForUpdate(@Param("id") Long id);

    @EntityGraph(attributePaths = "category")
    @Query("""
            select b from Book b
            where b.active = true
              and (:categoryId is null or b.category.id = :categoryId)
              and (:availableOnly = false or b.availableCopies > 0)
              and (:title is null or lower(b.title) like :title escape '!')
              and (:author is null or lower(b.author) like :author escape '!')
              and (:isbn is null or lower(b.isbn) like :isbn escape '!')
              and (:q is null or lower(b.title) like :q escape '!' or lower(b.author) like :q escape '!'
                   or lower(b.isbn) like :q escape '!' or lower(b.category.name) like :q escape '!')
            """)
    Page<Book> search(@Param("q") String q, @Param("title") String title, @Param("author") String author,
                      @Param("isbn") String isbn, @Param("categoryId") Long categoryId,
                      @Param("availableOnly") boolean availableOnly, Pageable pageable);

    @Query("select coalesce(sum(b.totalCopies), 0) from Book b where b.active = true")
    long sumTotalCopies();

    @Query("select coalesce(sum(b.availableCopies), 0) from Book b where b.active = true")
    long sumAvailableCopies();

    @EntityGraph(attributePaths = "category")
    List<Book> findTop5ByActiveTrueOrderByCreatedAtDescIdDesc();

    @EntityGraph(attributePaths = "category")
    List<Book> findByActiveTrueOrderByTitle();

    @Query("select b.category.name, sum(b.totalCopies) from Book b where b.active = true group by b.category.name order by b.category.name")
    List<Object[]> copiesByCategory();
}
