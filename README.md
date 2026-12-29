# Library Management System

**Wipro TalentNext · Phase 2 · Capstone project**

LibraryMS tracks a book from the moment a student finds it in the catalog to the day it returns to the shelf. When the last copy is on loan, students can join a queue. On return, the system holds the copy for the next reader and calculates any overdue fine.

[Run locally](#run-locally) · [Demo accounts](#demo-accounts) · [Configuration](#configuration) · [Tests](#tests) · [Practice labs](#practice-labs)

## What each role can do

| Role | Workflows |
| --- | --- |
| Student | Search the catalog, reserve unavailable titles, track due dates and review fines. |
| Librarian | Issue loans, record returns and mark fines paid at the desk. |
| Administrator | Manage books, copies and accounts. Review activity and export borrowing, overdue, fine and inventory reports as PDF or Excel. |

## How it works

| Layer | Technology | Responsibility |
| --- | --- | --- |
| Web application | React 19, Vite, Axios, Recharts | Role-specific views, forms and dashboards |
| REST API | Java 17, Spring Boot 4, Spring Security | JWT authentication, permissions and lending rules |
| Storage | Spring Data JPA, MySQL 8, Flyway | Persistent records, transactional updates and schema migrations |
| Integration tests | JUnit, MockMvc, H2 | API requests and database checks in isolation |

## Run locally

Install Git, JDK 17 or later, Maven 3.9+, Node.js 22.12+ with npm, and MySQL 8. Start MySQL on port 3306. Use a local MySQL account with permission to create the `library_demo` database and its tables.

### 1. Clone the repository

```powershell
git clone https://github.com/harimutyala/WTN_Phase2_2300090101.git
Set-Location WTN_Phase2_2300090101
```

### 2. Start the API

Run these commands in PowerShell from the repository root. Keep this terminal open.

```powershell
Set-Location Capstone_Project/LibraryMS/library-management-backend
$env:DB_URL = "jdbc:mysql://localhost:3306/library_demo?createDatabaseIfNotExist=true&serverTimezone=UTC"
$env:DB_USERNAME = Read-Host "MySQL username"
$env:DB_PASSWORD = [System.Net.NetworkCredential]::new("", (Read-Host "MySQL password" -AsSecureString)).Password
mvn spring-boot:run "-Dspring-boot.run.profiles=demo"
```

Flyway creates the schema. The demo profile adds users, books and loan history when the books table is empty. Once startup completes, open [the catalog API](http://localhost:8080/api/books) to check that it returns book data.

### 3. Start the web application

Open a second PowerShell terminal at the repository root.

```powershell
Set-Location Capstone_Project/LibraryMS/library-management-frontend
npm ci
npm run dev -- --port 5173 --strictPort
```

Open **[LibraryMS at localhost:5173](http://localhost:5173)**. Stop each process with Ctrl+C when finished. MySQL retains your changes between sessions.

## Demo accounts

> [!WARNING]
> These credentials are public. Use the demo only on a local machine with a dedicated database. Disabling the demo profile leaves existing accounts in that database.

| Role | Email | Password |
| --- | --- | --- |
| Administrator | `admin@library.test` | `Admin@123` |
| Librarian | `librarian@library.test` | `Librarian@123` |
| Student · Ravi | `ravi@library.test` | `Student@123` |
| Student · Meera | `meera@library.test` | `Student@123` |
| Student · John | `john@library.test` | `Student@123` |

### Try a reservation from start to finish

On a fresh demo database, John has the only copy of *Design Patterns*. Sign out between roles to see how a return changes what each person can do.

1. **Ravi** — Search for *Design Patterns* and reserve it. Check that it appears in your reservations.
2. **Librarian** — Find John's active loan for that title and record the return.
3. **Ravi** — Reopen your reservations. The returned copy should now be held for you.
4. **Administrator** — Open Reports, select Inventory and export the results as PDF or Excel.

For a second scenario, return Meera's overdue copy of *Introduction to Algorithms* as the librarian. Review the fine before recording a desk payment.

## Configuration

The following environment variables control the local application. Set backend values before starting Maven and frontend values before starting Vite.

| Variable | Default or purpose |
| --- | --- |
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | MySQL connection. The default database is `library_db`. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Create the first administrator when none exists. Use 8–64 characters with at least one letter and one digit. |
| `JWT_SECRET` | Use a private random value of at least 32 bytes. If omitted, restarting the API invalidates existing tokens. |
| `MAX_BOOKS`, `LOAN_DAYS` | Three concurrent loans per student and a 14-day loan period. |
| `FINE_PER_DAY` | Five currency units per overdue day. |
| `ALLOWED_ORIGINS` | Browser origin allowed by the API. Defaults to `http://localhost:5173`. |
| `VITE_API_URL` | Frontend API base URL. Defaults to `http://localhost:8080/api`. |

**Starting without sample data** — Open a fresh terminal, choose a separate empty MySQL database, and set the connection, administrator and JWT variables above. Run `mvn spring-boot:run` from the backend directory without the demo flag. Start the frontend as usual and sign in with your own administrator account.

## Tests

Run these commands from the repository root to test the API and build the frontend.

```powershell
mvn -f Capstone_Project/LibraryMS/library-management-backend/pom.xml test
Set-Location Capstone_Project/LibraryMS/library-management-frontend
npm ci
npm run build
```

The 13 backend tests cover registration, access control, catalog validation, loan limits, returns, fines, reservations, cover uploads and reporting. They use an in-memory H2 database. The catalog check above verifies the separate MySQL connection.

## Practice labs

The repository also includes **Fieldwork**, a student management application for registration, courses and assessments. It has a React interface and an Angular dashboard. Run it separately from LibraryMS because both use port 5173.

Use JDK 21, Maven 3.9 and Node.js 22 LTS. In PowerShell, start at the repository root.

```powershell
Set-Location Lab_Practice_Exercises
mvn.cmd -f backend/pom.xml package
Set-Location frontend
npm.cmd ci
npm.cmd run build
Set-Location ..
.\Run.ps1
```

Open [Students](http://localhost:5173/students) and sign in with the temporary administrator credentials printed by the launcher. The home page displays sample data. The Students view uses the live API and starts with an empty H2 database that resets on exit.
