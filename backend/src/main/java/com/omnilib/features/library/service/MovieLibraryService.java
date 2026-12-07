package com.omnilib.features.library.service;

import com.omnilib.features.account.model.User;
import com.omnilib.features.catalog.integration.tmdb.dto.TmdbCrewMemberDto;
import com.omnilib.features.catalog.integration.tmdb.dto.TmdbMovieDto;
import com.omnilib.features.catalog.model.Movie;
import com.omnilib.features.catalog.repository.MovieRepository;
import com.omnilib.features.catalog.service.TmdbMovieService;
import com.omnilib.features.library.dto.LibraryMovieRequest;
import com.omnilib.features.library.dto.LibraryMovieResponse;
import com.omnilib.features.library.dto.LibraryMovieUpdateRequest;
import com.omnilib.features.library.dto.MovieReviewRequest;
import com.omnilib.features.library.mapper.LibraryMovieMapper;
import com.omnilib.features.library.model.LibraryReview;
import com.omnilib.features.library.model.MovieStatus;
import com.omnilib.features.library.model.UserMovie;
import com.omnilib.features.library.repository.UserMovieRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MovieLibraryService {
    private final MovieRepository movieRepository;
    private final UserMovieRepository userMovieRepository;
    private final TmdbMovieService tmdbMovieService;

    @Transactional
    public LibraryMovieResponse addMovie(Long tmdbId, LibraryMovieRequest request, User user) {
        Movie movie = getOrFetchMovie(tmdbId);

        if (userMovieRepository.existsByUserAndMovie(user, movie)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Movie is already in your library"
            );
        }

        UserMovie userMovie = new UserMovie();
        userMovie.setUser(user);
        userMovie.setMovie(movie);
        userMovie.setStatus(request == null || request.status() == null
                ? MovieStatus.WANT_TO_WATCH : request.status());

        return LibraryMovieMapper.toResponse(userMovieRepository.save(userMovie));
    }

    @Transactional
    public Movie getOrFetchMovie(Long tmdbId) {
        return movieRepository.findByTmdbId(tmdbId).orElseGet(() -> fetchAndSaveMovie(tmdbId));
    }

    @Transactional
    public LibraryMovieResponse updateMovie(Long tmdbId, LibraryMovieUpdateRequest request, User user) {
        UserMovie userMovie = findUserMovie(tmdbId, user);
        if (request.getStatus() != null) {
            userMovie.setStatus(request.getStatus());
        }
        if (request.getFavorite() != null) {
            userMovie.setFavorite(request.getFavorite());
        }
        if (request.hasWatchedAt()) {
            userMovie.setWatchedAt(request.getWatchedAt());
        }
        if (request.hasStoppedAtMinute()) {
            updateProgress(userMovie, request.getStoppedAtMinute());
        }
        if (request.hasReview()) {
            MovieReviewRequest review = request.getReview();
            userMovie.setLibraryReview(review == null ? null : LibraryReview.save(userMovie.getLibraryReview(), review));
        }
        return LibraryMovieMapper.toResponse(userMovie);
    }

    private void updateProgress(UserMovie userMovie, Integer stoppedAtMinute) {
        if (userMovie.getStatus() != MovieStatus.IN_PROGRESS && userMovie.getStatus() != MovieStatus.ABANDONED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Progress can only be edited for movies in progress or abandoned");
        }
        Movie movie = userMovie.getMovie();
        if (stoppedAtMinute != null && movie.getRuntimeMinutes() == null) {
            movie.setRuntimeMinutes(runtimeMinutes(tmdbMovieService.getMovieById(movie.getTmdbId())));
        }
        if (stoppedAtMinute != null && movie.getRuntimeMinutes() != null
                && stoppedAtMinute > movie.getRuntimeMinutes()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Minute exceeds the movie runtime");
        }
        userMovie.setStoppedAtMinute(stoppedAtMinute);
    }

    private UserMovie findUserMovie(Long tmdbId, User user) {
        Movie movie = movieRepository.findByTmdbId(tmdbId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Movie not found"));
        return userMovieRepository.findByUserAndMovie(user, movie)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Movie is not in your library"));
    }

    public Movie findOrFetchMovie(Long tmdbId) {
        return movieRepository.findByTmdbId(tmdbId).orElseGet(() -> fetchMovie(tmdbId));
    }

    private Movie fetchAndSaveMovie(Long tmdbId) {
        return movieRepository.save(fetchMovie(tmdbId));
    }

    private Movie fetchMovie(Long tmdbId) {
        TmdbMovieDto dto = tmdbMovieService.getMovieById(tmdbId);

        Movie movie = new Movie();
        movie.setTmdbId(dto.id());
        movie.setTitle(dto.title());
        movie.setOriginalTitle(dto.originalTitle());
        movie.setOverview(dto.overview());
        movie.setRuntimeMinutes(runtimeMinutes(dto));
        movie.setPosterPath(dto.posterPath());
        if (dto.images() != null) {
            movie.getBackdropPaths().addAll(dto.images().backdropPaths());
        }
        movie.setVoteAverage(dto.voteAverage());
        if (dto.genres() != null) {
            movie.setGenres(dto.genres().stream()
                    .map(genre -> genre.name())
                    .filter(name -> name != null && !name.isBlank())
                    .distinct()
                    .toList());
        }
        if (dto.credits() != null && dto.credits().crew() != null) {
            movie.setDirectors(dto.credits().crew().stream()
                    .filter(crewMember -> "Director".equals(crewMember.job()))
                    .map(TmdbCrewMemberDto::name)
                    .filter(name -> name != null && !name.isBlank())
                    .distinct()
                    .toList());
        }

        if (dto.releaseDate() != null && !dto.releaseDate().isBlank()) {
            movie.setReleaseDate(LocalDate.parse(dto.releaseDate()));
        }

        return movie;
    }

    @Transactional
    public void removeMovie(Long tmdbId, User user) {
        userMovieRepository.delete(findUserMovie(tmdbId, user));
    }

    private Integer runtimeMinutes(TmdbMovieDto dto) {
        return dto != null && dto.runtime() != null && dto.runtime() > 0 ? dto.runtime() : null;
    }

    @Transactional(readOnly = true)
    public List<LibraryMovieResponse> getUserMovies(User user) {
        return userMovieRepository.findAllByUser(user)
                .stream()
                .map(LibraryMovieMapper::toResponse)
                .toList();
    }
}
