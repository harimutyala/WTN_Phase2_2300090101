package com.library.repository;

import com.library.entity.RoleName;
import com.library.entity.User;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByStudentCode(String studentCode);

    boolean existsByRoleName(RoleName name);

    long countByRoleName(RoleName name);

    long countByRoleNameAndEnabledTrue(RoleName name);

    /** Row lock: two simultaneous issues for one student cannot both pass the borrow limit. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select u from User u where u.id = :id")
    Optional<User> findByIdForUpdate(@Param("id") Long id);

    @Query("""
            select u from User u
            where (:role is null or u.role.name = :role)
              and (:q is null or lower(u.fullName) like :q escape '!' or lower(u.email) like :q escape '!'
                   or lower(u.studentCode) like :q escape '!')
            """)
    Page<User> search(@Param("role") RoleName role, @Param("q") String q, Pageable pageable);
}
