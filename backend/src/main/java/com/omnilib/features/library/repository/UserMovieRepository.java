package com.omnilib.features.library.repository;

import com.omnilib.features.account.model.User;
import com.omnilib.features.catalog.model.Movie;
import com.omnilib.features.library.model.UserMovie;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import java.util.List;
import java.util.Optional;

public interface UserMovieRepository extends JpaRepository<UserMovie, Long> {
    Boolean existsByUserAndMovie(User user, Movie movie);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<UserMovie> findByUserAndMovie(User user, Movie movie);
    List<UserMovie> findAllByUser(User user);
}
