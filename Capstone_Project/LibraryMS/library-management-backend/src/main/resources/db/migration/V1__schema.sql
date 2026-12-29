-- Library Management System schema (MySQL 8). Applied automatically by Flyway at startup.

CREATE TABLE roles (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(20) NOT NULL,
    created_at  DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at  DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_roles_name UNIQUE (name)
) ENGINE=InnoDB;

CREATE TABLE users (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    role_id       BIGINT       NOT NULL,
    full_name     VARCHAR(100) NOT NULL,
    email         VARCHAR(150) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    student_code  VARCHAR(30),
    phone         VARCHAR(20),
    department    VARCHAR(80),
    address       VARCHAR(255),
    enabled       BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at    DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_users_email UNIQUE (email),
    CONSTRAINT uk_users_student_code UNIQUE (student_code),
    CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles (id),
    INDEX idx_users_full_name (full_name)
) ENGINE=InnoDB;

CREATE TABLE categories (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(80) NOT NULL,
    description VARCHAR(255),
    created_at  DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at  DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_categories_name UNIQUE (name)
) ENGINE=InnoDB;

CREATE TABLE books (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    isbn             VARCHAR(20)  NOT NULL,
    title            VARCHAR(200) NOT NULL,
    author           VARCHAR(150) NOT NULL,
    publisher        VARCHAR(150),
    category_id      BIGINT       NOT NULL,
    publication_year INT,
    description      VARCHAR(4000),
    total_copies     INT          NOT NULL,
    available_copies INT          NOT NULL,
    shelf_location   VARCHAR(50),
    cover_image      VARCHAR(100),
    active           BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at       DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at       DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_books_isbn UNIQUE (isbn),
    CONSTRAINT fk_books_category FOREIGN KEY (category_id) REFERENCES categories (id),
    CONSTRAINT ck_books_copies CHECK (total_copies >= 0 AND available_copies >= 0 AND available_copies <= total_copies),
    INDEX idx_books_title (title),
    INDEX idx_books_author (author)
) ENGINE=InnoDB;

CREATE TABLE book_issues (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    book_id    BIGINT      NOT NULL,
    student_id BIGINT      NOT NULL,
    issued_by  BIGINT      NOT NULL,
    issue_date DATE        NOT NULL,
    due_date   DATE        NOT NULL,
    status     VARCHAR(20) NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_issues_book FOREIGN KEY (book_id) REFERENCES books (id),
    CONSTRAINT fk_issues_student FOREIGN KEY (student_id) REFERENCES users (id),
    CONSTRAINT fk_issues_issued_by FOREIGN KEY (issued_by) REFERENCES users (id),
    INDEX idx_issues_student_status (student_id, status),
    INDEX idx_issues_status_due (status, due_date),
    INDEX idx_issues_issue_date (issue_date)
) ENGINE=InnoDB;

CREATE TABLE book_returns (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    issue_id    BIGINT      NOT NULL,
    received_by BIGINT      NOT NULL,
    return_date DATE        NOT NULL,
    late_days   INT         NOT NULL DEFAULT 0,
    remarks     VARCHAR(255),
    created_at  DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at  DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_returns_issue UNIQUE (issue_id),
    CONSTRAINT fk_returns_issue FOREIGN KEY (issue_id) REFERENCES book_issues (id),
    CONSTRAINT fk_returns_received_by FOREIGN KEY (received_by) REFERENCES users (id)
) ENGINE=InnoDB;

CREATE TABLE reservations (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    book_id     BIGINT      NOT NULL,
    student_id  BIGINT      NOT NULL,
    status      VARCHAR(20) NOT NULL,
    reserved_at DATETIME(6) NOT NULL,
    expires_at  DATETIME(6),
    created_at  DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at  DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_reservations_book FOREIGN KEY (book_id) REFERENCES books (id),
    CONSTRAINT fk_reservations_student FOREIGN KEY (student_id) REFERENCES users (id),
    INDEX idx_reservations_book_status (book_id, status, reserved_at),
    INDEX idx_reservations_student_status (student_id, status)
) ENGINE=InnoDB;

CREATE TABLE fines (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    issue_id     BIGINT        NOT NULL,
    amount       DECIMAL(10,2) NOT NULL,
    status       VARCHAR(20)   NOT NULL,
    paid_at      DATETIME(6),
    collected_by BIGINT,
    created_at   DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at   DATETIME(6)   NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_fines_issue UNIQUE (issue_id),
    CONSTRAINT fk_fines_issue FOREIGN KEY (issue_id) REFERENCES book_issues (id),
    CONSTRAINT fk_fines_collected_by FOREIGN KEY (collected_by) REFERENCES users (id),
    CONSTRAINT ck_fines_amount CHECK (amount >= 0),
    INDEX idx_fines_status (status)
) ENGINE=InnoDB;

CREATE TABLE notifications (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id      BIGINT       NOT NULL,
    type         VARCHAR(30)  NOT NULL,
    message      VARCHAR(500) NOT NULL,
    reference_id BIGINT       NOT NULL,
    is_read      BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at   DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at   DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_notifications_user_read (user_id, is_read, created_at),
    INDEX idx_notifications_reference (user_id, type, reference_id)
) ENGINE=InnoDB;

INSERT INTO roles (name) VALUES ('ADMIN'), ('LIBRARIAN'), ('STUDENT');

INSERT INTO categories (name, description) VALUES
    ('Computer Science', 'Programming, algorithms and systems'),
    ('Mathematics', 'Pure and applied mathematics'),
    ('Science', 'Physics, chemistry and biology'),
    ('Literature', 'Fiction and classics'),
    ('History', 'World and regional history'),
    ('Management', 'Business and management');
