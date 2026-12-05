package com.omnilib.features.account.controller;

import com.omnilib.features.account.dto.VisibilitySettingsRequest;
import com.omnilib.features.account.model.User;
import com.omnilib.features.account.repository.UserRepository;
import com.omnilib.shared.Visibility;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import java.util.Map;

@RestController @RequestMapping("/api/privacy")
@RequiredArgsConstructor
public class PrivacyController {
    private final UserRepository users;
    @GetMapping("/settings") public Map<String, Visibility> get(@RequestAttribute("user") User user) {
        return Map.of("movies", user.getMoviesVisibility(), "games", user.getGamesVisibility(), "series", user.getSeriesVisibility());
    }
    @PutMapping("/settings") public Map<String, Visibility> update(@Valid @RequestBody VisibilitySettingsRequest request, @RequestAttribute("user") User user) {
        user.setMoviesVisibility(request.movies()); user.setGamesVisibility(request.games()); user.setSeriesVisibility(request.series());
        users.save(user);
        return get(user);
    }
}
