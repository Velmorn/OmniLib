package com.omnilib.features.library.controller;

import com.omnilib.features.account.model.User;
import com.omnilib.features.library.dto.LibraryGameRequest;
import com.omnilib.features.library.dto.LibraryGameResponse;
import com.omnilib.features.library.dto.LibraryGameUpdateRequest;
import com.omnilib.features.library.service.GameLibraryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/library/games")
@RequiredArgsConstructor
public class GameLibraryController {
    private final GameLibraryService gameLibraryService;

    @PostMapping("/{igdbId}")
    public LibraryGameResponse addGame(@PathVariable Long igdbId,
            @RequestBody(required = false) LibraryGameRequest request,
            @RequestAttribute("user") User user) {
        return gameLibraryService.addGame(igdbId, request, user);
    }

    @GetMapping
    public List<LibraryGameResponse> getUserGames(@RequestAttribute("user") User user) {
        return gameLibraryService.getUserGames(user);
    }

    @PatchMapping("/{igdbId}")
    public LibraryGameResponse updateGame(@PathVariable Long igdbId,
            @Valid @RequestBody LibraryGameUpdateRequest request, @RequestAttribute("user") User user) {
        return gameLibraryService.updateGame(igdbId, request, user);
    }

    @DeleteMapping("/{igdbId}")
    public ResponseEntity<Void> removeGame(@PathVariable Long igdbId, @RequestAttribute("user") User user) {
        gameLibraryService.removeGame(igdbId, user);
        return ResponseEntity.noContent().build();
    }
}
