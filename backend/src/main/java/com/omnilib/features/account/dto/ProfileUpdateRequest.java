package com.omnilib.features.account.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ProfileUpdateRequest(
        @NotBlank @Size(min = 3, max = 30)
        @Pattern(regexp = "^[a-z0-9_]+$", message = "Username must use lowercase letters, numbers, or underscores")
        String username,
        @Size(max = 500) String bio
) { }
