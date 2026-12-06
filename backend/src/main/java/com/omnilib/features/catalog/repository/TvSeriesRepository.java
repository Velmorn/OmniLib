package com.omnilib.features.catalog.repository;

import com.omnilib.features.catalog.model.TvSeries;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TvSeriesRepository extends JpaRepository<TvSeries, Long> {
    Optional<TvSeries> findByTmdbId(Long tmdbId);
}
