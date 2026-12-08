package com.omnilib.features.library.model;

import com.omnilib.features.account.model.User;
import com.omnilib.features.catalog.model.TvSeries;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.time.LocalDate;

@Entity
@Table(name = "user_tv_series", uniqueConstraints = @UniqueConstraint(
        name = "uk_user_tv_series", columnNames = {"user_id", "series_id"}))
@Getter
@Setter
@NoArgsConstructor
public class UserTvSeries {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "series_id", nullable = false)
    private TvSeries series;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SeriesStatus status = SeriesStatus.WANT_TO_WATCH;

    @Column(nullable = false, columnDefinition = "boolean not null default false")
    private boolean favorite = false;

    @OneToOne(fetch = FetchType.LAZY, cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "review_id", unique = true)
    private LibraryReview libraryReview;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "current_season_number")
    private Integer currentSeasonNumber;

    @Column(name = "current_episode_number")
    private Integer currentEpisodeNumber;

    @Column(name = "last_watched_at")
    private LocalDateTime lastWatchedAt;

    @Column(name = "started_at")
    private LocalDate startedAt;

    @Column(name = "completed_at")
    private LocalDate completedAt;
}
