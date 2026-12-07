package com.omnilib.features.library.dto;

import com.omnilib.features.library.model.GameStatus;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record LibraryGameResponse(
        Long id,
        Long igdbId,
        String name,
        String summary,
        String coverUrl,
        List<String> screenshotUrls,
        LocalDate firstReleaseDate,
        Double igdbRating,
        List<String> genres,
        List<String> platforms,
        List<String> developers,
        GameStatus status,
        Integer playtimeMinutes,
        boolean favorite,
        Integer rating,
        String review,
        LibraryReviewResponse reviewDetails,
        LocalDateTime createdAt,
        LocalDate startedAt,
        LocalDate completedAt
) { }
