package com.omnilib.features.library.controller;

import com.omnilib.features.account.model.User;
import com.omnilib.features.library.dto.LibrarySeriesRequest;
import com.omnilib.features.library.dto.LibrarySeriesResponse;
import com.omnilib.features.library.dto.LibrarySeriesUpdateRequest;
import com.omnilib.features.library.service.TvSeriesLibraryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/library/tv-series")
@RequiredArgsConstructor
public class TvSeriesLibraryController {
    private final TvSeriesLibraryService tvSeriesLibraryService;

    @PostMapping("/{tmdbId}")
    public LibrarySeriesResponse addSeries(@PathVariable Long tmdbId,
            @RequestBody(required = false) LibrarySeriesRequest request,
            @RequestAttribute("user") User user) {
        return tvSeriesLibraryService.addSeries(tmdbId, request, user);
    }

    @GetMapping
    public List<LibrarySeriesResponse> getUserSeries(@RequestAttribute("user") User user) {
        return tvSeriesLibraryService.getUserSeries(user);
    }

    @PatchMapping("/{tmdbId}")
    public LibrarySeriesResponse updateSeries(@PathVariable Long tmdbId,
            @Valid @RequestBody LibrarySeriesUpdateRequest request, @RequestAttribute("user") User user) {
        return tvSeriesLibraryService.updateSeries(tmdbId, request, user);
    }

    @DeleteMapping("/{tmdbId}")
    public ResponseEntity<Void> removeSeries(@PathVariable Long tmdbId, @RequestAttribute("user") User user) {
        tvSeriesLibraryService.removeSeries(tmdbId, user);
        return ResponseEntity.noContent().build();
    }
}
