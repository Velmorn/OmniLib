package com.omnilib.features.contentlist.dto;

import com.omnilib.shared.ContentType;
import java.time.LocalDateTime;

public record ContentListItemResponse(ContentType contentType, Long contentId, LocalDateTime addedAt) { }
