package com.omnilib.features.catalog.integration.igdb.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record IgdbGameDto(
        Long id,
        String name,
        String summary,
        IgdbCoverDto cover,
        @JsonProperty("first_release_date") Long firstReleaseDate,
        Double rating,
        List<IgdbNamedDto> genres,
        List<IgdbNamedDto> platforms,
        @JsonProperty("involved_companies") List<IgdbCompanyDto> involvedCompanies,
        List<Screenshot> screenshots
) {
    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Screenshot(@JsonProperty("image_id") String imageId) { }
}
