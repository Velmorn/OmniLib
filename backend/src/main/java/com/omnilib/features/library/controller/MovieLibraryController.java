package com.omnilib.features.library.controller;

import com.omnilib.features.account.model.User;
import com.omnilib.features.library.dto.LibraryMovieRequest;
import com.omnilib.features.library.dto.LibraryMovieResponse;
import com.omnilib.features.library.dto.LibraryMovieUpdateRequest;
import com.omnilib.features.library.service.MovieLibraryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/library/movies")
@RequiredArgsConstructor
public class MovieLibraryController {

    private final MovieLibraryService movieLibraryService;

    @PostMapping("/{tmdbId}")
    public LibraryMovieResponse addMovie(
            @PathVariable Long tmdbId,
            @RequestBody(required = false) LibraryMovieRequest request,
            @RequestAttribute("user") User user
    ) {
        return movieLibraryService.addMovie(tmdbId, request, user);
    }

    @PatchMapping("/{tmdbId}")
    public LibraryMovieResponse updateMovie(@PathVariable Long tmdbId,
            @Valid @RequestBody LibraryMovieUpdateRequest request, @RequestAttribute("user") User user) {
        return movieLibraryService.updateMovie(tmdbId, request, user);
    }

    @DeleteMapping("/{tmdbId}")
    public ResponseEntity<Void> removeMovie(
            @PathVariable Long tmdbId,
            @RequestAttribute("user") User user
    ) {
        movieLibraryService.removeMovie(tmdbId, user);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public List<LibraryMovieResponse> getUserMovies(
            @RequestAttribute("user") User user
    ) {
        return movieLibraryService.getUserMovies(user);
    }
}
