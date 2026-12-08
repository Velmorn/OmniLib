package com.omnilib.features.notification.model;

import com.omnilib.features.account.model.User;
import com.omnilib.features.recommendation.model.RecommendationTarget;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Entity
@Table(name = "notifications", indexes = @Index(
        name = "idx_notifications_recipient_created", columnList = "recipient_id, created_at, id"))
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "recipient_id", nullable = false)
    private User recipient;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sender_id")
    private User sender;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private NotificationType type;

    @Enumerated(EnumType.STRING)
    @Column(length = 16)
    private RecommendationTarget targetType;

    private Long targetId;

    @Column(length = 500)
    private String message;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    private Instant readAt;

    public static Notification recommendation(User sender, User recipient, RecommendationTarget targetType,
            Long targetId, String message) {
        Notification notification = new Notification();
        notification.type = NotificationType.USER;
        notification.sender = sender;
        notification.recipient = recipient;
        notification.targetType = targetType;
        notification.targetId = targetId;
        notification.message = message == null || message.isBlank() ? null : message.strip();
        notification.createdAt = Instant.now();
        return notification;
    }

    public static Notification friendRequest(User sender, User recipient) {
        Notification notification = new Notification();
        notification.type = NotificationType.USER;
        notification.sender = sender;
        notification.recipient = recipient;
        notification.createdAt = Instant.now();
        return notification;
    }

    public static Notification system(User recipient, String message) {
        Notification notification = new Notification();
        notification.type = NotificationType.SYSTEM;
        notification.recipient = recipient;
        notification.message = message;
        notification.createdAt = Instant.now();
        return notification;
    }
}
