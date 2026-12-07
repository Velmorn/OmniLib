package com.omnilib.features.library.mapper;

import com.omnilib.features.catalog.model.Movie;
import com.omnilib.features.library.dto.LibraryMovieResponse;
import com.omnilib.features.library.dto.LibraryReviewResponse;
import com.omnilib.features.library.model.UserMovie;
import java.util.List;

public final class LibraryMovieMapper {
    private LibraryMovieMapper() {}

    public static LibraryMovieResponse toResponse(UserMovie userMovie) {
        Movie movie = userMovie.getMovie();
        LibraryReviewResponse review = LibraryReviewResponse.from(userMovie.getLibraryReview());
        return new LibraryMovieResponse(userMovie.getId(), movie.getTmdbId(), movie.getTitle(),
                movie.getOriginalTitle(), movie.getOverview(), movie.getPosterPath(),
                List.copyOf(movie.getBackdropPaths()), movie.getReleaseDate(),
                movie.getVoteAverage(), List.copyOf(movie.getDirectors()), List.copyOf(movie.getGenres()), userMovie.getStatus(),
                movie.getRuntimeMinutes(), userMovie.getStoppedAtMinute(),
                userMovie.isFavorite(), review == null ? null : review.rating(),
                review == null ? null : review.text(), review, userMovie.getCreatedAt(),
                userMovie.getWatchedAt());
    }
}
