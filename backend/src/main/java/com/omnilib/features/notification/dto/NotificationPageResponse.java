package com.omnilib.features.notification.dto;

import java.util.List;

public record NotificationPageResponse(List<NotificationResponse> notifications, boolean hasNext) {}
