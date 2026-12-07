package com.omnilib.features.library.service;

import com.omnilib.features.account.model.User;
import com.omnilib.features.catalog.integration.tmdb.dto.TmdbTvSeriesDto;
import com.omnilib.features.catalog.model.TvSeries;
import com.omnilib.features.catalog.repository.TvSeriesRepository;
import com.omnilib.features.catalog.service.TmdbMovieService;
import com.omnilib.features.library.dto.LibrarySeriesRequest;
import com.omnilib.features.library.dto.LibrarySeriesResponse;
import com.omnilib.features.library.dto.LibrarySeriesUpdateRequest;
import com.omnilib.features.library.dto.MovieReviewRequest;
import com.omnilib.features.library.mapper.LibrarySeriesMapper;
import com.omnilib.features.library.model.LibraryReview;
import com.omnilib.features.library.model.SeriesStatus;
import com.omnilib.features.library.model.UserTvSeries;
import com.omnilib.features.library.repository.UserTvSeriesRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TvSeriesLibraryService {
    private final TvSeriesRepository tvSeriesRepository;
    private final UserTvSeriesRepository userTvSeriesRepository;
    private final TmdbMovieService tmdbService;

    @Transactional
    public LibrarySeriesResponse addSeries(Long tmdbId, LibrarySeriesRequest request, User user) {
        TvSeries series = getOrFetchSeries(tmdbId);

        if (userTvSeriesRepository.existsByUserAndSeries(user, series)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "TV series is already in your library");
        }

        UserTvSeries userSeries = new UserTvSeries();
        userSeries.setUser(user);
        userSeries.setSeries(series);
        userSeries.setStatus(request == null || request.status() == null
                ? SeriesStatus.WANT_TO_WATCH : request.status());
        return LibrarySeriesMapper.toResponse(userTvSeriesRepository.save(userSeries));
    }

    @Transactional
    public TvSeries getOrFetchSeries(Long tmdbId) {
        return tvSeriesRepository.findByTmdbId(tmdbId).orElseGet(() -> fetchAndSaveSeries(tmdbId));
    }

    @Transactional
    public LibrarySeriesResponse updateSeries(Long tmdbId, LibrarySeriesUpdateRequest request, User user) {
        UserTvSeries userSeries = findUserSeries(tmdbId, user);
        if (request.getStatus() != null) {
            userSeries.setStatus(request.getStatus());
        }
        if (request.getFavorite() != null) {
            userSeries.setFavorite(request.getFavorite());
        }
        if (request.hasStartedAt() || request.hasCompletedAt()) {
            LocalDate startedAt = request.hasStartedAt() ? request.getStartedAt() : userSeries.getStartedAt();
            LocalDate completedAt = request.hasCompletedAt() ? request.getCompletedAt() : userSeries.getCompletedAt();
            if (startedAt != null && completedAt != null && completedAt.isBefore(startedAt)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "completedAt must not be before startedAt");
            }
            userSeries.setStartedAt(startedAt);
            userSeries.setCompletedAt(completedAt);
        }
        if (request.hasSeasonNumber() || request.hasEpisodeNumber()) {
            updateProgress(userSeries, request);
        }
        if (request.hasLastWatchedAt()) {
            userSeries.setLastWatchedAt(request.getLastWatchedAt());
        }
        if (request.hasReview()) {
            MovieReviewRequest review = request.getReview();
            userSeries.setLibraryReview(review == null ? null : LibraryReview.save(userSeries.getLibraryReview(), review));
        }
        return LibrarySeriesMapper.toResponse(userSeries);
    }

    private void updateProgress(UserTvSeries userSeries, LibrarySeriesUpdateRequest request) {
        Integer seasonNumber = request.hasSeasonNumber() ? request.getSeasonNumber() : userSeries.getCurrentSeasonNumber();
        Integer episodeNumber = request.hasEpisodeNumber() ? request.getEpisodeNumber() : userSeries.getCurrentEpisodeNumber();

        if (seasonNumber == null && episodeNumber == null) {
            userSeries.setCurrentSeasonNumber(null);
            userSeries.setCurrentEpisodeNumber(null);
            return;
        }
        if (seasonNumber == null || episodeNumber == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Provide both a season and an episode");
        }

        TvSeries series = userSeries.getSeries();
        if (series.getEpisodesBySeason().isEmpty()) {
            updateEpisodeCounts(series, tmdbService.getTvSeriesById(series.getTmdbId()));
        }
        Integer episodeCount = series.getEpisodesBySeason().get(seasonNumber);
        if (episodeCount == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Season is not available for this TV series");
        }
        if (episodeNumber < 1 || episodeNumber > episodeCount) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Episode is not available for this season");
        }
        userSeries.setCurrentSeasonNumber(seasonNumber);
        userSeries.setCurrentEpisodeNumber(episodeNumber);
    }

    @Transactional
    public void removeSeries(Long tmdbId, User user) {
        userTvSeriesRepository.delete(findUserSeries(tmdbId, user));
    }

    @Transactional(readOnly = true)
    public List<LibrarySeriesResponse> getUserSeries(User user) {
        return userTvSeriesRepository.findAllByUser(user).stream()
                .map(LibrarySeriesMapper::toResponse)
                .toList();
    }

    private UserTvSeries findUserSeries(Long tmdbId, User user) {
        TvSeries series = tvSeriesRepository.findByTmdbId(tmdbId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "TV series not found"));
        return userTvSeriesRepository.findByUserAndSeries(user, series)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "TV series is not in your library"));
    }

    public TvSeries findOrFetchSeries(Long tmdbId) {
        return tvSeriesRepository.findByTmdbId(tmdbId).orElseGet(() -> fetchSeries(tmdbId));
    }

    private TvSeries fetchAndSaveSeries(Long tmdbId) {
        return tvSeriesRepository.save(fetchSeries(tmdbId));
    }

    private TvSeries fetchSeries(Long tmdbId) {
        TmdbTvSeriesDto dto = tmdbService.getTvSeriesById(tmdbId);
        TvSeries series = new TvSeries();
        series.setTmdbId(dto.id());
        series.setName(dto.name());
        series.setOriginalName(dto.originalName());
        series.setOverview(dto.overview());
        series.setPosterPath(dto.posterPath());
        if (dto.images() != null) {
            series.getBackdropPaths().addAll(dto.images().backdropPaths());
        }
        series.setFirstAirDate(parseDate(dto.firstAirDate()));
        series.setLastAirDate(parseDate(dto.lastAirDate()));
        updateEpisodeCounts(series, dto);
        series.setVoteAverage(dto.voteAverage());
        if (dto.creators() != null) {
            series.setCreators(dto.creators().stream()
                    .map(creator -> creator.name())
                    .filter(name -> name != null && !name.isBlank())
                    .distinct()
                    .toList());
        }
        if (dto.genres() != null) {
            series.setGenres(dto.genres().stream()
                    .map(genre -> genre.name())
                    .filter(name -> name != null && !name.isBlank())
                    .distinct()
                    .toList());
        }
        return series;
    }

    private LocalDate parseDate(String date) {
        return date == null || date.isBlank() ? null : LocalDate.parse(date);
    }

    private void updateEpisodeCounts(TvSeries series, TmdbTvSeriesDto dto) {
        series.setNumberOfSeasons(dto.numberOfSeasons());
        series.setNumberOfEpisodes(dto.numberOfEpisodes());
        if (dto.seasons() == null) {
            return;
        }
        for (TmdbTvSeriesDto.Season season : dto.seasons()) {
            if (season.seasonNumber() != null && season.seasonNumber() >= 0
                    && season.episodeCount() != null && season.episodeCount() >= 0) {
                series.getEpisodesBySeason().put(season.seasonNumber(), season.episodeCount());
            }
        }
    }
}
