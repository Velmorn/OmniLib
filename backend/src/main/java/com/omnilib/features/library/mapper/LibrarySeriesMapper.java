package com.omnilib.features.library.mapper;

import com.omnilib.features.catalog.model.TvSeries;
import com.omnilib.features.library.dto.LibraryReviewResponse;
import com.omnilib.features.library.dto.LibrarySeriesResponse;
import com.omnilib.features.library.model.UserTvSeries;
import java.util.List;
import java.util.Map;

public final class LibrarySeriesMapper {
    private LibrarySeriesMapper() {}

    public static LibrarySeriesResponse toResponse(UserTvSeries userSeries) {
        TvSeries series = userSeries.getSeries();
        LibraryReviewResponse review = LibraryReviewResponse.from(userSeries.getLibraryReview());
        return new LibrarySeriesResponse(
                userSeries.getId(), series.getTmdbId(), series.getName(), series.getOriginalName(),
                series.getOverview(), series.getPosterPath(), List.copyOf(series.getBackdropPaths()),
                series.getFirstAirDate(), series.getLastAirDate(),
                series.getNumberOfSeasons(), series.getNumberOfEpisodes(),
                Map.copyOf(series.getEpisodesBySeason()), series.getVoteAverage(),
                List.copyOf(series.getCreators()), List.copyOf(series.getGenres()), userSeries.getStatus(),
                userSeries.getCurrentSeasonNumber(), userSeries.getCurrentEpisodeNumber(),
                userSeries.getLastWatchedAt(), userSeries.isFavorite(),
                review == null ? null : review.rating(), review == null ? null : review.text(), review,
                userSeries.getCreatedAt(),
                userSeries.getStartedAt(), userSeries.getCompletedAt());
    }
}
