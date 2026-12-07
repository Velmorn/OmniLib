package com.omnilib.features.contentlist.dto;

import com.omnilib.shared.ContentType;
import com.omnilib.shared.Visibility;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.Set;

public record ContentListRequest(
        @NotBlank @Size(max = 80) String name,
        @Size(max = 500) String description,
        @NotEmpty Set<ContentType> allowedContentTypes,
        Visibility visibility
) { }
