package com.omnilib.features.library.model;

import com.omnilib.features.library.dto.LibraryMovieUpdateRequest;
import com.omnilib.features.library.dto.LibraryReviewResponse;
import com.omnilib.features.library.dto.MovieReviewRequest;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

import static org.junit.jupiter.api.Assertions.*;

class LibraryReviewTests {
    @Test
    void spoilerFlagDefaultsToFalseAndCanBeSetOrCleared() {
        var mapper = JsonMapper.builder().build();
        var request = mapper.readValue("""
                {"review":{"rating":8,"review":"Full plot summary","containsSpoilers":true}}
                """, LibraryMovieUpdateRequest.class).getReview();

        var legacyRequest = new MovieReviewRequest(8, "Full plot summary", null, null);
        var review = LibraryReview.save(null, legacyRequest);
        assertFalse(LibraryReviewResponse.from(review).containsSpoilers());

        LibraryReview.save(review, request);
        assertTrue(LibraryReviewResponse.from(review).containsSpoilers());
        assertNotNull(review.getEditedAt());

        LibraryReview.save(review, legacyRequest);
        assertTrue(LibraryReviewResponse.from(review).containsSpoilers());

        LibraryReview.save(review, new MovieReviewRequest(8, "Full plot summary", null, false));
        assertFalse(LibraryReviewResponse.from(review).containsSpoilers());
    }
}
