package com.library.service;

import com.library.entity.Notification;
import com.library.entity.NotificationType;
import com.library.entity.User;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class NotificationService {
    private final NotificationRepository notifications;
    private final ApplicationEventPublisher events;

    public record NotificationResponse(Long id, NotificationType type, String message, boolean read, Instant createdAt) {}

    public record MailRequested(String to, String subject, String body) {}

    public record Inbox(List<NotificationResponse> items, long unread) {}

    public void send(User user, NotificationType type, Long referenceId, String message) {
        Notification n = new Notification();
        n.setUser(user);
        n.setType(type);
        n.setReferenceId(referenceId);
        n.setMessage(message);
        notifications.save(n);
        // Email goes out only after the surrounding transaction commits.
        events.publishEvent(new MailRequested(user.getEmail(), "Library: " + type.name().replace('_', ' '), message));
    }

    public void sendOnce(User user, NotificationType type, Long referenceId, String message) {
        if (!notifications.existsByUserIdAndTypeAndReferenceId(user.getId(), type, referenceId)) {
            send(user, type, referenceId, message);
        }
    }

    @Transactional(readOnly = true)
    public Inbox inbox(Long userId) {
        List<NotificationResponse> items = notifications.findTop30ByUserIdOrderByCreatedAtDescIdDesc(userId).stream()
                .map(n -> new NotificationResponse(n.getId(), n.getType(), n.getMessage(), n.isRead(), n.getCreatedAt()))
                .toList();
        return new Inbox(items, notifications.countByUserIdAndReadFalse(userId));
    }

    public void markRead(Long id, Long userId) {
        Notification n = notifications.findById(id)
                .filter(x -> x.getUser().getId().equals(userId))
                .orElseThrow(() -> new ResourceNotFoundException("Notification", id));
        n.setRead(true);
    }

    public void markAllRead(Long userId) {
        notifications.markAllRead(userId);
    }
}
