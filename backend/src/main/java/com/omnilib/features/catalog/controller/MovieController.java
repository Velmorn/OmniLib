package com.omnilib.features.catalog.controller;

import com.omnilib.features.catalog.integration.tmdb.dto.TmdbMovieSearchResponse;
import com.omnilib.features.catalog.service.TmdbMovieService;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/movies")
@AllArgsConstructor
public class MovieController {
    private final TmdbMovieService tmdbMovieService;

    @GetMapping("/search")
    public TmdbMovieSearchResponse searchMovies(
            @RequestParam String query) {

        if (query.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Search query must not be blank"
            );
        }

        return tmdbMovieService.searchMovies(query.trim());
    }
}
