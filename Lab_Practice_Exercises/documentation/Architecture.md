# Fieldwork architecture

Registrars maintain student profiles. Faculty maintain courses and assessment results. Students can read the teaching dataset. This lab uses synthetic records and shared role accounts. All authenticated users can see all records.

## Single application

```mermaid
flowchart LR
 Browser --> REST
 subgraph Spring_Boot_8090
 REST --> Student
 REST --> Course
 REST --> Mark
 Student --> Department
 Student --> Course
 Mark -. student and course identifiers .-> Student
 end
 Student --> campusdb
 Course --> campusdb
 Mark --> campusdb
```

The monolith shares a process, release and database. Student owns a single Address and joins many Courses through student_courses. Department has many Students through unit_id. Create a course first, then send its ID in the student's courses array. The service resolves departments by name. Marks reference identifiers. The student marks field is an independent summary score, not an automatically computed average.

## Distributed application

```mermaid
flowchart TD
 R[React 5173] --> G[Gateway 8080]
 A[Angular 4200] --> G
 G --> S[Student 8081]
 G --> C[Course 8082]
 G --> M[Marks 8083]
 G -. lookup .-> E[Eureka 8761]
 S & C & M -. registration .-> E
 S -- Feign and LoadBalancer --> C
 S -- registration after commit --> K[Kafka student-events]
 K --> M
 S --> studentdb
 C --> coursedb
 M --> marksdb
```

Each service can be released separately. Each validates the bearer token locally. The gateway removes /api and resolves service names through Eureka. Direct port access removes the gateway hop and retains authorization. Separate schemas make cross-service foreign keys impractical. The lab accepts numeric references without checking remote existence. Delete marks before their parent records. Notifications are the latest 50 messages in memory. Kafka delivery is asynchronous. A failed send can leave a committed registration without a notification.

## API reference

Prefix paths with /api through the gateway. POST /students/login accepts username and password and returns a token valid for 30 minutes. Use the exact role spelling Admin, Faculty or Student. Clients keep tokens in memory. Reloading signs out.

| Resource | Fields | Write access |
|---|---|---|
| /students | studentId, studentName, department, email, rollNumber, gender, marks | Admin |
| /courses | courseId, courseName | Admin and Faculty |
| /marks | markId, studentId, courseId, score | Admin and Faculty |

GET a collection or append /{id} for one record. POST creates (201), PUT /{id} replaces (200), DELETE /{id} returns 204. Validation errors return 400, missing credentials 401, insufficient access 403, missing records 404 and duplicate student emails 409. Student queries support zero-based page, size 1–500, sort by studentId, marks or studentName, desc, department and exclusive minimum. Angular loads the first 500 for local sorting and pagination. React loads consecutive pages.

## Review and debugging

- A duplicate email may pass a preliminary check during concurrent requests. The unique database constraint and conflict handler cover the race. For a larger project use separate request DTOs to restrict relationship updates.
- A LazyInitializationException means a relationship was accessed after its session closed. Inspect the serialization stack, exercise GET by ID and inspect generated SQL. The monolith loads courses eagerly for this lab. For large datasets use explicit DTO projections and a bounded query.
- An ambiguous Query import occurs when both Jakarta Persistence and Spring Data contribute that name. Qualify the Spring annotation, then compile both modules.
- For a gateway 503 check the Eureka registry, service name and health before changing the frontend proxy. A 401 often follows a reload or a mismatch in JWT_SECRET.
- Before production use individual identities, record-level authorization, HTTPS, managed secrets, separate database users, versioned migrations and a transactional event outbox. The lab's local role passwords come from process environment variables.
