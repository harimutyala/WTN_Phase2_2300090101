package com.library.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

/** "Today" comes from this bean so due dates follow the library's time zone, not the server's. */
@Configuration
public class ClockConfig {
    @Bean
    Clock clock(LibraryProperties properties) {
        return Clock.system(properties.timeZone());
    }
}
