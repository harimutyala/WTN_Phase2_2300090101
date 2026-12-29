package com.library.repository;

import com.library.entity.BookReturn;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookReturnRepository extends JpaRepository<BookReturn, Long> {
    boolean existsByReceivedById(Long userId);
}
