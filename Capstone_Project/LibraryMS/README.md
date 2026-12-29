# Library Management System

React + Spring Boot + MySQL, with three roles: Admin, Librarian and Student.

## Requirements

Java 17+, Maven 3.9+, Node 20.19+ (or 22.12+), MySQL 8.

## Run it locally (PowerShell)

**Terminal 1: backend** (from `library-management-backend`)

Start MySQL first. Use a dedicated demo database because the app saves changes between sessions. The demo seeds sample records only when the books table is empty.

```powershell
$env:DB_USERNAME = "root"
$env:DB_URL = "jdbc:mysql://localhost:3306/library_demo?createDatabaseIfNotExist=true&serverTimezone=UTC"
$env:DB_PASSWORD = "your-mysql-password"
mvn spring-boot:run "-Dspring-boot.run.profiles=demo"
```

The database `library_demo` and its tables are created on first start if your MySQL user has permission.

**Terminal 2: frontend** (from `library-management-frontend`)

```powershell
npm install
npm run dev
```

Open <http://localhost:5173>.

## Demo accounts (`demo` profile only)

| Role | Email | Password |
|---|---|---|
| Admin | admin@library.test | Admin@123 |
| Librarian | librarian@library.test | Librarian@123 |
| Student | ravi@library.test, meera@library.test, john@library.test | Student@123 |

### Try a loan from three perspectives

Sign out between roles. On a freshly seeded database, try these steps in order.

1. As **Ravi**, check your loans and reserve *Design Patterns*. John has the only copy.
2. As **Librarian**, record John's return of *Design Patterns*. Sign back in as Ravi to see the reservation status.
3. As **Admin**, review the dashboard and export the inventory report. Compare the available copies with the catalog.

The demo uses the same API as the regular app. It needs both the backend and MySQL running.

## Run without sample data

These passwords are public. Switching profiles leaves existing demo users in the database. Start in a fresh terminal with a separate empty database, set your MySQL credentials, and replace the examples below before running without the demo profile.

```powershell
$env:ADMIN_EMAIL = "you@example.com"
$env:ADMIN_PASSWORD = "a-strong-password-1"
$env:JWT_SECRET = "at-least-32-random-characters-here"
mvn spring-boot:run
```

## Documentation

- [Phase 1: architecture, database and workflow](docs/PHASE-1-ARCHITECTURE.md)
- [Phases 2–10: what each part does, how to run and test it](docs/GUIDE.md)
- [REST requests to try](docs/api-tests.http)
