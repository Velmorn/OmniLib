package com.omnilib.features.library.repository;

import com.omnilib.features.account.model.User;
import com.omnilib.features.catalog.model.TvSeries;
import com.omnilib.features.library.model.UserTvSeries;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;

import java.util.List;
import java.util.Optional;

public interface UserTvSeriesRepository extends JpaRepository<UserTvSeries, Long> {
    boolean existsByUserAndSeries(User user, TvSeries series);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<UserTvSeries> findByUserAndSeries(User user, TvSeries series);
    List<UserTvSeries> findAllByUser(User user);
}
