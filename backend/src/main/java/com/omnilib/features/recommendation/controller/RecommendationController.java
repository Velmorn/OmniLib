package com.omnilib.features.recommendation.controller;

import com.omnilib.features.account.model.User;
import com.omnilib.features.notification.dto.NotificationResponse;
import com.omnilib.features.recommendation.dto.RecommendationRequest;
import com.omnilib.features.recommendation.service.RecommendationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/recommendations")
@RequiredArgsConstructor
public class RecommendationController {
    private final RecommendationService recommendations;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public NotificationResponse send(@Valid @RequestBody RecommendationRequest request,
            @RequestAttribute("user") User sender) {
        return recommendations.send(request, sender);
    }
}
