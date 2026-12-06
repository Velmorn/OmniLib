package com.omnilib.features.catalog.integration.tmdb.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record TmdbTvSeriesDto(
        Long id,
        String name,
        @JsonProperty("original_name") String originalName,
        String overview,
        @JsonProperty("poster_path") String posterPath,
        @JsonProperty("first_air_date") String firstAirDate,
        @JsonProperty("last_air_date") String lastAirDate,
        @JsonProperty("number_of_seasons") Integer numberOfSeasons,
        @JsonProperty("number_of_episodes") Integer numberOfEpisodes,
        @JsonProperty("vote_average") Double voteAverage,
        @JsonProperty("created_by") List<TmdbTvCreatorDto> creators,
        List<TmdbGenreDto> genres,
        List<Season> seasons,
        TmdbImagesDto images
) {
    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Season(
            @JsonProperty("season_number") Integer seasonNumber,
            @JsonProperty("episode_count") Integer episodeCount
    ) { }
}
