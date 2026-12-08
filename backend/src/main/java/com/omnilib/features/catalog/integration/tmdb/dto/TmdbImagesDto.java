package com.omnilib.features.catalog.integration.tmdb.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record TmdbImagesDto(List<Backdrop> backdrops) {
    private static final int MAX_BACKDROPS = 12;

    public List<String> backdropPaths() {
        if (backdrops == null) {
            return List.of();
        }
        return backdrops.stream()
                .map(Backdrop::filePath)
                .filter(path -> path != null && !path.isBlank())
                .distinct()
                .limit(MAX_BACKDROPS)
                .toList();
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Backdrop(@JsonProperty("file_path") String filePath) { }
}
