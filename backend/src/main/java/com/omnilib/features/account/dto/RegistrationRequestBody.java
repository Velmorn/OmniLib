package com.omnilib.features.account.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegistrationRequestBody(
        @NotBlank @Email String email,
        @NotBlank @Size(min = 8, max = 256) String password,
        @Pattern(regexp = "^[a-zA-Z0-9_]{3,30}$", message = "Username must contain 3-30 letters, numbers, or underscores")
        String username
) { }
