package com.omnilib.features.contentlist.dto;

import com.omnilib.shared.ContentType;
import com.omnilib.shared.Visibility;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

public record ContentListResponse(
        Long id,
        String name,
        String description,
        Set<ContentType> allowedContentTypes,
        Visibility visibility,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        List<ContentListItemResponse> items
) { }
