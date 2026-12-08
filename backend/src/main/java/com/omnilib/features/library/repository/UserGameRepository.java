package com.omnilib.features.library.repository;

import com.omnilib.features.account.model.User;
import com.omnilib.features.catalog.model.Game;
import com.omnilib.features.library.model.UserGame;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import java.util.List;
import java.util.Optional;

public interface UserGameRepository extends JpaRepository<UserGame, Long> {
    boolean existsByUserAndGame(User user, Game game);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<UserGame> findByUserAndGame(User user, Game game);
    List<UserGame> findAllByUser(User user);
}
