package com.omnilib.features.library.model;

import com.omnilib.features.library.dto.MovieReviewRequest;
import jakarta.persistence.*;
import lombok.Getter;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Objects;

@Entity
@Table(name = "library_reviews")
@Getter
public class LibraryReview {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 120)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String text;

    private Integer rating;

    @Column(name = "contains_spoilers", nullable = false, columnDefinition = "boolean default false")
    private boolean containsSpoilers;

    private LocalDateTime createdAt;
    private LocalDateTime editedAt;

    public static LibraryReview save(LibraryReview current, MovieReviewRequest request) {
        LibraryReview review = current == null ? new LibraryReview() : current;
        review.apply(request, current == null);
        return review;
    }

    protected void apply(MovieReviewRequest request, boolean creating) {
        String title = normalize(request.title());
        String text = normalize(request.review());
        if (request.rating() == null && text == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Add a rating or write a review");
        }
        boolean updatedContainsSpoilers = request.containsSpoilers() == null
                ? containsSpoilers : request.containsSpoilers();

        if (creating) {
            createdAt = LocalDateTime.now();
        } else if (!Objects.equals(this.title, title) || !Objects.equals(this.text, text)
                || !Objects.equals(rating, request.rating()) || containsSpoilers != updatedContainsSpoilers) {
            editedAt = LocalDateTime.now();
        }
        this.title = title;
        this.text = text;
        rating = request.rating();
        containsSpoilers = updatedContainsSpoilers;
    }

    private static String normalize(String value) {
        return value == null || value.isBlank() ? null : value.strip();
    }
}
