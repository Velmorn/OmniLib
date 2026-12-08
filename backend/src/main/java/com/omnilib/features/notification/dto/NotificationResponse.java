package com.omnilib.features.notification.dto;

import com.omnilib.features.account.model.User;
import com.omnilib.features.notification.model.Notification;
import com.omnilib.features.notification.model.NotificationType;
import com.omnilib.features.recommendation.model.RecommendationTarget;
import java.time.Instant;

public record NotificationResponse(
        Long id,
        NotificationType type,
        Sender sender,
        RecommendationTarget targetType,
        Long targetId,
        String message,
        Instant createdAt,
        Instant readAt
) {
    public static NotificationResponse from(Notification notification) {
        User sender = notification.getSender();
        return new NotificationResponse(notification.getId(), notification.getType(),
                sender == null ? null : new Sender(sender.getId(), sender.getUsername(), sender.getAvatarUrl()),
                notification.getTargetType(), notification.getTargetId(), notification.getMessage(),
                notification.getCreatedAt(), notification.getReadAt());
    }

    public record Sender(Long id, String username, String avatarUrl) {}
}
