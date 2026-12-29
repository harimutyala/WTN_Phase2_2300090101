package com.library.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import java.math.BigDecimal;
import java.time.ZoneId;
import java.util.List;

/** Typed view of the "library.*" settings. A bad value stops the app at startup. */
@Validated
@ConfigurationProperties("library")
public record LibraryProperties(
        @NotNull ZoneId timeZone,
        @Valid @NotNull Borrowing borrowing,
        @Valid @NotNull Fine fine,
        @Valid @NotNull Reservation reservation,
        @Valid @NotNull Upload upload,
        @Valid @NotNull Mail mail,
        @Valid @NotNull Security security,
        Admin admin) {

    public record Borrowing(@Min(1) int maxBooks, @Min(1) int loanDays, @Min(0) int dueSoonDays) {}

    public record Fine(@NotNull @PositiveOrZero BigDecimal perDay) {}

    public record Reservation(@Min(1) int holdDays, @Min(1) int maxActive) {}

    public record Upload(@NotBlank String directory) {}

    public record Mail(boolean enabled, String from) {}

    public record Security(String jwtSecret, @Min(1) int jwtExpiryMinutes, @NotEmpty List<String> allowedOrigins) {}

    public record Admin(String email, String password, String name) {}
}
