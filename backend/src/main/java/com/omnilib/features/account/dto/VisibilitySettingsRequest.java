package com.omnilib.features.account.dto;

import com.omnilib.shared.Visibility;
import jakarta.validation.constraints.NotNull;
public record VisibilitySettingsRequest(@NotNull Visibility movies, @NotNull Visibility games, @NotNull Visibility series) { }
