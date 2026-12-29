# Daily practice index

Numbering follows the suggested milestones. Later exercises extend the same applications.

### Day 01 Spring REST

[Source](../backend/monolith/src/main/java/lab/StudentController.java) · Follow GET, POST, PUT and DELETE. Compare 201 and 204 in Postman.

### Day 02 Spring Data JPA

[Source](../database/init.sql) · The repository inherits save, findAll, findById and deleteById. The three derived queries follow entity field names.

### Day 03 JPA Advanced

[Source](../backend/monolith/src/main/java/lab/StudentController.java) · Inspect the mappings and JPQL. Try ?page=0&size=2&sort=marks&desc=true.

### Day 04 Validation

[Source](../backend/student-service/src/main/java/lab/Errors.java) · Submit an invalid email, duplicate record and out-of-range score.

### Day 05 Testing

[Source](../backend/student-service/src/test/java/lab/StudentServiceTest.java) · Compare mocked dependencies with the H2 MockMvc suite under monolith.

### Day 06 OpenAPI

[Source](../documentation/Architecture.md) · Use Swagger UI and compare the schemas with the collection.

### Day 07 Monolith

[Source](../backend/monolith) · Trace student to department and courses in the single-process diagram.

### Day 08 Microservices

[Source](../backend/pom.xml) · Each child has its own executable JAR and application properties.

### Day 09 Eureka and Feign

[Source](../backend/student-service/src/main/java/lab/Integration.java) · Catalog resolves course-service through the registry.

### Day 10 Gateway

[Source](../backend/api-gateway/src/main/resources/application.properties) · Compare direct and routed requests.

### Day 11 Circuit breaker

[Source](../backend/student-service/src/main/resources/application.properties) · Observe the four-call window and ten-second wait using the walkthrough.

### Day 12 Kafka

[Source](../backend/marks-service/src/main/java/lab/Notifications.java) · Compare the registered student ID with the consumer message.

### Day 13 Backend evaluation

[Source](../documentation/Campus.postman_collection.json) · Review the exception analysis and SQL checks alongside the API tests.

### Day 14 React setup

[Source](../frontend/react/src/main.jsx) · Vite loads index.html and main mounts App. Public assets can go in public. package.json defines dependencies and scripts.

### Day 15 React components

[Source](../frontend/react/src/App.jsx) · Welcome composes five cards. Header and Footer surround routed content.

### Day 16 Props and state

[Source](../frontend/react/src/App.jsx) · Try search, counter and calculator. Pass starts at a 40 average.

### Day 17 Events and lifecycle

[Source](../frontend/react/src/App.jsx) · Observe Lifecycle in the console while counting and changing routes. Effects clean up before reruns and unmount.

### Day 18 Forms

[Source](../frontend/react/src/App.jsx) · Registration uses controlled fields. Login reads an uncontrolled password ref.

### Day 19 Composition

[Source](../frontend/react/src/App.jsx) · A normal component renders props. withLogger wraps two list components. Counter delegates its display to a render function.

### Day 20 Context and routing

[Source](../frontend/react/src/App.jsx) · Auth context gates nested routes. Reload to remove the in-memory token.

### Day 21 Node and navigation

[Source](../frontend/server.mjs) · Run node server.mjs from frontend and open localhost:3000/students. Built-in modules stream a file and use a Buffer for the 404 body. npm manages external modules.

### Day 22 React integration

[Source](../frontend/demo.mjs) · Exercise student CRUD and validation against Spring.

### Day 23 React evaluation

[Source](../frontend/react/src/style.css) · Compare the recorded dashboard with the live API and demonstrate the protected profile route.

### Day 24 TypeScript

[Source](../frontend/typescript.ts) · From frontend run npx tsc typescript.ts --outDir dist --skipLibCheck then node dist/typescript.js.

### Day 25 Angular CLI

[Source](../frontend/angular.json) · Local CLI builds src/main.ts. app holds the service. Static assets can be configured under build options.

### Day 26 Bindings

[Source](../frontend/angular/src/main.ts) · Compare interpolation, property bindings, event handlers and ngModel on the profile.

### Day 27 Directives and pipes

[Source](../frontend/angular/src/main.ts) · Filter by department. The modern if, for and switch blocks replace ngIf, ngFor and ngSwitch respectively.

### Day 28 Component communication

[Source](../frontend/angular/src/main.ts) · Select a card. Child emits the selected student to Parent.

### Day 29 Lifecycle

[Source](../frontend/angular/src/main.ts) · Check the browser console for hook order. StudentComponent unsubscribes on destruction.

### Day 30 Dependency injection

[Source](../frontend/angular/src/app/service.ts) · The root injector shares StudentService and HttpClient.

### Day 31 Routing and HTTP

[Source](../frontend/angular/src/main.ts) · Follow a dynamic profile link and inspect the authenticated GET.

### Day 32 Angular forms

[Source](../frontend/angular/src/main.ts) · Toggle reactive and template forms and test invalid data.

### Day 33 Material dashboard

[Source](../frontend/angular/src/main.ts) · Sort, paginate and cancel a delete dialog.

### Day 34 Capstone architecture

[Source](../documentation/Architecture.md) · Explain the problem, ownership and service boundaries.

### Day 35 Backend development

[Source](../backend) · Build the reactor and check database isolation.

### Day 36 Communication and security

[Source](../backend/student-service/src/main/java/lab/Security.java) · Compare the three role permissions and anonymous access.

### Day 37 Frontend development

[Source](../frontend/react) · Demonstrate login, registration and course and marks management.

### Day 38 Events and resilience

[Source](../backend/student-service/src/main/java/lab/Integration.java) · Trace a registration and simulate a catalog outage.

### Day 39 Testing and debugging

[Source](../backend/monolith/src/test/java/lab/ApiTest.java) · Inspect HTTP assertions and review the debugging notes.

### Day 40 Final demonstration

[Source](../README.md) · Follow the live walkthrough and review submission artifacts.
