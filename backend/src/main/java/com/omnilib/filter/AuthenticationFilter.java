package com.omnilib.filter;

import com.omnilib.model.entity.User;
import com.omnilib.service.AuthenticationService;
import com.omnilib.service.JsonWebToken;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpFilter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Set;

@Component
@AllArgsConstructor
public class AuthenticationFilter extends HttpFilter {
    private static final Set<String> UNSECURED_ENDPOINTS = Set.of(
            "/api/authentication/login",
            "/api/authentication/register",
            "/api/authentication/send-email-verification-token",
            "/api/authentication/validate-email-verification-token",
            "/api/authentication/send-password-reset-token",
            "/api/authentication/reset-password"
    );

    private final JsonWebToken jsonWebTokenService;
    private final AuthenticationService authenticationService;

    @Override
    protected void doFilter(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        response.addHeader("Access-Control-Allow-Origin", "*");
        response.addHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS, DELETE, PUT, PATCH");
        response.addHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            response.setStatus(HttpServletResponse.SC_OK);
            return;
        }

        String path = request.getRequestURI();
        if (UNSECURED_ENDPOINTS.contains(path)) {
            chain.doFilter(request, response);
            return;
        }

        User user;
        try {
            String authorization = request.getHeader("Authorization");
            if (authorization == null || !authorization.startsWith("Bearer ")) {
                throw new ServletException("Token missing");
            }
            String token = authorization.substring(7);
            if (jsonWebTokenService.isTokenExpired(token)) {
                throw new ServletException("Invalid token");
            }
            String email = jsonWebTokenService.getEmailFromToken(token);
            user = authenticationService.getUser(email);
        } catch (Exception e) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.getWriter().write("{\"message\":\"Invalid authentication token, or token missing.\"}");
            return;
        }

        request.setAttribute("user", user);
        boolean mayReadOwnAccount = "/api/authentication/user".equals(path);
        if (!user.isEmailVerified() && !mayReadOwnAccount) {
            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
            response.setContentType("application/json");
            response.getWriter().write("{\"message\":\"Verify your email to access this resource.\"}");
            return;
        }
        chain.doFilter(request, response);
    }
}
