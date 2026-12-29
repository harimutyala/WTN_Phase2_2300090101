# Phase 1: Architecture, database and workflow

## Three-tier architecture

```
 Browser                      Application server                     Database
+---------------------+      +--------------------------------+      +-----------+
| React (Vite)        | HTTP | Spring Boot                    | JDBC |  MySQL 8  |
|  pages/components   | ---> |  JWT filter -> Controller      | ---> |  9 tables |
|  services (Axios)   | JSON |  -> Service -> Repository      |      |           |
|  AuthContext        | <--- |  (business rules, transactions)|      |           |
+---------------------+      +--------------------------------+      +-----------+
```

| Backend layer | Package | Job |
|---|---|---|
| Controller | `controller` | HTTP in and out, validation, who may call |
| DTO | `dto` | The JSON shapes. Entities are never sent out, so password hashes cannot leak |
| Service | `service` | Every business rule and transaction |
| Repository | `repository` | Database queries |
| Entity | `entity` | Table mappings |
| Security | `security` | JWT creation and checking, BCrypt, URL rules, CORS |
| Configuration | `config` | Business settings, clock, first-run data |
| Errors | `exception` | One JSON error format for everything |

## Database

```mermaid
erDiagram
    roles ||--o{ users : has
    categories ||--o{ books : groups
    books ||--o{ book_issues : "is lent in"
    users ||--o{ book_issues : borrows
    book_issues ||--o| book_returns : "closed by"
    book_issues ||--o| fines : "may incur"
    books ||--o{ reservations : "is requested in"
    users ||--o{ reservations : requests
    users ||--o{ notifications : receives
```

Full SQL with every key, constraint and index: [V1__schema.sql](../library-management-backend/src/main/resources/db/migration/V1__schema.sql).

| Table | Key columns | Unique | Notes |
|---|---|---|---|
| roles | name | name | ADMIN, LIBRARIAN, STUDENT |
| users | role_id, email, password_hash, student_code | email, student_code | BCrypt hash only |
| categories | name | name | |
| books | isbn, title, author, category_id, total/available copies | isbn | CHECK keeps 0 ≤ available ≤ total |
| book_issues | book_id, student_id, issued_by, issue_date, due_date, status | | |
| book_returns | issue_id, received_by, return_date, late_days | issue_id | A loan is returned once |
| fines | issue_id, amount, status, paid_at, collected_by | issue_id | |
| reservations | book_id, student_id, status, reserved_at, expires_at | | |
| notifications | user_id, type, message, reference_id, is_read | | |

Every table has `id`, `created_at` and `updated_at`.

**Normalisation (3NF):** category names, role names and member details are stored once. A fine does not repeat the student or book, because both are reached through its issue. `available_copies` is the one deliberate shortcut: it could be counted from `book_issues`, but storing it keeps catalog queries fast, and it only changes inside the same transaction as the loan.

**Not stored:** "overdue" is `ISSUED` with a due date in the past, so it can never be out of date.

## Project workflow

```
Student searches catalog -> requests a book
    free copy?  yes -> reservation READY (copy held 3 days)
                no  -> reservation PENDING (waiting list)
Librarian issues the book
    checks: active account, no unpaid fine, nothing overdue, under 3 books,
            not already holding this title, a copy not held for someone else
    -> book_issues row, available_copies - 1, reservation FULFILLED, notification
Librarian accepts the return
    -> book_returns row, available_copies + 1,
       fine = late days x ₹5 (if late), next person in the queue gets the copy
Every morning (06:00) -> expire unclaimed holds, send overdue and due-soon notices
```

## Settings

All in `application.yml` under `library:`; each main one can be overridden by an environment variable.

| Rule | Default | Variable |
|---|---|---|
| Books per student | 3 | `MAX_BOOKS` |
| Loan length | 14 days | `LOAN_DAYS` |
| Fine per late day | 5 | `FINE_PER_DAY` |
| Time zone for "today" | Asia/Kolkata | `LIBRARY_TIME_ZONE` |
| Login lifetime | 480 minutes | `JWT_EXPIRY_MINUTES` |
| Hold length, active requests | 3 days, 3 | edit `application.yml` |
