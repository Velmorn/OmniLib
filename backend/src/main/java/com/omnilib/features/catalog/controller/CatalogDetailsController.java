package com.omnilib.features.catalog.controller;

import com.omnilib.features.catalog.model.Game;
import com.omnilib.features.catalog.model.Movie;
import com.omnilib.features.catalog.model.TvSeries;
import com.omnilib.features.library.service.GameLibraryService;
import com.omnilib.features.library.service.MovieLibraryService;
import com.omnilib.features.library.service.TvSeriesLibraryService;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CatalogDetailsController {
    private final MovieLibraryService movieLibraryService;
    private final TvSeriesLibraryService tvSeriesLibraryService;
    private final GameLibraryService gameLibraryService;

    @GetMapping("/movies/{tmdbId}")
    @Transactional(readOnly = true)
    public MovieDetails getMovie(@PathVariable Long tmdbId) {
        Movie movie = movieLibraryService.findOrFetchMovie(tmdbId);
        return new MovieDetails(movie.getTmdbId(), movie.getTitle(), movie.getOverview(),
                movie.getPosterPath(), List.copyOf(movie.getBackdropPaths()), movie.getReleaseDate(),
                movie.getRuntimeMinutes(), movie.getVoteAverage(), List.copyOf(movie.getDirectors()),
                List.copyOf(movie.getGenres()));
    }

    @GetMapping("/tv-series/{tmdbId}")
    @Transactional(readOnly = true)
    public SeriesDetails getSeries(@PathVariable Long tmdbId) {
        TvSeries series = tvSeriesLibraryService.findOrFetchSeries(tmdbId);
        return new SeriesDetails(series.getTmdbId(), series.getName(), series.getOverview(),
                series.getPosterPath(), List.copyOf(series.getBackdropPaths()), series.getFirstAirDate(),
                series.getLastAirDate(), series.getNumberOfSeasons(), series.getNumberOfEpisodes(),
                series.getVoteAverage(), List.copyOf(series.getCreators()), List.copyOf(series.getGenres()));
    }

    @GetMapping("/games/{igdbId}")
    @Transactional(readOnly = true)
    public GameDetails getGame(@PathVariable Long igdbId) {
        Game game = gameLibraryService.findOrFetchGame(igdbId);
        return new GameDetails(game.getIgdbId(), game.getName(), game.getSummary(), game.getCoverUrl(),
                List.copyOf(game.getScreenshotUrls()), game.getFirstReleaseDate(), game.getIgdbRating(),
                List.copyOf(game.getDevelopers()), List.copyOf(game.getGenres()), List.copyOf(game.getPlatforms()));
    }

    public record MovieDetails(Long tmdbId, String title, String overview, String posterPath,
                               List<String> backdropPaths, LocalDate releaseDate, Integer runtimeMinutes,
                               Double voteAverage, List<String> directors, List<String> genres) {}

    public record SeriesDetails(Long tmdbId, String name, String overview, String posterPath,
                                List<String> backdropPaths, LocalDate firstAirDate, LocalDate lastAirDate,
                                Integer numberOfSeasons, Integer numberOfEpisodes, Double voteAverage,
                                List<String> creators, List<String> genres) {}

    public record GameDetails(Long igdbId, String name, String summary, String coverUrl,
                              List<String> screenshotUrls, LocalDate firstReleaseDate, Double igdbRating,
                              List<String> developers, List<String> genres, List<String> platforms) {}
}
