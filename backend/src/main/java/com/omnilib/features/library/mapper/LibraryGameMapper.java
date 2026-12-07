package com.omnilib.features.library.mapper;

import com.omnilib.features.catalog.model.Game;
import com.omnilib.features.library.dto.LibraryGameResponse;
import com.omnilib.features.library.dto.LibraryReviewResponse;
import com.omnilib.features.library.model.UserGame;
import java.util.List;

public final class LibraryGameMapper {
    private LibraryGameMapper() {}

    public static LibraryGameResponse toResponse(UserGame userGame) {
        Game game = userGame.getGame();
        LibraryReviewResponse review = LibraryReviewResponse.from(userGame.getLibraryReview());
        return new LibraryGameResponse(userGame.getId(), game.getIgdbId(), game.getName(), game.getSummary(),
                game.getCoverUrl(), List.copyOf(game.getScreenshotUrls()),
                game.getFirstReleaseDate(), game.getIgdbRating(), List.copyOf(game.getGenres()),
                List.copyOf(game.getPlatforms()), List.copyOf(game.getDevelopers()), userGame.getStatus(), userGame.getPlaytimeMinutes(),
                userGame.isFavorite(),
                review == null ? null : review.rating(), review == null ? null : review.text(), review,
                userGame.getCreatedAt(), userGame.getStartedAt(),
                userGame.getCompletedAt());
    }
}
