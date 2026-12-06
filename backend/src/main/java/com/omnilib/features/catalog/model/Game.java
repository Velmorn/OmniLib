package com.omnilib.features.catalog.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "games")
@Getter
@Setter
@NoArgsConstructor
public class Game {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "igdb_id", nullable = false, unique = true)
    private Long igdbId;

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String summary;

    @Column(name = "cover_url")
    private String coverUrl;

    @ElementCollection
    @CollectionTable(name = "game_screenshots", joinColumns = @JoinColumn(name = "game_id"))
    @OrderColumn(name = "position")
    @Column(name = "image_url", nullable = false)
    private List<String> screenshotUrls = new ArrayList<>();

    @Column(name = "first_release_date")
    private LocalDate firstReleaseDate;

    @Column(name = "igdb_rating")
    private Double igdbRating;

    @ElementCollection
    @CollectionTable(name = "game_genres", joinColumns = @JoinColumn(name = "game_id"))
    @Column(name = "genre", nullable = false)
    private List<String> genres = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "game_platforms", joinColumns = @JoinColumn(name = "game_id"))
    @Column(name = "platform", nullable = false)
    private List<String> platforms = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "game_developers", joinColumns = @JoinColumn(name = "game_id"))
    @Column(name = "developer", nullable = false)
    private List<String> developers = new ArrayList<>();
}
