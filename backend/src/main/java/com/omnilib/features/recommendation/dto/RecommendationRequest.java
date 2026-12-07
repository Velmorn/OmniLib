package com.omnilib.features.recommendation.dto;

import com.omnilib.features.recommendation.model.RecommendationTarget;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record RecommendationRequest(
        @NotNull @Positive Long recipientId,
        @NotNull RecommendationTarget targetType,
        @NotNull @Positive Long targetId,
        @Size(max = 500) String message
) {}
