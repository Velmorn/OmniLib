package com.omnilib.features.catalog.service;

import com.omnilib.features.catalog.integration.igdb.dto.IgdbGameDto;
import com.omnilib.features.catalog.integration.twitch.dto.TwitchTokenResponse;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;

import java.time.Instant;
import java.util.List;

@Service
public class IgdbService {
    private static final String GAME_FIELDS = "id,name,summary,cover.url,first_release_date,rating,"
            + "genres.name,platforms.name,involved_companies.developer,involved_companies.company.name";

    private final RestClient igdbRestClient;
    private final RestClient authRestClient;
    private final String clientId;
    private final String clientSecret;
    private final String authUrl;

    private volatile String accessToken;
    private volatile Instant tokenExpiresAt = Instant.MIN;

    public IgdbService(
            @Qualifier("igdbRestClient") RestClient igdbRestClient,
            @Qualifier("igdbAuthRestClient") RestClient authRestClient,
            @Value("${igdb.client-id}") String clientId,
            @Value("${igdb.client-secret}") String clientSecret,
            @Value("${igdb.auth-url}") String authUrl
    ) {
        this.igdbRestClient = igdbRestClient;
        this.authRestClient = authRestClient;
        this.clientId = clientId;
        this.clientSecret = clientSecret;
        this.authUrl = authUrl;
    }

    public List<IgdbGameDto> searchGames(String query) {
        String safeQuery = query.replace("\\", "\\\\").replace("\"", "\\\"")
                .replace("\r", " ").replace("\n", " ");
        return postGamesQuery("fields " + GAME_FIELDS + "; search \"" + safeQuery + "\"; limit 20;");
    }

    public IgdbGameDto getGameById(Long igdbId) {
        return postGamesQuery("fields " + GAME_FIELDS + ",screenshots.image_id; where id = " + igdbId + "; limit 1;")
                .stream()
                .findFirst()
                .orElse(null);
    }

    private List<IgdbGameDto> postGamesQuery(String query) {
        return igdbRestClient.post()
                .uri("/games")
                .contentType(MediaType.TEXT_PLAIN)
                .accept(MediaType.APPLICATION_JSON)
                .header("Client-ID", clientId)
                .header("Authorization", "Bearer " + getAccessToken())
                .body(query)
                .retrieve()
                .body(new ParameterizedTypeReference<>() { });
    }

    private String getAccessToken() {
        if (accessToken != null && Instant.now().isBefore(tokenExpiresAt)) {
            return accessToken;
        }
        synchronized (this) {
            if (accessToken != null && Instant.now().isBefore(tokenExpiresAt)) {
                return accessToken;
            }
            var tokenUri = UriComponentsBuilder.fromUriString(authUrl)
                    .queryParam("client_id", clientId)
                    .queryParam("client_secret", clientSecret)
                    .queryParam("grant_type", "client_credentials")
                    .build()
                    .encode()
                    .toUri();
            TwitchTokenResponse tokenResponse = authRestClient.post()
                    .uri(tokenUri)
                    .retrieve()
                    .body(TwitchTokenResponse.class);
            if (tokenResponse == null || tokenResponse.accessToken() == null
                    || tokenResponse.accessToken().isBlank()) {
                throw new IllegalStateException("IGDB authentication returned no access token");
            }
            accessToken = tokenResponse.accessToken();
            tokenExpiresAt = Instant.now().plusSeconds(Math.max(1, tokenResponse.expiresIn() - 60));
            return accessToken;
        }
    }
}
