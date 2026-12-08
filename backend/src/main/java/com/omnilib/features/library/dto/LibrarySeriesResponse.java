package com.omnilib.features.library.dto;

import com.omnilib.features.library.model.SeriesStatus;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public record LibrarySeriesResponse(
        Long id,
        Long tmdbId,
        String name,
        String originalName,
        String overview,
        String posterPath,
        List<String> backdropPaths,
        LocalDate firstAirDate,
        LocalDate lastAirDate,
        Integer numberOfSeasons,
        Integer numberOfEpisodes,
        Map<Integer, Integer> episodesBySeason,
        Double voteAverage,
        List<String> creators,
        List<String> genres,
        SeriesStatus status,
        Integer currentSeasonNumber,
        Integer currentEpisodeNumber,
        LocalDateTime lastWatchedAt,
        boolean favorite,
        Integer rating,
        String review,
        LibraryReviewResponse reviewDetails,
        LocalDateTime createdAt,
        LocalDate startedAt,
        LocalDate completedAt
) { }
