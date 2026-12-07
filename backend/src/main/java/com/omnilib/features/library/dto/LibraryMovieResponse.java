package com.omnilib.features.library.dto;

import com.omnilib.features.library.model.MovieStatus;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record LibraryMovieResponse(
        Long id,
        Long tmdbId,
        String title,
        String originalTitle,
        String overview,
        String posterPath,
        List<String> backdropPaths,
        LocalDate releaseDate,
        Double voteAverage,
        List<String> directors,
        List<String> genres,
        MovieStatus status,
        Integer runtimeMinutes,
        Integer stoppedAtMinute,
        boolean favorite,
        Integer rating,
        String review,
        LibraryReviewResponse reviewDetails,
        LocalDateTime createdAt,
        LocalDate watchedAt)
{ }
