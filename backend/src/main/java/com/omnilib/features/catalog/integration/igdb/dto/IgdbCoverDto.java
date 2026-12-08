package com.omnilib.features.catalog.integration.igdb.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record IgdbCoverDto(Long id, String url) { }
