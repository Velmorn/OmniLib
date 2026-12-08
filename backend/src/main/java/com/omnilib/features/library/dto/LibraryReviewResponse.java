package com.omnilib.features.library.dto;

import com.omnilib.features.library.model.LibraryReview;
import java.time.LocalDateTime;

public record LibraryReviewResponse(String title, String text, Integer rating, boolean containsSpoilers,
                                    LocalDateTime createdAt, boolean edited, LocalDateTime editedAt) {
    public static LibraryReviewResponse from(LibraryReview review) {
        if (review == null) {
            return null;
        }
        return new LibraryReviewResponse(review.getTitle(), review.getText(), review.getRating(), review.isContainsSpoilers(),
                review.getCreatedAt(), review.getEditedAt() != null, review.getEditedAt());
    }
}
