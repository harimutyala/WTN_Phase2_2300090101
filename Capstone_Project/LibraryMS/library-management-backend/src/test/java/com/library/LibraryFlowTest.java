package com.library;

import com.library.entity.Category;
import com.library.repository.BookIssueRepository;
import com.library.repository.CategoryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.time.LocalDate;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class LibraryFlowTest {
    private static final AtomicInteger SEQUENCE = new AtomicInteger(1000);

    @Autowired MockMvc mvc;
    @Autowired JsonMapper json;
    @Autowired CategoryRepository categories;
    @Autowired BookIssueRepository issues;

    String admin;
    Long categoryId;

    record Student(long id, String token) {}

    @BeforeEach
    void setUp() throws Exception {
        admin = read(send(post("/api/auth/login"), null,
                Map.of("email", "admin@test.local", "password", "Admin@123"))).get("token").asString();
        categoryId = categories.findByNameIgnoreCase("Testing").orElseGet(() -> {
            Category c = new Category();
            c.setName("Testing");
            return categories.save(c);
        }).getId();
    }

    @Test
    void publicCanBrowseButNotChangeBooks() throws Exception {
        mvc.perform(get("/api/books")).andExpect(status().isOk());
        mvc.perform(get("/api/users")).andExpect(status().isUnauthorized());
        Student student = register();
        send(post("/api/books"), student.token, bookBody(isbn(), 1)).andExpect(status().isForbidden());
        send(get("/api/dashboard/admin"), student.token, null).andExpect(status().isForbidden());
        send(get("/api/reports/inventory"), student.token, null).andExpect(status().isForbidden());
    }

    @Test
    void registrationNeverExposesPasswordOrGrantsAnotherRole() throws Exception {
        String n = String.valueOf(SEQUENCE.incrementAndGet());
        String response = send(post("/api/auth/register"), null, Map.of("fullName", "Eve", "email",
                "eve" + n + "@test.local", "password", "Passw0rd1", "studentCode", "E" + n, "role", "ADMIN"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        assertThat(response).doesNotContain("Passw0rd1", "passwordHash");
        assertThat(json.readTree(response).at("/user/role").asString()).isEqualTo("STUDENT");
    }

    @Test
    void duplicateIsbnIsRejectedEvenWithHyphens() throws Exception {
        String isbn = isbn();
        addBook(isbn, 1);
        send(post("/api/books"), admin, bookBody(isbn.substring(0, 3) + "-" + isbn.substring(3), 1))
                .andExpect(status().isConflict());
    }

    @Test
    void invalidInputReportsTheField() throws Exception {
        send(post("/api/books"), admin, Map.of("isbn", isbn(), "title", "", "author", "A",
                "categoryId", categoryId, "totalCopies", -1))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.title").exists())
                .andExpect(jsonPath("$.fieldErrors.totalCopies").exists());
    }

    @Test
    void issueAndReturnKeepAvailabilityCorrect() throws Exception {
        Student student = register();
        long book = addBook(isbn(), 2);
        long issue = read(issue(book, student).andExpect(status().isCreated())
                .andExpect(jsonPath("$.dueDate").value(LocalDate.now(java.time.ZoneId.of("Asia/Kolkata"))
                        .plusDays(14).toString()))).get("id").asLong();
        assertThat(available(book)).isEqualTo(1);
        issue(book, student).andExpect(status().isConflict());              // same book twice

        send(put("/api/issues/" + issue + "/return"), admin, null).andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RETURNED"));
        assertThat(available(book)).isEqualTo(2);
        send(put("/api/issues/" + issue + "/return"), admin, null).andExpect(status().isConflict());
        assertThat(available(book)).isEqualTo(2);
    }

    @Test
    void borrowLimitIsThree() throws Exception {
        Student student = register();
        for (int i = 0; i < 3; i++) {
            issue(addBook(isbn(), 1), student).andExpect(status().isCreated());
        }
        issue(addBook(isbn(), 1), student).andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Borrowing limit of 3 books reached"));
    }

    @Test
    void unavailableBookCannotBeIssued() throws Exception {
        long book = addBook(isbn(), 1);
        issue(book, register()).andExpect(status().isCreated());
        issue(book, register()).andExpect(status().isConflict());
        assertThat(available(book)).isZero();
    }

    @Test
    void lateReturnCreatesFineThatBlocksBorrowingUntilPaid() throws Exception {
        Student student = register();
        long issue = read(issue(addBook(isbn(), 1), student)).get("id").asLong();
        backdate(issue, 4);

        long other = addBook(isbn(), 1);
        issue(other, student).andExpect(status().isConflict());             // overdue book blocks
        send(get("/api/dashboard/student"), student.token, null)
                .andExpect(jsonPath("$.overdueBooks").value(1))
                .andExpect(jsonPath("$.outstandingFines").value(20));

        send(put("/api/issues/" + issue + "/return"), admin, null)
                .andExpect(jsonPath("$.lateDays").value(4))
                .andExpect(jsonPath("$.fineAmount").value(20));
        issue(other, student).andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Unpaid fines must be cleared before borrowing"));

        long fine = read(send(get("/api/fines"), student.token, null)).at("/content/0/id").asLong();
        send(put("/api/fines/" + fine + "/pay"), student.token, null).andExpect(status().isForbidden());
        send(put("/api/fines/" + fine + "/pay"), admin, null).andExpect(status().isOk());
        issue(other, student).andExpect(status().isCreated());
    }

    @Test
    void reservationQueueHoldsTheReturnedCopyForTheFirstInLine() throws Exception {
        long book = addBook(isbn(), 1);
        Student holder = register();
        Student first = register();
        Student second = register();
        long issue = read(issue(book, holder)).get("id").asLong();

        send(post("/api/reservations"), first.token, Map.of("bookId", book))
                .andExpect(jsonPath("$.status").value("PENDING"));
        send(post("/api/reservations"), second.token, Map.of("bookId", book))
                .andExpect(jsonPath("$.status").value("PENDING"));
        send(put("/api/issues/" + issue + "/return"), admin, null).andExpect(status().isOk());
        send(get("/api/reservations"), first.token, null)
                .andExpect(jsonPath("$.content[0].status").value("READY"));

        issue(book, second).andExpect(status().isConflict());               // cannot jump the queue
        issue(book, first).andExpect(status().isCreated());
        send(get("/api/reservations"), first.token, null)
                .andExpect(jsonPath("$.content[0].status").value("FULFILLED"));
    }

    @Test
    void studentsCannotSeeOrCancelEachOthersRecords() throws Exception {
        Student owner = register();
        Student stranger = register();
        long book = addBook(isbn(), 1);
        long reservation = read(send(post("/api/reservations"), owner.token,
                Map.of("bookId", book, "studentId", stranger.id))).get("id").asLong();

        send(get("/api/issues/student/" + owner.id), stranger.token, null).andExpect(status().isForbidden());
        send(get("/api/users/" + owner.id), stranger.token, null).andExpect(status().isForbidden());
        send(put("/api/reservations/" + reservation + "/cancel"), stranger.token, null)
                .andExpect(status().isForbidden());
        send(put("/api/reservations/" + reservation + "/cancel"), owner.token, null).andExpect(status().isOk());
    }

    @Test
    void deactivatedAccountLosesAccessImmediately() throws Exception {
        Student student = register();
        send(put("/api/users/" + student.id), admin, Map.of("fullName", "Gone", "enabled", false))
                .andExpect(status().isOk());
        send(get("/api/users/me"), student.token, null).andExpect(status().isUnauthorized());
    }

    @Test
    void coverUploadChecksTheFileContent() throws Exception {
        long book = addBook(isbn(), 1);
        var fake = new MockMultipartFile("file", "x.png", "image/png", "<script>alert(1)</script>".getBytes());
        mvc.perform(multipart("/api/books/" + book + "/cover").file(fake).header("Authorization", "Bearer " + admin))
                .andExpect(status().isConflict());
        byte[] png = {(byte) 0x89, 'P', 'N', 'G', 13, 10, 26, 10, 0, 0, 0, 0, 0};
        var real = new MockMultipartFile("file", "x.png", "image/png", png);
        String url = read(mvc.perform(multipart("/api/books/" + book + "/cover").file(real)
                .header("Authorization", "Bearer " + admin)).andExpect(status().isOk())).get("coverUrl").asString();
        mvc.perform(get(url)).andExpect(status().isOk()).andExpect(content().contentType("image/png"));
    }

    @Test
    void dashboardsAndAllReportFormatsWork() throws Exception {
        Student student = register();
        issue(addBook(isbn(), 1), student);
        send(get("/api/dashboard/admin"), admin, null).andExpect(status().isOk())
                .andExpect(jsonPath("$.monthlyIssues.length()").value(6));
        send(get("/api/dashboard/librarian"), admin, null).andExpect(status().isOk());
        for (String type : new String[]{"issues", "overdue", "fines", "inventory"}) {
            for (String format : new String[]{"json", "xlsx", "pdf"}) {
                send(get("/api/reports/" + type + "?format=" + format), admin, null).andExpect(status().isOk());
            }
        }
        send(get("/api/books?q=%25&sort=hack"), null, null).andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0));           // % is literal, not a wildcard
    }

    // ---- helpers ----

    private Student register() throws Exception {
        int n = SEQUENCE.incrementAndGet();
        JsonNode body = read(send(post("/api/auth/register"), null, Map.of("fullName", "Student " + n,
                "email", "s" + n + "@test.local", "password", "Passw0rd1", "studentCode", "S" + n))
                .andExpect(status().isCreated()));
        return new Student(body.at("/user/id").asLong(), body.get("token").asString());
    }

    private String isbn() {
        return "978000000" + SEQUENCE.incrementAndGet();
    }

    private Map<String, Object> bookBody(String isbn, int copies) {
        return Map.of("isbn", isbn, "title", "Book " + isbn, "author", "Author",
                "categoryId", categoryId, "totalCopies", copies);
    }

    private long addBook(String isbn, int copies) throws Exception {
        return read(send(post("/api/books"), admin, bookBody(isbn, copies)).andExpect(status().isCreated()))
                .get("id").asLong();
    }

    private ResultActions issue(long bookId, Student student) throws Exception {
        return send(post("/api/issues"), admin, Map.of("bookId", bookId, "studentId", student.id));
    }

    private int available(long bookId) throws Exception {
        return read(send(get("/api/books/" + bookId), null, null)).get("availableCopies").asInt();
    }

    private void backdate(long issueId, int daysOverdue) {
        var issue = issues.findById(issueId).orElseThrow();
        LocalDate today = LocalDate.now(java.time.ZoneId.of("Asia/Kolkata"));
        issue.setDueDate(today.minusDays(daysOverdue));
        issue.setIssueDate(today.minusDays(daysOverdue + 14L));
        issues.save(issue);
    }

    private ResultActions send(MockHttpServletRequestBuilder request, String token, Object body) throws Exception {
        if (token != null) {
            request.header("Authorization", "Bearer " + token);
        }
        if (body != null) {
            request.contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(body));
        }
        return mvc.perform(request);
    }

    private JsonNode read(ResultActions result) throws Exception {
        return json.readTree(result.andReturn().getResponse().getContentAsString());
    }
}
