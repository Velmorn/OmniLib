package com.omnilib.features.catalog.service;

import com.omnilib.features.catalog.integration.tmdb.dto.TmdbMovieDto;
import com.omnilib.features.catalog.integration.tmdb.dto.TmdbMovieSearchResponse;
import com.omnilib.features.catalog.integration.tmdb.dto.TmdbTvSearchResponse;
import com.omnilib.features.catalog.integration.tmdb.dto.TmdbTvSeriesDto;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
@AllArgsConstructor
public class TmdbMovieService {
    private final RestClient tmdbRestClient;

    public TmdbMovieSearchResponse searchMovies(String query) {
        return tmdbRestClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/search/movie")
                        .queryParam("query", query)
                        .queryParam("language", "en-US")
                        .build())
                .retrieve()
                .body(TmdbMovieSearchResponse.class);
    }

    public TmdbMovieDto getMovieById(Long tmdbId) {
        return tmdbRestClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/movie/{movieId}")
                        .queryParam("language", "en-US")
                        .queryParam("append_to_response", "credits,images")
                        .queryParam("include_image_language", "null,en")
                        .build(tmdbId))
                .retrieve()
                .body(TmdbMovieDto.class);
    }

    public TmdbTvSearchResponse searchTvSeries(String query) {
        return tmdbRestClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/search/tv")
                        .queryParam("query", query)
                        .queryParam("language", "en-US")
                        .build())
                .retrieve()
                .body(TmdbTvSearchResponse.class);
    }

    public TmdbTvSeriesDto getTvSeriesById(Long tmdbId) {
        return tmdbRestClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/tv/{seriesId}")
                        .queryParam("language", "en-US")
                        .queryParam("append_to_response", "images")
                        .queryParam("include_image_language", "null,en")
                        .build(tmdbId))
                .retrieve()
                .body(TmdbTvSeriesDto.class);
    }
}
