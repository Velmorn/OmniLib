package com.omnilib.features.account.service;

import com.omnilib.features.account.dto.AuthenticationRequestBody;
import com.omnilib.features.account.dto.AuthenticationResponseBody;
import com.omnilib.features.account.dto.ProfileUpdateRequest;
import com.omnilib.features.account.dto.RegistrationRequestBody;
import com.omnilib.features.account.model.User;
import com.omnilib.features.account.repository.UserRepository;
import com.omnilib.features.notification.service.NotificationService;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwsHeader;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.SigningKeyResolverAdapter;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigInteger;
import java.security.KeyFactory;
import java.security.PublicKey;
import java.security.spec.RSAPublicKeySpec;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthenticationService {
    private static final Logger logger = LoggerFactory.getLogger(AuthenticationService.class);
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final int TOKEN_DURATION_MINUTES = 15;
    private static final int RESEND_COOLDOWN_SECONDS = 60;
    private static final int MAX_TOKEN_ATTEMPTS = 5;
    private static final String WELCOME_NOTIFICATION = "Welcome to OmniLib! Add movies, TV series, and games to start building your library.";
    private static final String PASSWORD_CHANGED_NOTIFICATION = "Your OmniLib password was changed.";
    private static final long MAX_AVATAR_SIZE_BYTES = 5L * 1024 * 1024;

    private final UserRepository userRepository;
    private final Encoder encoder;
    private final JsonWebToken jsonWebToken;
    private final EmailService emailService;
    private final NotificationService notifications;
    private final RestClient googleOAuthRestClient;
    private final SupabaseAvatarStorageService avatarStorageService;

    @Value("${GOOGLE_CLIENT_ID:${google.oauth.client-id:}}")
    private String googleClientId;

    @Value("${GOOGLE_CLIENT_SECRET:${google.oauth.client-secret:}}")
    private String googleClientSecret;

    @Value("${google.oauth.redirect-uri:https://omnilib.netlify.app/authentication/google}")
    private String googleRedirectUri;

    public AuthenticationResponseBody login(AuthenticationRequestBody request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                        "Invalid email or password"));
        if (!encoder.matches(request.getPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }
        if (!user.isEmailVerified()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Verify your email before signing in");
        }
        if (encoder.needsUpgrade(user.getPassword())) {
            user.setPassword(encoder.encode(request.getPassword()));
            userRepository.save(user);
        }
        return new AuthenticationResponseBody(jsonWebToken.generateToken(user.getEmail()),
                "Authentication successful");
    }

    @Transactional
    public AuthenticationResponseBody register(RegistrationRequestBody request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }
        String username;
        if (request.username() == null || request.username().isBlank()) {
            username = generateUsername(request.email());
        } else {
            username = request.username().toLowerCase(Locale.ROOT);
            if (userRepository.existsByUsernameIgnoreCase(username)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this username already exists");
            }
        }
        User user = userRepository.save(new User(request.email(), encoder.encode(request.password()), username));
        notifications.sendSystem(user, WELCOME_NOTIFICATION);
        issueEmailVerificationToken(user);
        return new AuthenticationResponseBody(jsonWebToken.generateToken(user.getEmail()),
                "Registration successful. Verify your email to use OmniLib.");
    }

    @Transactional
    public AuthenticationResponseBody googleLoginOrSignup(String code) {
        if (googleClientId.isBlank() || googleClientSecret.isBlank() || googleRedirectUri.isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Google sign-in is not configured");
        }
        MultiValueMap<String, String> body = new LinkedMultiValueMap<>();
        body.add("code", code);
        body.add("client_id", googleClientId);
        body.add("client_secret", googleClientSecret);
        body.add("redirect_uri", googleRedirectUri);
        body.add("grant_type", "authorization_code");

        try {
            Map response = googleOAuthRestClient.post()
                    .uri("https://oauth2.googleapis.com/token")
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                    .body(body)
                    .retrieve()
                    .body(Map.class);
            if (response == null || !(response.get("id_token") instanceof String idToken)) {
                throw invalidGoogleCredential();
            }

            Claims claims = getVerifiedGoogleClaims(idToken);
            String email = claims.get("email", String.class);
            Boolean emailVerified = claims.get("email_verified", Boolean.class);
            if (email == null || email.isBlank() || !Boolean.TRUE.equals(emailVerified)) {
                throw invalidGoogleCredential();
            }

            User user = userRepository.findByEmail(email)
                    .orElseGet(() -> new User(email, null, generateUsername(email)));
            boolean newAccount = user.getId() == null;
            // A verified Google identity also verifies an existing unverified OmniLib account.
            if (!user.isEmailVerified()) {
                user.setEmailVerified(true);
                user.setEmailVerificationToken(null);
                user.setEmailVerificationTokenExpiryDate(null);
                user.setEmailVerificationFailedAttempts(0);
            }
            User savedUser = userRepository.save(user);
            if (newAccount) {
                notifications.sendSystem(savedUser, WELCOME_NOTIFICATION);
            }
            return new AuthenticationResponseBody(jsonWebToken.generateToken(email),
                    "Google authentication succeeded.");
        } catch (ResponseStatusException e) {
            throw e;
        } catch (RestClientException | IllegalArgumentException | JwtException e) {
            throw invalidGoogleCredential();
        }
    }

    @SuppressWarnings("unchecked")
    private Claims getVerifiedGoogleClaims(String idToken) {
        Map<String, Object> jwks = googleOAuthRestClient.get()
                .uri("https://www.googleapis.com/oauth2/v3/certs")
                .retrieve()
                .body(Map.class);
        if (jwks == null || !(jwks.get("keys") instanceof List<?> keys)) {
            throw invalidGoogleCredential();
        }

        Claims claims = io.jsonwebtoken.Jwts.parserBuilder()
                .setSigningKeyResolver(new SigningKeyResolverAdapter() {
                    @Override
                    public java.security.Key resolveSigningKey(JwsHeader header, Claims ignored) {
                        if (!"RS256".equals(header.getAlgorithm())) {
                            throw invalidGoogleCredential();
                        }
                        String keyId = header.getKeyId();
                        return keys.stream()
                                .filter(Map.class::isInstance)
                                .map(key -> (Map<String, Object>) key)
                                .filter(key -> keyId != null && keyId.equals(key.get("kid")))
                                .findFirst()
                                .map(AuthenticationService.this::rsaPublicKey)
                                .orElseThrow(AuthenticationService::invalidGoogleCredential);
                    }
                })
                .build()
                .parseClaimsJws(idToken)
                .getBody();

        String issuer = claims.getIssuer();
        if (!("accounts.google.com".equals(issuer) || "https://accounts.google.com".equals(issuer))) {
            throw invalidGoogleCredential();
        }
        Object audience = claims.get("aud");
        boolean validAudience = googleClientId.equals(audience)
                || audience instanceof List<?> audiences && audiences.contains(googleClientId);
        if (!validAudience) {
            throw invalidGoogleCredential();
        }
        return claims;
    }

    private PublicKey rsaPublicKey(Map<String, Object> key) {
        try {
            BigInteger modulus = new BigInteger(1, Base64.getUrlDecoder().decode((String) key.get("n")));
            BigInteger exponent = new BigInteger(1, Base64.getUrlDecoder().decode((String) key.get("e")));
            return KeyFactory.getInstance("RSA").generatePublic(new RSAPublicKeySpec(modulus, exponent));
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid Google signing key", e);
        }
    }

    private static ResponseStatusException invalidGoogleCredential() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid Google authorization code");
    }

    private String generateUsername(String email) {
        String localPart = email.substring(0, email.indexOf('@')).toLowerCase(Locale.ROOT);
        String base = localPart.replaceAll("[^a-z0-9_]+", "_").replaceAll("^_+|_+$", "");
        if (base.length() < 3) {
            base = "user";
        }
        base = base.substring(0, Math.min(base.length(), 24));

        String candidate = base;
        int suffix = 2;
        while (userRepository.existsByUsernameIgnoreCase(candidate)) {
            String suffixText = "_" + suffix++;
            candidate = base.substring(0, Math.min(base.length(), 30 - suffixText.length())) + suffixText;
        }
        return candidate;
    }

    public User updateProfile(User user, ProfileUpdateRequest request) {
        String username = request.username().trim().toLowerCase(Locale.ROOT);
        if (!user.getUsername().equalsIgnoreCase(username)
                && userRepository.existsByUsernameIgnoreCase(username)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This username is already taken");
        }
        user.setUsername(username);
        user.setBio(request.bio() == null || request.bio().isBlank() ? null : request.bio().trim());
        return userRepository.save(user);
    }

    public User uploadAvatar(User user, MultipartFile file) {
        if (!avatarStorageService.isConfigured()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Avatar storage is not configured");
        }
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose an image to upload");
        }
        if (file.getSize() > MAX_AVATAR_SIZE_BYTES) {
            throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE,
                    "Avatar image must be 5 MB or smaller");
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Avatar image could not be read");
        }
        AvatarImage image = detectAvatarImage(bytes);
        String newPath = "users/" + user.getId() + "/" + UUID.randomUUID() + "." + image.extension();
        avatarStorageService.upload(newPath, bytes, image.contentType());

        String previousPath = user.getAvatarStoragePath();
        user.setAvatarStoragePath(newPath);
        user.setAvatarUrl(avatarStorageService.publicUrl(newPath));
        User savedUser;
        try {
            savedUser = userRepository.saveAndFlush(user);
        } catch (RuntimeException e) {
            try {
                avatarStorageService.delete(newPath);
            } catch (ResponseStatusException cleanupException) {
                logger.warn("Could not clean up an avatar upload after database save failed");
            }
            throw e;
        }

        deletePreviousAvatarQuietly(previousPath);
        return savedUser;
    }

    public User deleteAvatar(User user) {
        String previousPath = user.getAvatarStoragePath();
        user.setAvatarStoragePath(null);
        user.setAvatarUrl(null);
        User savedUser = userRepository.saveAndFlush(user);
        deletePreviousAvatarQuietly(previousPath);
        return savedUser;
    }

    private AvatarImage detectAvatarImage(byte[] bytes) {
        if (startsWith(bytes, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) {
            return new AvatarImage("image/png", "png");
        }
        if (startsWith(bytes, 0xff, 0xd8, 0xff)) {
            return new AvatarImage("image/jpeg", "jpg");
        }
        if (bytes.length >= 12 && startsWith(bytes, 0x52, 0x49, 0x46, 0x46)
                && bytes[8] == 0x57 && bytes[9] == 0x45 && bytes[10] == 0x42 && bytes[11] == 0x50) {
            return new AvatarImage("image/webp", "webp");
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Avatar must be a valid JPEG, PNG, or WebP image");
    }

    private boolean startsWith(byte[] bytes, int... signature) {
        if (bytes.length < signature.length) {
            return false;
        }
        for (int i = 0; i < signature.length; i++) {
            if ((bytes[i] & 0xff) != signature[i]) {
                return false;
            }
        }
        return true;
    }

    private void deletePreviousAvatarQuietly(String path) {
        if (path == null || path.isBlank()) {
            return;
        }
        try {
            avatarStorageService.delete(path);
        } catch (ResponseStatusException e) {
            logger.warn("Could not remove the user's previous avatar from storage");
        }
    }

    private record AvatarImage(String contentType, String extension) { }

    public User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    public void sendEmailVerificationToken(String email) {
        userRepository.findByEmail(email).filter(user -> !user.isEmailVerified())
                .ifPresent(this::issueEmailVerificationToken);
    }

    public void validateEmailVerificationToken(String email, String token) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Invalid or expired verification code"));
        if (user.isEmailVerified()) {
            return;
        }

        LocalDateTime now = LocalDateTime.now();
        if (user.getEmailVerificationToken() == null || user.getEmailVerificationTokenExpiryDate() == null
                || user.getEmailVerificationTokenExpiryDate().isBefore(now)
                || attemptsExceeded(user.getEmailVerificationFailedAttempts())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired verification code");
        }
        if (!encoder.matches(token, user.getEmailVerificationToken())) {
            user.setEmailVerificationFailedAttempts(increment(user.getEmailVerificationFailedAttempts()));
            if (attemptsExceeded(user.getEmailVerificationFailedAttempts())) {
                clearEmailVerificationToken(user);
            }
            userRepository.save(user);
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired verification code");
        }

        user.setEmailVerified(true);
        clearEmailVerificationToken(user);
        userRepository.save(user);
    }

    public void sendPasswordResetToken(String email) {
        userRepository.findByEmail(email).ifPresent(this::issuePasswordResetToken);
    }

    @Transactional(noRollbackFor = ResponseStatusException.class)
    public void resetPassword(String email, String newPassword, String token) {
        User user = userRepository.findByEmailForUpdate(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Invalid or expired password reset code"));
        LocalDateTime now = LocalDateTime.now();
        if (user.getPasswordResetToken() == null || user.getPasswordResetTokenExpiryDate() == null
                || user.getPasswordResetTokenExpiryDate().isBefore(now)
                || attemptsExceeded(user.getPasswordResetFailedAttempts())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Invalid or expired password reset code");
        }
        if (!encoder.matches(token, user.getPasswordResetToken())) {
            user.setPasswordResetFailedAttempts(increment(user.getPasswordResetFailedAttempts()));
            if (attemptsExceeded(user.getPasswordResetFailedAttempts())) {
                clearPasswordResetToken(user);
            }
            userRepository.save(user);
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired password reset code");
        }

        user.setPassword(encoder.encode(newPassword));
        clearPasswordResetToken(user);
        User savedUser = userRepository.save(user);
        notifications.sendSystem(savedUser, PASSWORD_CHANGED_NOTIFICATION);
    }

    private void issueEmailVerificationToken(User user) {
        LocalDateTime now = LocalDateTime.now();
        if (user.isEmailVerified() || isOnCooldown(user.getEmailVerificationTokenSentAt(), now)) {
            return;
        }
        String token = generateToken();
        user.setEmailVerificationToken(encoder.encode(token));
        user.setEmailVerificationTokenExpiryDate(now.plusMinutes(TOKEN_DURATION_MINUTES));
        user.setEmailVerificationTokenSentAt(now);
        user.setEmailVerificationFailedAttempts(0);
        userRepository.save(user);
        try {
            emailService.sendEmail(user.getEmail(), AccountEmail.verification(token, TOKEN_DURATION_MINUTES));
        } catch (Exception e) {
            clearEmailVerificationToken(user);
            user.setEmailVerificationTokenSentAt(null);
            userRepository.save(user);
            logger.warn("Could not send email verification message: {}", e.getMessage());
        }
    }

    private void issuePasswordResetToken(User user) {
        LocalDateTime now = LocalDateTime.now();
        if (isOnCooldown(user.getPasswordResetTokenSentAt(), now)) {
            return;
        }
        String token = generateToken();
        user.setPasswordResetToken(encoder.encode(token));
        user.setPasswordResetTokenExpiryDate(now.plusMinutes(TOKEN_DURATION_MINUTES));
        user.setPasswordResetTokenSentAt(now);
        user.setPasswordResetFailedAttempts(0);
        userRepository.save(user);
        try {
            emailService.sendEmail(user.getEmail(), AccountEmail.passwordReset(token, TOKEN_DURATION_MINUTES));
        } catch (Exception e) {
            clearPasswordResetToken(user);
            user.setPasswordResetTokenSentAt(null);
            userRepository.save(user);
            logger.warn("Could not send password reset message: {}", e.getMessage());
        }
    }

    private String generateToken() {
        StringBuilder code = new StringBuilder(8);
        for (int i = 0; i < 8; i++) {
            code.append(SECURE_RANDOM.nextInt(10));
        }
        return code.toString();
    }

    private boolean isOnCooldown(LocalDateTime sentAt, LocalDateTime now) {
        return sentAt != null && sentAt.plusSeconds(RESEND_COOLDOWN_SECONDS).isAfter(now);
    }

    private boolean attemptsExceeded(Integer attempts) {
        return attempts != null && attempts >= MAX_TOKEN_ATTEMPTS;
    }

    private int increment(Integer attempts) {
        return attempts == null ? 1 : attempts + 1;
    }

    private void clearEmailVerificationToken(User user) {
        user.setEmailVerificationToken(null);
        user.setEmailVerificationTokenExpiryDate(null);
        user.setEmailVerificationFailedAttempts(0);
    }

    private void clearPasswordResetToken(User user) {
        user.setPasswordResetToken(null);
        user.setPasswordResetTokenExpiryDate(null);
        user.setPasswordResetFailedAttempts(0);
    }
}
