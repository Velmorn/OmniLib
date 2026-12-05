package com.omnilib.features.account.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PasswordResetRequest(
        @NotBlank @Email String email,
        @NotBlank String token,
        @NotBlank @Size(min = 8, max = 256) String newPassword
) { }
