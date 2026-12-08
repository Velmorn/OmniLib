package com.omnilib.features.notification.controller;

import com.omnilib.features.account.model.User;
import com.omnilib.features.notification.dto.NotificationPageResponse;
import com.omnilib.features.notification.service.NotificationService;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {
    private final NotificationService notifications;

    @GetMapping
    public NotificationPageResponse getInbox(@RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size, @RequestAttribute("user") User user) {
        return notifications.getInbox(user, page, size);
    }

    @PatchMapping("/{notificationId}/read")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markRead(@PathVariable Long notificationId, @RequestAttribute("user") User user) {
        notifications.markRead(notificationId, user);
    }
}
