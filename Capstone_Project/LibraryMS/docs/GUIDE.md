# Phases 2–10

Run commands are in the [README](../README.md). Paths below are relative to `library-management-backend/src/main/java/com/library` (backend) or `library-management-frontend/src` (frontend).

## Phase 2: Spring Boot setup

- `pom.xml` lists the dependencies; `application.yml` holds all settings.
- Flyway runs `db/migration/V1__schema.sql` once. Hibernate is set to `validate`, so a mismatch between entities and tables stops startup instead of silently changing your data.
- To change the schema later, add `V2__description.sql`. Never edit an applied migration.

**Run:** `mvn spring-boot:run` · **Test:** <http://localhost:8080/api/books> returns JSON.

## Phase 3: Entities and relationships

`entity/` has one class per table, all extending `BaseEntity` (id and timestamps). Relations are loaded lazily, and queries that need them say so with `@EntityGraph`, which avoids one extra query per row.

**Test:** startup succeeds only if every mapping matches the schema.

## Phase 4: Repositories, services, controllers

| Method and path | Who |
|---|---|
| `POST /api/auth/register`, `POST /api/auth/login` | anyone |
| `GET /api/books`, `GET /api/books/{id}`, `GET /api/categories` | anyone |
| `POST/PUT/DELETE /api/books…`, `POST /api/books/{id}/cover`, category changes | admin |
| `GET /api/users` | admin; librarian (students only) |
| `GET/PUT /api/users/{id}` | admin, or yourself (librarians may view students) |
| `POST/DELETE /api/users…` | admin |
| `GET/PUT /api/users/me`, `PUT /api/users/me/password` | logged in |
| `POST /api/issues`, `GET /api/issues`, `PUT /api/issues/{id}/return` | staff |
| `GET /api/issues/student/{studentId}` | staff, or that student |
| `POST/GET /api/reservations`, `PUT /api/reservations/{id}/cancel` | logged in (students: own only) |
| `GET /api/fines` / `PUT /api/fines/{id}/pay` | own or all / staff |
| `GET /api/dashboard/admin`, `/librarian`, `/student` | that role (admin may use librarian) |
| `GET /api/reports/{issues,overdue,fines,inventory}?format=json,xlsx,pdf` | admin |
| `GET /api/notifications` | logged in |

**Why locking:** issuing is "check, then change". Without row locks, two librarians could both see one free copy and both issue it. `IssueService` locks the student, then the book, inside one transaction.

**Test:** [api-tests.http](api-tests.http).

## Phase 5: JWT and roles

1. Login checks the BCrypt hash and returns a signed token.
2. The browser sends `Authorization: Bearer <token>`.
3. `JwtAuthenticationFilter` verifies it and reloads the user, so deactivating an account works immediately.
4. `SecurityConfig` protects URLs; `@PreAuthorize` protects individual methods.

**Test:** call `/api/users` with no token (401), with a student token (403), with an admin token (200).

## Phase 6: React setup

Vite, Tailwind (colors in `index.css`), React Router, Axios.

| Folder | Contents |
|---|---|
| `services/` | Axios instance and one function per endpoint |
| `context/` | Who is logged in |
| `routes/` | `ProtectedRoute` |
| `layouts/` | Public header, and sidebar + top bar |
| `components/` | Tables, dialogs, forms, charts, pickers |
| `hooks/` | Data loading and search debounce |
| `pages/` | One file per page |

To use another backend address, copy `.env.example` to `.env`.

## Phase 7: Pages and dashboards

| Page | URL | Page | URL |
|---|---|---|---|
| Home | `/` | Return Book | `/return` |
| Login | `/login` | Borrowing History | `/history` |
| Registration | `/register` | Overdue Books | `/overdue` |
| Admin Dashboard | `/admin` | Fine Management | `/fines` |
| Student Dashboard | `/student` | User Management | `/users` |
| Librarian Dashboard | `/librarian` | Profile | `/profile` |
| Book Management | `/manage/books` | Reports | `/reports` |
| Add / Edit Book | `/manage/books/new`, `/:id/edit` | Reservations | `/reservations` |
| Book Catalog / Details | `/catalog`, `/books/:id` | Issue Book | `/issue` |

"Total Books" on the dashboard counts copies, not titles. "Recently viewed" is kept in the browser, not the database.

## Phase 8: Connecting frontend and backend

- `services/api.js` adds the token to every request and logs you out on a 401.
- The backend only accepts browser calls from `ALLOWED_ORIGINS` (default `http://localhost:5173`).

| Problem | Cause |
|---|---|
| "Cannot reach the server" | Backend is not running, or `VITE_API_URL` is wrong |
| CORS error in the browser console | Frontend address is not in `ALLOWED_ORIGINS` |
| `Access denied for user` at startup | Wrong `DB_USERNAME` or `DB_PASSWORD` |
| Port 8080 already in use | Set `SERVER_PORT`, and `VITE_API_URL` to match |

## Phase 9: Issue and return

Try it with the demo data:

1. Student: open a book and choose **Request issue**.
2. Librarian: **Reservations → Issue**. Availability drops by one.
3. **Return Book**: return a book shown as OVERDUE (Ravi and Meera have one each). A fine appears.
4. Try issuing another book to that student: refused until the fine is paid.
5. **Fines → Mark paid**, then issue again.

Email is optional: set `MAIL_ENABLED=true`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM`. In-app notifications work without it.

## Phase 10: Testing and deployment

**Automated tests** (in-memory database, MySQL not needed):

```powershell
cd library-management-backend
mvn test
```

**Production builds**

```powershell
mvn -DskipTests package      # backend  -> target/library-management-backend-1.0.0.jar
npm run build                # frontend -> dist/
```

**Docker:** copy `.env.example` to `.env`, fill it in, run `docker compose up --build`, open <http://localhost>. These Docker files have not been run yet, because Docker was not installed on the development machine.

**Before going public**

- Put HTTPS in front; tokens and passwords must not travel over plain HTTP.
- Never enable the `demo` profile.
- Back up the database and the `uploads` folder.
- Not built yet: login rate limiting, password reset, and verification that a registering student owns the student ID they type.
- The token is kept in `localStorage`, which any injected script could read. React escapes output, but an HttpOnly cookie would be the stronger choice for a sensitive deployment.
