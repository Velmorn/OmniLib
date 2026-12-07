package com.omnilib.features.library.dto;

import com.omnilib.features.library.model.MovieStatus;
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
public class LibraryMovieUpdateRequest {
    @JsonSetter(nulls = Nulls.FAIL)
    private MovieStatus status;
    @JsonSetter(nulls = Nulls.FAIL)
    private Boolean favorite;
    @Min(0)
    private Integer stoppedAtMinute;
    @Getter(AccessLevel.NONE)
    @Setter(AccessLevel.NONE)
    private boolean stoppedAtMinuteProvided;
    private LocalDate watchedAt;
    @Getter(AccessLevel.NONE)
    @Setter(AccessLevel.NONE)
    private boolean watchedAtProvided;
    @Valid
    private MovieReviewRequest review;
    @Getter(AccessLevel.NONE)
    @Setter(AccessLevel.NONE)
    private boolean reviewProvided;

    public void setStoppedAtMinute(Integer stoppedAtMinute) {
        this.stoppedAtMinute = stoppedAtMinute;
        stoppedAtMinuteProvided = true;
    }

    public boolean hasStoppedAtMinute() {
        return stoppedAtMinuteProvided;
    }

    public void setWatchedAt(LocalDate watchedAt) {
        this.watchedAt = watchedAt;
        watchedAtProvided = true;
    }

    public boolean hasWatchedAt() {
        return watchedAtProvided;
    }

    public void setReview(MovieReviewRequest review) {
        this.review = review;
        reviewProvided = true;
    }

    public boolean hasReview() {
        return reviewProvided;
    }
}
