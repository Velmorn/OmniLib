package com.omnilib.features.notification.service;

import com.omnilib.features.account.model.User;
import com.omnilib.features.notification.dto.NotificationPageResponse;
import com.omnilib.features.notification.dto.NotificationResponse;
import com.omnilib.features.notification.model.Notification;
import com.omnilib.features.notification.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class NotificationService {
    private final NotificationRepository notifications;

    @Transactional(readOnly = true)
    public NotificationPageResponse getInbox(User recipient, int page, int size) {
        var inbox = notifications.findByRecipientIdOrderByCreatedAtDescIdDesc(
                recipient.getId(), PageRequest.of(page, size));
        return new NotificationPageResponse(inbox.map(NotificationResponse::from).getContent(), inbox.hasNext());
    }

    @Transactional
    public void markRead(Long notificationId, User recipient) {
        if (notifications.markRead(notificationId, recipient.getId(), Instant.now()) == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found");
        }
    }

    @Transactional
    public void sendFriendRequest(User sender, User recipient) {
        notifications.save(Notification.friendRequest(sender, recipient));
    }

    @Transactional
    public void sendSystem(User recipient, String message) {
        notifications.save(Notification.system(recipient, message));
    }
}
