# Fieldwork student management

A Wipro TalentNext practice project for keeping student registration, course and assessment records together. React provides the capstone interface. Angular provides a second student dashboard. The [lab index](documentation/Labs.md) maps each exercise to the shared source. See the [architecture diagrams and API reference](documentation/Architecture.md).

## Quick start on Windows

Use JDK 21, Maven 3.9 and Node 22 LTS. From this folder run the following in PowerShell.

```powershell
mvn.cmd -f backend/pom.xml package
Set-Location frontend
npm.cmd ci
npm.cmd run build
Set-Location ..
.\Run.ps1
```

The launcher prints temporary local credentials when passwords are unset. Keep this terminal open. After the monolith starts, open http://localhost:5173/students and sign in as Admin. The home page uses sample data. The Students tab uses the live API. Local mode uses an empty H2 database that resets on exit. Check monolith.log if Java is still starting. Use a fresh PowerShell session when changing modes.

For Angular against the monolith run `npm.cmd run angular -- --proxy-config mono.json` from frontend in a second terminal, then visit http://localhost:4200/home. For the distributed backend use `npm.cmd run angular`. 

## Distributed setup

Set DB_PASSWORD and MYSQL_ROOT_PASSWORD in the shell to separate local secrets. Ensure DB_URL and MONO are unset. For repeatable logins optionally set ADMIN_PASSWORD, FACULTY_PASSWORD and STUDENT_PASSWORD. Keep credentials out of Git. With Docker Compose available run

```powershell
docker compose up -d
docker compose logs mysql
.\Run.ps1 -Distributed
```

Wait for MySQL to accept connections before starting Java. Compose runs [init.sql](database/init.sql) on a fresh volume. For an existing MySQL installation create the campus user first and run that script as a database administrator. The monolith uses campusdb when run directly without the H2 override. Hibernate creates its relationship tables. Kafka listens on port 9092. Student Service declares student-events on startup.

## Live walkthrough

1. Check http://localhost:8761 for STUDENT-SERVICE, COURSE-SERVICE, MARKS-SERVICE and API-GATEWAY. Give discovery time to refresh. Visit http://localhost:8081/swagger-ui/index.html and execute POST /students/login. Copy the returned token into Authorize and try GET /students. Course and Marks have the same Swagger path on 8082 and 8083.
2. Register a student, search by roll number and open Profile. Create a course and use the displayed IDs to add a mark. Inspect GET /api/marks/notifications for the registration. Run [verify.sql](database/verify.sql) before deleting test data.
3. Import the [Postman collection](documentation/Campus.postman_collection.json). Set its password locally to the Admin password. Run in order on a fresh distributed lab database. The collection creates and removes its test records. To compare direct access, use the service port without /api and reuse the bearer token. In monolith mode use http://localhost:8090 as base and skip catalog, circuit and notifications.
4. Sign in as Faculty and edit a course. Sign in as Student and check that write controls are hidden. The API returns 403 for student writes.
5. Call GET /api/students/catalog while Course is healthy. Stop only the lab Course process using the PID in course-service.log. Call the endpoint four times. Expect a fallback and OPEN. Check GET /api/students/circuit after ten seconds for HALF_OPEN. Restart Course with the original environment and wait for discovery. Two successful trial calls return the breaker to CLOSED. For a clean restart of all modules stop the launcher and run it again.
6. End the launcher with Ctrl+C. Use docker compose down to stop infrastructure. The named MySQL volume persists.

## Repeatable checks

Run `mvn.cmd -f backend/pom.xml test` for JUnit, Mockito and MockMvc. After packaging and building both clients, run `node demo.mjs` from frontend with Edge installed. This starts an isolated monolith on port 18090 and serves the built clients on port 15173. It checks role denial, form validation and React CRUD and captures dashboards in documentation. No Docker services are needed for this check.

The source is organized as one local Git repository. No remote URL is configured.

## Automated distributed demonstration

Set JAVA_HOME to the JDK directory. From the repository root after building the applications run

```powershell
mvn.cmd -f integration/pom.xml dependency:copy-dependencies
node integration/check.mjs
```

This test runs a single Kafka broker, Eureka, the gateway and the three services on loopback with separate in-memory databases. It reads the Postman collection, substitutes the run's credentials and generated IDs, and checks the expected HTTP statuses through the gateway. It checks notification delivery and service recovery by stopping and restarting the test Course JVM. It requires free ports 18080 through 18083, 18761, 19092 and 19093. Look under integration/target/run-* for service logs. Windows users with MySQL Server 8.0 can independently run database/Check.ps1 to validate the schema and queries against a temporary instance.

## Dashboard screenshots

![React student directory](documentation/react.png)

![Angular student dashboard](documentation/angular.png)
