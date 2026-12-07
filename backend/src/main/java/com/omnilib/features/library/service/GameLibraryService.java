package com.omnilib.features.library.service;

import com.omnilib.features.account.model.User;
import com.omnilib.features.catalog.integration.igdb.dto.IgdbGameDto;
import com.omnilib.features.catalog.model.Game;
import com.omnilib.features.catalog.repository.GameRepository;
import com.omnilib.features.catalog.service.IgdbService;
import com.omnilib.features.library.dto.LibraryGameRequest;
import com.omnilib.features.library.dto.LibraryGameResponse;
import com.omnilib.features.library.dto.LibraryGameUpdateRequest;
import com.omnilib.features.library.dto.MovieReviewRequest;
import com.omnilib.features.library.mapper.LibraryGameMapper;
import com.omnilib.features.library.model.GameStatus;
import com.omnilib.features.library.model.LibraryReview;
import com.omnilib.features.library.model.UserGame;
import com.omnilib.features.library.repository.UserGameRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;

@Service
@RequiredArgsConstructor
public class GameLibraryService {
    private static final int MAX_SCREENSHOTS = 12;
    private static final String SCREENSHOT_URL = "https://images.igdb.com/igdb/image/upload/t_screenshot_big/";
    private final GameRepository gameRepository;
    private final UserGameRepository userGameRepository;
    private final IgdbService igdbService;

    @Transactional
    public LibraryGameResponse addGame(Long igdbId, LibraryGameRequest request, User user) {
        Game game = getOrFetchGame(igdbId);
        if (userGameRepository.existsByUserAndGame(user, game)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Game is already in your library");
        }
        UserGame userGame = new UserGame();
        userGame.setUser(user);
        userGame.setGame(game);
        userGame.setStatus(request == null || request.status() == null
                ? GameStatus.WANT_TO_PLAY : request.status());
        return LibraryGameMapper.toResponse(userGameRepository.save(userGame));
    }

    @Transactional
    public Game getOrFetchGame(Long igdbId) {
        return gameRepository.findByIgdbId(igdbId).orElseGet(() -> fetchAndSaveGame(igdbId));
    }

    @Transactional(readOnly = true)
    public List<LibraryGameResponse> getUserGames(User user) {
        return userGameRepository.findAllByUser(user).stream().map(LibraryGameMapper::toResponse).toList();
    }

    @Transactional
    public LibraryGameResponse updateGame(Long igdbId, LibraryGameUpdateRequest request, User user) {
        UserGame userGame = findUserGame(igdbId, user);
        if (request.getStatus() != null) {
            userGame.setStatus(request.getStatus());
        }
        if (request.getFavorite() != null) {
            userGame.setFavorite(request.getFavorite());
        }
        if (request.hasStartedAt() || request.hasCompletedAt()) {
            LocalDate startedAt = request.hasStartedAt() ? request.getStartedAt() : userGame.getStartedAt();
            LocalDate completedAt = request.hasCompletedAt() ? request.getCompletedAt() : userGame.getCompletedAt();
            if (startedAt != null && completedAt != null && completedAt.isBefore(startedAt)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "completedAt must not be before startedAt");
            }
            userGame.setStartedAt(startedAt);
            userGame.setCompletedAt(completedAt);
        }
        if (request.hasPlaytimeMinutes()) {
            userGame.setPlaytimeMinutes(request.getPlaytimeMinutes());
        }
        if (request.hasReview()) {
            MovieReviewRequest review = request.getReview();
            userGame.setLibraryReview(review == null ? null : LibraryReview.save(userGame.getLibraryReview(), review));
        }
        return LibraryGameMapper.toResponse(userGame);
    }

    @Transactional
    public void removeGame(Long igdbId, User user) {
        userGameRepository.delete(findUserGame(igdbId, user));
    }

    private UserGame findUserGame(Long igdbId, User user) {
        Game game = gameRepository.findByIgdbId(igdbId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Game not found"));
        return userGameRepository.findByUserAndGame(user, game)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Game is not in your library"));
    }

    public Game findOrFetchGame(Long igdbId) {
        return gameRepository.findByIgdbId(igdbId).orElseGet(() -> fetchGame(igdbId));
    }

    private Game fetchAndSaveGame(Long igdbId) {
        return gameRepository.save(fetchGame(igdbId));
    }

    private Game fetchGame(Long igdbId) {
        IgdbGameDto dto = igdbService.getGameById(igdbId);
        if (dto == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Game not found in IGDB");
        }
        Game game = new Game();
        game.setIgdbId(dto.id());
        game.setName(dto.name());
        game.setSummary(dto.summary());
        if (dto.cover() != null) {
            String url = dto.cover().url();
            if (url != null && !url.isBlank()) {
                game.setCoverUrl((url.startsWith("//") ? "https:" + url : url)
                        .replace("t_thumb", "t_cover_big"));
            }
        }
        if (dto.screenshots() != null) {
            dto.screenshots().stream()
                    .map(IgdbGameDto.Screenshot::imageId)
                    .filter(id -> id != null && id.matches("[A-Za-z0-9_-]+"))
                    .distinct()
                    .limit(MAX_SCREENSHOTS)
                    .map(id -> SCREENSHOT_URL + id + ".jpg")
                    .forEach(game.getScreenshotUrls()::add);
        }
        if (dto.firstReleaseDate() != null && dto.firstReleaseDate() > 0) {
            game.setFirstReleaseDate(Instant.ofEpochSecond(dto.firstReleaseDate())
                    .atZone(ZoneOffset.UTC).toLocalDate());
        }
        game.setIgdbRating(dto.rating());
        if (dto.genres() != null) {
            game.setGenres(dto.genres().stream().map(item -> item.name())
                    .filter(name -> name != null && !name.isBlank()).distinct().toList());
        }
        if (dto.platforms() != null) {
            game.setPlatforms(dto.platforms().stream().map(item -> item.name())
                    .filter(name -> name != null && !name.isBlank()).distinct().toList());
        }
        if (dto.involvedCompanies() != null) {
            game.setDevelopers(dto.involvedCompanies().stream()
                    .filter(company -> Boolean.TRUE.equals(company.developer()))
                    .map(company -> company.company() == null ? null : company.company().name())
                    .filter(name -> name != null && !name.isBlank()).distinct().toList());
        }
        return game;
    }
}
