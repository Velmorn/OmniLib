package com.omnilib.features.account.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class SupabaseStorageConfig {
    @Bean
    public RestClient supabaseStorageRestClient() {
        return RestClient.create();
    }
}
