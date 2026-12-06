package com.omnilib.features.catalog.integration.tmdb.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record TmdbMovieDto(
        Long id,
        String title,

        @JsonProperty("original_title")
        String originalTitle,

        String overview,
        Integer runtime,

        @JsonProperty("poster_path")
        String posterPath,

        @JsonProperty("release_date")
        String releaseDate,

        @JsonProperty("vote_average")
        Double voteAverage,

        List<TmdbGenreDto> genres,
        TmdbCreditsDto credits,
        TmdbImagesDto images
) { }
