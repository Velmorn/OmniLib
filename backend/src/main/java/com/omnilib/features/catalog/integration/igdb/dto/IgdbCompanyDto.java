package com.omnilib.features.catalog.integration.igdb.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record IgdbCompanyDto(IgdbNamedDto company, Boolean developer) { }
