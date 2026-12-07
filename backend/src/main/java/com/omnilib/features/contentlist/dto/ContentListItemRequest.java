package com.omnilib.features.contentlist.dto;

import com.omnilib.shared.ContentType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record ContentListItemRequest(
        @NotNull ContentType contentType,
        @NotNull @Positive Long contentId
) { }
