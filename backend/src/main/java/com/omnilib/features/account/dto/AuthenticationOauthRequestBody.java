package com.omnilib.features.account.dto;

import jakarta.validation.constraints.NotBlank;

public record AuthenticationOauthRequestBody(@NotBlank String code) {
}
