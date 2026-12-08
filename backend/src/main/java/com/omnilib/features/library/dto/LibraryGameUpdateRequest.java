package com.omnilib.features.library.dto;

import com.omnilib.features.library.model.GameStatus;
import com.fasterxml.jackson.annotation.JsonSetter;
import com.fasterxml.jackson.annotation.Nulls;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class LibraryGameUpdateRequest {
    @JsonSetter(nulls = Nulls.FAIL)
    private GameStatus status;
    @JsonSetter(nulls = Nulls.FAIL)
    private Boolean favorite;
    @Min(0)
    private Integer playtimeMinutes;
    @Getter(AccessLevel.NONE)
    @Setter(AccessLevel.NONE)
    private boolean playtimeMinutesProvided;
    private LocalDate startedAt;
    @Getter(AccessLevel.NONE)
    @Setter(AccessLevel.NONE)
    private boolean startedAtProvided;
    private LocalDate completedAt;
    @Getter(AccessLevel.NONE)
    @Setter(AccessLevel.NONE)
    private boolean completedAtProvided;
    @Valid
    private MovieReviewRequest review;
    @Getter(AccessLevel.NONE)
    @Setter(AccessLevel.NONE)
    private boolean reviewProvided;

    public void setPlaytimeMinutes(Integer playtimeMinutes) {
        this.playtimeMinutes = playtimeMinutes;
        playtimeMinutesProvided = true;
    }

    public boolean hasPlaytimeMinutes() {
        return playtimeMinutesProvided;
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

    public void setReview(MovieReviewRequest review) {
        this.review = review;
        reviewProvided = true;
    }

    public boolean hasReview() {
        return reviewProvided;
    }
}
