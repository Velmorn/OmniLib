package com.omnilib.features.catalog.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Entity
@Table(name = "tv_series")
@Getter
@Setter
@NoArgsConstructor
public class TvSeries {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "tmdb_id", nullable = false, unique = true)
    private Long tmdbId;

    @Column(nullable = false)
    private String name;

    @Column(name = "original_name")
    private String originalName;

    @Column(columnDefinition = "TEXT")
    private String overview;

    @Column(name = "poster_path")
    private String posterPath;

    @ElementCollection
    @CollectionTable(name = "tv_series_backdrops", joinColumns = @JoinColumn(name = "series_id"))
    @OrderColumn(name = "position")
    @Column(name = "file_path", nullable = false)
    private List<String> backdropPaths = new ArrayList<>();

    @Column(name = "first_air_date")
    private LocalDate firstAirDate;

    @Column(name = "last_air_date")
    private LocalDate lastAirDate;

    @Column(name = "number_of_seasons")
    private Integer numberOfSeasons;

    @Column(name = "number_of_episodes")
    private Integer numberOfEpisodes;

    @ElementCollection
    @CollectionTable(name = "tv_series_season_episodes", joinColumns = @JoinColumn(name = "series_id"))
    @MapKeyColumn(name = "season_number", nullable = false)
    @Column(name = "episode_count", nullable = false)
    private Map<Integer, Integer> episodesBySeason = new HashMap<>();

    @Column(name = "vote_average")
    private Double voteAverage;

    @ElementCollection
    @CollectionTable(name = "tv_series_creators", joinColumns = @JoinColumn(name = "series_id"))
    @Column(name = "creator", nullable = false)
    private List<String> creators = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "tv_series_genres", joinColumns = @JoinColumn(name = "series_id"))
    @Column(name = "genre", nullable = false)
    private List<String> genres = new ArrayList<>();
}
