package com.omnilib.features.library.dto;

import com.omnilib.features.library.model.SeriesStatus;
import com.fasterxml.jackson.annotation.JsonSetter;
import com.fasterxml.jackson.annotation.Nulls;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
public class LibrarySeriesUpdateRequest {
    @JsonSetter(nulls = Nulls.FAIL)
    private SeriesStatus status;
    @JsonSetter(nulls = Nulls.FAIL)
    private Boolean favorite;
    @Min(0)
    private Integer seasonNumber;
    @Getter(AccessLevel.NONE)
    @Setter(AccessLevel.NONE)
    private boolean seasonNumberProvided;
    @Min(1)
    private Integer episodeNumber;
    @Getter(AccessLevel.NONE)
    @Setter(AccessLevel.NONE)
    private boolean episodeNumberProvided;
    private LocalDate startedAt;
    @Getter(AccessLevel.NONE)
    @Setter(AccessLevel.NONE)
    private boolean startedAtProvided;
    private LocalDate completedAt;
    @Getter(AccessLevel.NONE)
    @Setter(AccessLevel.NONE)
    private boolean completedAtProvided;
    private LocalDateTime lastWatchedAt;
    @Getter(AccessLevel.NONE)
    @Setter(AccessLevel.NONE)
    private boolean lastWatchedAtProvided;
    @Valid
    private MovieReviewRequest review;
    @Getter(AccessLevel.NONE)
    @Setter(AccessLevel.NONE)
    private boolean reviewProvided;

    public void setSeasonNumber(Integer seasonNumber) {
        this.seasonNumber = seasonNumber;
        seasonNumberProvided = true;
    }

    public boolean hasSeasonNumber() {
        return seasonNumberProvided;
    }

    public void setEpisodeNumber(Integer episodeNumber) {
        this.episodeNumber = episodeNumber;
        episodeNumberProvided = true;
    }

    public boolean hasEpisodeNumber() {
        return episodeNumberProvided;
    }

    public void setStartedAt(LocalDate startedAt) {
        this.startedAt = startedAt;
        startedAtProvided = true;
    }

    public boolean hasStartedAt() {
        return startedAtProvided;
    }

    public void setCompletedAt(LocalDate completedAt) {
        this.completedAt = completedAt;
        completedAtProvided = true;
    }

    public boolean hasCompletedAt() {
        return completedAtProvided;
    }

    public void setLastWatchedAt(LocalDateTime lastWatchedAt) {
        this.lastWatchedAt = lastWatchedAt;
        lastWatchedAtProvided = true;
    }

    public boolean hasLastWatchedAt() {
        return lastWatchedAtProvided;
    }

    public void setReview(MovieReviewRequest review) {
        this.review = review;
        reviewProvided = true;
    }

    public boolean hasReview() {
        return reviewProvided;
    }
}
