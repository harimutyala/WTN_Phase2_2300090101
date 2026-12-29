package com.library.service;

import com.library.config.LibraryProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

/** Optional email: does nothing unless library.mail.enabled=true and spring.mail.host is set. */
@Slf4j
@Component
@RequiredArgsConstructor
public class MailListener {
    private final ObjectProvider<JavaMailSender> sender;
    private final LibraryProperties properties;

    @Async
    @TransactionalEventListener
    public void on(NotificationService.MailRequested mail) {
        JavaMailSender mailSender = sender.getIfAvailable();
        if (!properties.mail().enabled() || mailSender == null) {
            return;
        }
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(properties.mail().from());
            message.setTo(mail.to());
            message.setSubject(mail.subject());
            message.setText(mail.body());
            mailSender.send(message);
        } catch (Exception e) {
            log.warn("Could not send notification email: {}", e.getMessage());
        }
    }
}
