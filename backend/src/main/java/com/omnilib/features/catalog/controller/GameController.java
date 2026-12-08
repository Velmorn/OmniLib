package com.omnilib.features.catalog.controller;

import com.omnilib.features.catalog.integration.igdb.dto.IgdbGameDto;
import com.omnilib.features.catalog.service.IgdbService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/games")
@RequiredArgsConstructor
public class GameController {
    private final IgdbService igdbService;

    @GetMapping("/search")
    public List<IgdbGameDto> searchGames(@RequestParam String query) {
        if (query.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Search query must not be blank");
        }
        return igdbService.searchGames(query.trim());
    }
}
