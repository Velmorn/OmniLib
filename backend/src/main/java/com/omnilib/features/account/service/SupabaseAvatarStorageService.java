package com.omnilib.features.account.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class SupabaseAvatarStorageService {
    private static final Pattern SAFE_BUCKET_NAME = Pattern.compile("^[a-zA-Z0-9_-]{1,100}$");

    private final RestClient supabaseStorageRestClient;

    @Value("${supabase.url:}")
    private String supabaseUrl;

    @Value("${supabase.api-key:}")
    private String supabaseApiKey;

    @Value("${supabase.storage.avatar-bucket:avatars}")
    private String bucket;

    public void upload(String objectPath, byte[] bytes, String contentType) {
        requireConfiguration();
        try {
            supabaseStorageRestClient.post()
                    .uri(objectUrl(objectPath))
                    .headers(this::addAuthHeaders)
                    .contentType(MediaType.parseMediaType(contentType))
                    .header("cache-control", "max-age=3600")
                    .body(bytes)
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientException e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Avatar could not be uploaded to storage");
        }
    }

    public void delete(String objectPath) {
        requireConfiguration();
        try {
            supabaseStorageRestClient.method(org.springframework.http.HttpMethod.DELETE)
                    .uri(normalizedSupabaseUrl() + "/storage/v1/object/" + bucket)
                    .headers(this::addAuthHeaders)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("prefixes", List.of(objectPath)))
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientException e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    "Avatar could not be removed from storage");
        }
    }

    public String publicUrl(String objectPath) {
        requireConfiguration();
        return normalizedSupabaseUrl() + "/storage/v1/object/public/" + bucket + "/" + objectPath;
    }

    public boolean isConfigured() {
        return supabaseUrl != null && !supabaseUrl.isBlank()
                && supabaseApiKey != null && !supabaseApiKey.isBlank()
                && bucket != null && SAFE_BUCKET_NAME.matcher(bucket).matches();
    }

    private void requireConfiguration() {
        if (!isConfigured()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Avatar storage is not configured");
        }
    }

    private String objectUrl(String objectPath) {
        return normalizedSupabaseUrl() + "/storage/v1/object/" + bucket + "/" + objectPath;
    }

    private void addAuthHeaders(HttpHeaders headers) {
        headers.set("apikey", supabaseApiKey);
        // Legacy service-role keys are JWTs; new Supabase secret keys are not.
        if (supabaseApiKey.startsWith("eyJ")) {
            headers.setBearerAuth(supabaseApiKey);
        }
    }

    private String normalizedSupabaseUrl() {
        return supabaseUrl.replaceAll("/+$", "");
    }
}
