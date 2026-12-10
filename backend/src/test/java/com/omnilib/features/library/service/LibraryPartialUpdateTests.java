package com.omnilib.features.library.service;

import com.omnilib.features.account.model.User;
import com.omnilib.features.catalog.model.Game;
import com.omnilib.features.catalog.model.Movie;
import com.omnilib.features.catalog.model.TvSeries;
import com.omnilib.features.catalog.repository.GameRepository;
import com.omnilib.features.catalog.repository.MovieRepository;
import com.omnilib.features.catalog.repository.TvSeriesRepository;
import com.omnilib.features.catalog.service.IgdbService;
import com.omnilib.features.catalog.service.TmdbMovieService;
import com.omnilib.features.library.dto.LibraryGameUpdateRequest;
import com.omnilib.features.library.dto.LibraryMovieUpdateRequest;
import com.omnilib.features.library.dto.LibrarySeriesUpdateRequest;
import com.omnilib.features.library.model.MovieStatus;
import com.omnilib.features.library.model.SeriesStatus;
import com.omnilib.features.library.model.UserGame;
import com.omnilib.features.library.model.UserMovie;
import com.omnilib.features.library.model.UserTvSeries;
import com.omnilib.features.library.repository.UserGameRepository;
import com.omnilib.features.library.repository.UserMovieRepository;
import com.omnilib.features.library.repository.UserTvSeriesRepository;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.json.JsonMapper;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class LibraryPartialUpdateTests {
    private final JsonMapper mapper = JsonMapper.builder().build();
    private final User user = new User();

    @Test
    void moviePatchPreservesOmittedFieldsAndAppliesFalseAndNull() throws Exception {
        Movie movie = new Movie();
        UserMovie entry = new UserMovie();
        entry.setMovie(movie);
        entry.setStatus(MovieStatus.IN_PROGRESS);
        entry.setStoppedAtMinute(12);
        entry.setFavorite(true);
        entry.setWatchedAt(LocalDate.of(2026, 11, 12));

        MovieRepository movies = mock(MovieRepository.class);
        UserMovieRepository userMovies = mock(UserMovieRepository.class);
        when(movies.findByTmdbId(1L)).thenReturn(Optional.of(movie));
        when(userMovies.findByUserAndMovie(user, movie)).thenReturn(Optional.of(entry));
        MovieLibraryService service = new MovieLibraryService(movies, userMovies, mock(TmdbMovieService.class));

        var request = mapper.readValue("""
                {"favorite": false, "watchedAt": null}
                """, LibraryMovieUpdateRequest.class);
        service.updateMovie(1L, request, user);

        assertFalse(entry.isFavorite());
        assertNull(entry.getWatchedAt());
        assertEquals(12, entry.getStoppedAtMinute());
        assertEquals(MovieStatus.IN_PROGRESS, entry.getStatus());
    }

    @Test
    void seriesPatchCanUpdateOnlyTheEpisode() throws Exception {
        TvSeries series = new TvSeries();
        series.getEpisodesBySeason().put(1, 10);
        UserTvSeries entry = new UserTvSeries();
        entry.setSeries(series);
        entry.setCurrentSeasonNumber(1);
        entry.setCurrentEpisodeNumber(2);
        LocalDateTime lastWatched = LocalDateTime.of(2026, 11, 12, 12, 0);
        entry.setLastWatchedAt(lastWatched);

        TvSeriesRepository seriesRepository = mock(TvSeriesRepository.class);
        UserTvSeriesRepository userSeries = mock(UserTvSeriesRepository.class);
        when(seriesRepository.findByTmdbId(1L)).thenReturn(Optional.of(series));
        when(userSeries.findByUserAndSeries(user, series)).thenReturn(Optional.of(entry));
        TvSeriesLibraryService service = new TvSeriesLibraryService(
                seriesRepository, userSeries, mock(TmdbMovieService.class));

        var request = mapper.readValue("""
                {"episodeNumber": 3}
                """, LibrarySeriesUpdateRequest.class);
        service.updateSeries(1L, request, user);

        assertEquals(1, entry.getCurrentSeasonNumber());
        assertEquals(3, entry.getCurrentEpisodeNumber());
        assertEquals(lastWatched, entry.getLastWatchedAt());
        assertEquals(SeriesStatus.WANT_TO_WATCH, entry.getStatus());
    }

    @Test
    void gamePatchValidatesDatesAgainstOmittedStoredDate() throws Exception {
        Game game = new Game();
        UserGame entry = new UserGame();
        entry.setGame(game);
        entry.setStartedAt(LocalDate.of(2026, 11, 12));

        GameRepository games = mock(GameRepository.class);
        UserGameRepository userGames = mock(UserGameRepository.class);
        when(games.findByIgdbId(1L)).thenReturn(Optional.of(game));
        when(userGames.findByUserAndGame(user, game)).thenReturn(Optional.of(entry));
        GameLibraryService service = new GameLibraryService(games, userGames, mock(IgdbService.class));

        var request = mapper.readValue("""
                {"completedAt": "2026-11-11"}
                """, LibraryGameUpdateRequest.class);
        assertThrows(ResponseStatusException.class, () -> service.updateGame(1L, request, user));
    }
}
