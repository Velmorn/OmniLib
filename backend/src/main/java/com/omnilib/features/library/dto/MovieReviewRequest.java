package com.omnilib.features.library.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

public record MovieReviewRequest(
        @Min(1) @Max(10) Integer rating,
        String review,
        @Size(max = 120) String title,
        Boolean containsSpoilers
) { }
