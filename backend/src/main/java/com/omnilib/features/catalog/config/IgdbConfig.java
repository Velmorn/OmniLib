package com.omnilib.features.catalog.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class IgdbConfig {
    @Bean
    public RestClient igdbRestClient(@Value("${igdb.base-url}") String baseUrl) {
        return RestClient.builder().baseUrl(baseUrl).build();
    }

    @Bean
    public RestClient igdbAuthRestClient() {
        return RestClient.create();
    }
}
