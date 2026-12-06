package com.omnilib.features.social.controller;

import com.omnilib.features.account.model.User;
import com.omnilib.features.contentlist.dto.ContentListResponse;
import com.omnilib.features.contentlist.service.ContentListService;
import com.omnilib.features.library.dto.LibraryGameResponse;
import com.omnilib.features.library.dto.LibraryMovieResponse;
import com.omnilib.features.library.dto.LibrarySeriesResponse;
import com.omnilib.features.library.service.GameLibraryService;
import com.omnilib.features.library.service.MovieLibraryService;
import com.omnilib.features.library.service.TvSeriesLibraryService;
import com.omnilib.features.social.dto.FriendRequestResponse;
import com.omnilib.features.social.dto.FriendUserResponse;
import com.omnilib.features.social.service.SocialService;
import com.omnilib.shared.Visibility;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/social")
@RequiredArgsConstructor
public class SocialController {
    private final SocialService social;
    private final MovieLibraryService movies;
    private final GameLibraryService games;
    private final TvSeriesLibraryService series;
    private final ContentListService lists;

    @GetMapping("/users")
    public List<FriendUserResponse> search(@RequestParam String query, @RequestAttribute("user") User user) {
        return social.search(query, user);
    }

    @PostMapping("/friends/{userId}/requests")
    public Map<String, String> request(@PathVariable Long userId, @RequestAttribute("user") User user) {
        social.request(userId, user);
        return Map.of("status", "pending");
    }

    @GetMapping("/blocked-users")
    public List<FriendUserResponse> blocked(@RequestAttribute("user") User user) {
        return social.blocked(user);
    }

    @PutMapping("/blocked-users/{userId}")
    public ResponseEntity<Void> block(@PathVariable Long userId, @RequestAttribute("user") User user) {
        social.block(userId, user);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/blocked-users/{userId}")
    public ResponseEntity<Void> unblock(@PathVariable Long userId, @RequestAttribute("user") User user) {
        social.unblock(userId, user);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/friends")
    public List<FriendUserResponse> friends(@RequestAttribute("user") User user) {
        return social.friends(user);
    }

    @DeleteMapping("/friends/{userId}")
    public ResponseEntity<Void> removeFriend(@PathVariable Long userId, @RequestAttribute("user") User user) {
        social.removeFriend(userId, user);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/friend-requests")
    public List<FriendRequestResponse> incoming(@RequestAttribute("user") User user) {
        return social.incoming(user);
    }

    @PostMapping("/friend-requests/{requestId}/accept")
    public void accept(@PathVariable Long requestId, @RequestAttribute("user") User user) {
        social.respond(requestId, true, user);
    }

    @DeleteMapping("/friend-requests/{requestId}")
    public void reject(@PathVariable Long requestId, @RequestAttribute("user") User user) {
        social.respond(requestId, false, user);
    }

    @GetMapping("/users/{userId}/library/movies")
    public List<LibraryMovieResponse> movies(@PathVariable Long userId, @RequestAttribute("user") User viewer) {
        User owner = social.requireUser(userId);
        requireLibraryAccess(owner, viewer, owner.getMoviesVisibility());
        return movies.getUserMovies(owner);
    }

    @GetMapping("/users/{userId}/library/games")
    public List<LibraryGameResponse> games(@PathVariable Long userId, @RequestAttribute("user") User viewer) {
        User owner = social.requireUser(userId);
        requireLibraryAccess(owner, viewer, owner.getGamesVisibility());
        return games.getUserGames(owner);
    }

    @GetMapping("/users/{userId}/library/series")
    public List<LibrarySeriesResponse> series(@PathVariable Long userId, @RequestAttribute("user") User viewer) {
        User owner = social.requireUser(userId);
        requireLibraryAccess(owner, viewer, owner.getSeriesVisibility());
        return series.getUserSeries(owner);
    }

    @GetMapping("/users/{userId}/lists")
    public List<ContentListResponse> lists(@PathVariable Long userId, @RequestAttribute("user") User viewer) {
        return lists.getVisible(social.requireUser(userId), viewer);
    }

    private void requireLibraryAccess(User owner, User viewer, Visibility visibility) {
        if (!social.canView(owner, viewer, visibility)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Library not found");
        }
    }
}
