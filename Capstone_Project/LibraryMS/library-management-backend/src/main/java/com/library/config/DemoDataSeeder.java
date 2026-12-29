package com.library.config;

import com.library.dto.UserDtos.CreateUserRequest;
import com.library.entity.*;
import com.library.repository.*;
import com.library.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;

/**
 * Sample data for local learning only. Runs with the "demo" profile on an empty database.
 * These passwords are public: never enable this profile on a real server.
 */
@Slf4j
@Component
@Profile("demo")
@Order(2)
@RequiredArgsConstructor
public class DemoDataSeeder implements ApplicationRunner {
    private final BookRepository books;
    private final CategoryRepository categories;
    private final BookIssueRepository issues;
    private final BookReturnRepository returns;
    private final FineRepository fines;
    private final UserRepository users;
    private final UserService userService;
    private final LibraryProperties properties;
    private final Clock clock;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (books.count() > 0) {
            return;
        }
        User admin = account("Asha Admin", "admin@library.test", "Admin@123", RoleName.ADMIN, null);
        account("Lokesh Librarian", "librarian@library.test", "Librarian@123", RoleName.LIBRARIAN, null);
        User ravi = account("Ravi Kumar", "ravi@library.test", "Student@123", RoleName.STUDENT, "STU001");
        User meera = account("Meera Nair", "meera@library.test", "Student@123", RoleName.STUDENT, "STU002");
        User john = account("John Mathew", "john@library.test", "Student@123", RoleName.STUDENT, "STU003");

        Book cleanCode = book("9780132350884", "Clean Code", "Robert C. Martin", "Prentice Hall", "Computer Science", 2008, 4);
        Book effectiveJava = book("9780134685991", "Effective Java", "Joshua Bloch", "Addison-Wesley", "Computer Science", 2018, 3);
        Book algorithms = book("9780262046305", "Introduction to Algorithms", "Thomas H. Cormen", "MIT Press", "Computer Science", 2022, 2);
        Book patterns = book("9780201633610", "Design Patterns", "Erich Gamma", "Addison-Wesley", "Computer Science", 1994, 1);
        book("9781118230725", "Fundamentals of Physics", "David Halliday", "Wiley", "Science", 2013, 5);
        Book brief = book("9780553380163", "A Brief History of Time", "Stephen Hawking", "Bantam", "Science", 1998, 3);
        book("9780980232714", "Introduction to Linear Algebra", "Gilbert Strang", "Wellesley-Cambridge", "Mathematics", 2016, 2);
        book("9780141439518", "Pride and Prejudice", "Jane Austen", "Penguin", "Literature", 2002, 4);
        book("9780061120084", "To Kill a Mockingbird", "Harper Lee", "Harper Perennial", "Literature", 2006, 3);
        book("9780062316097", "Sapiens", "Yuval Noah Harari", "Harper", "History", 2015, 3);
        book("9780066620992", "Good to Great", "Jim Collins", "Harper Business", "Management", 2001, 2);

        LocalDate today = LocalDate.now(clock);
        // Current loans: one overdue, one due soon, one recent.
        loan(cleanCode, ravi, admin, today.minusDays(5));
        loan(effectiveJava, ravi, admin, today.minusDays(13));
        loan(algorithms, meera, admin, today.minusDays(22));
        loan(patterns, john, admin, today.minusDays(2));
        // History for the charts: returned on time and late.
        returned(brief, meera, admin, today.minusMonths(4), 10);
        returned(cleanCode, john, admin, today.minusMonths(3), 12);
        returned(effectiveJava, meera, admin, today.minusMonths(2), 18);
        returned(brief, ravi, admin, today.minusMonths(1), 17);
        log.info("Demo data loaded. Log in with admin@library.test / Admin@123");
    }

    private User account(String name, String email, String password, RoleName role, String code) {
        return users.findByEmail(email).orElseGet(() -> userService.createAccount(
                new CreateUserRequest(name, email, password, role, code, null, "General")));
    }

    private Book book(String isbn, String title, String author, String publisher, String category, int year, int copies) {
        Book b = new Book();
        b.setIsbn(isbn);
        b.setTitle(title);
        b.setAuthor(author);
        b.setPublisher(publisher);
        b.setCategory(categories.findByNameIgnoreCase(category).orElseGet(() -> {
            Category c = new Category();
            c.setName(category);
            return categories.save(c);
        }));
        b.setPublicationYear(year);
        b.setDescription(title + " by " + author + ". A sample catalogue entry.");
        b.setTotalCopies(copies);
        b.setAvailableCopies(copies);
        b.setShelfLocation(category.substring(0, 2).toUpperCase() + "-" + (year % 50 + 1));
        return books.save(b);
    }

    private BookIssue loan(Book book, User student, User staff, LocalDate issuedOn) {
        BookIssue i = new BookIssue();
        i.setBook(book);
        i.setStudent(student);
        i.setIssuedBy(staff);
        i.setIssueDate(issuedOn);
        i.setDueDate(issuedOn.plusDays(properties.borrowing().loanDays()));
        book.setAvailableCopies(book.getAvailableCopies() - 1);
        return issues.save(i);
    }

    private void returned(Book book, User student, User staff, LocalDate issuedOn, int keptDays) {
        BookIssue issue = loan(book, student, staff, issuedOn);
        int late = Math.max(0, keptDays - properties.borrowing().loanDays());
        BookReturn r = new BookReturn();
        r.setIssue(issue);
        r.setReceivedBy(staff);
        r.setReturnDate(issuedOn.plusDays(keptDays));
        r.setLateDays(late);
        returns.save(r);
        issue.setStatus(IssueStatus.RETURNED);
        issue.setBookReturn(r);
        book.setAvailableCopies(book.getAvailableCopies() + 1);
        if (late > 0) {
            Fine fine = new Fine();
            fine.setIssue(issue);
            fine.setAmount(properties.fine().perDay().multiply(BigDecimal.valueOf(late)));
            fine.setStatus(FineStatus.PAID);
            fine.setPaidAt(clock.instant());
            fine.setCollectedBy(staff);
            fines.save(fine);
        }
    }
}
