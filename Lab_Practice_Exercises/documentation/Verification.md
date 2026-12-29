# Verification results

The Maven reactor packaged six applications on JDK 21. Four Mockito tests and one MockMvc integration test passed. Student Service was rebuilt and its tests rerun after aligning Resilience4j with Spring Cloud.

Vite and Angular production builds passed. The TypeScript program printed Dev 35 Fail and Graduate Mira 85 Pass. Headless Edge verified Admin login, student creation, read, edit and delete in React, rejection of marks above 100, Angular sign-in and disabled submission of an empty form. A Student-role write returned 403.

MySQL 8.0.40 ran init.sql and verify.sql against a temporary database. The CS average was 82 and the joined Java score was 90. The application tests used H2 separately. The Docker Compose deployment with MySQL was not exercised.

## Distributed run

The Node runner executed all 23 requests from the Postman collection against the gateway. It checked generated OpenAPI documents over HTTP. Postman desktop and Swagger UI were not operated manually. The run used a real local Kafka 3.9.1 broker, Eureka, three service processes and the gateway. The following lines were captured from the successful run.

```text
PASS Eureka
PASS OpenAPI 18081
PASS OpenAPI 18082
PASS OpenAPI 18083
PASS Gateway students
PASS Gateway courses
PASS Gateway marks
PASS Anonymous denied
PASS Admin login
PASS Create students
PASS List students
PASS Read students
PASS Duplicate
PASS Invalid marks
PASS Filter
PASS Update students
PASS Create courses
PASS List courses
PASS Read courses
PASS Update courses
PASS Create marks
PASS List marks
PASS Read marks
PASS Update marks
PASS students/catalog
PASS students/circuit
PASS marks/notifications
PASS Delete marks
PASS Delete courses
PASS Delete students
PASS Kafka registration
PASS Feign
PASS fallback OPEN
PASS HALF_OPEN
PASS CLOSED
```
