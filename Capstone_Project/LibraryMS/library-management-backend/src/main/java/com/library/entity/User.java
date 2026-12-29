package com.library.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "users")
public class User extends BaseEntity {
    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "role_id", nullable = false)
    private Role role;

    @Column(nullable = false, length = 100)
    private String fullName;

    @Column(nullable = false, unique = true, length = 150)
    private String email;

    @Column(nullable = false, length = 100)
    private String passwordHash;

    @Column(unique = true, length = 30)
    private String studentCode;

    @Column(length = 20)
    private String phone;

    @Column(length = 80)
    private String department;

    private String address;

    @Column(nullable = false)
    private boolean enabled = true;

    public RoleName roleName() {
        return role.getName();
    }
}
