package com.omnilib.shared.config;

import com.omnilib.features.account.filter.AuthenticationFilter;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.http.HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN;
import static org.springframework.http.HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS;
import static org.springframework.http.HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD;
import static org.springframework.http.HttpHeaders.ORIGIN;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class CorsConfigTests {
    private static final String FRONTEND = "https://app.example.test";
    private final MockMvc mvc = MockMvcBuilders.standaloneSetup(new ApiController())
            .addFilters(new CorsConfig().frontendCorsFilter(FRONTEND).getFilter(),
                    new AuthenticationFilter(null, null))
            .build();

    @Test
    void permitsFrontendPreflightWithoutAuthentication() throws Exception {
        mvc.perform(options("/api/example")
                        .header(ORIGIN, FRONTEND)
                        .header(ACCESS_CONTROL_REQUEST_METHOD, "GET")
                        .header(ACCESS_CONTROL_REQUEST_HEADERS, "authorization"))
                .andExpect(status().isOk())
                .andExpect(header().string(ACCESS_CONTROL_ALLOW_ORIGIN, FRONTEND));
    }

    @Test
    void rejectsRequestsFromOtherOrigins() throws Exception {
        mvc.perform(get("/api/example").header(ORIGIN, "https://other.example.test"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist(ACCESS_CONTROL_ALLOW_ORIGIN));
    }

    @Test
    void frontendOriginDoesNotGrantAccessToProtectedEndpoints() throws Exception {
        mvc.perform(get("/api/example").header(ORIGIN, FRONTEND))
                .andExpect(status().isUnauthorized())
                .andExpect(header().string(ACCESS_CONTROL_ALLOW_ORIGIN, FRONTEND));
        mvc.perform(get("/api/example"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void rejectsWildcardOriginConfiguration() {
        assertThrows(IllegalArgumentException.class, () -> new CorsConfig().frontendCorsFilter("*"));
    }

    @RestController
    static class ApiController {
        @GetMapping("/api/example")
        void example() {
        }
    }
}
