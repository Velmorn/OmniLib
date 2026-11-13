package com.omnilib.service;

import com.omnilib.model.dto.AuthenticationRequestBody;
import com.omnilib.model.dto.AuthenticationResponseBody;
import com.omnilib.model.dto.RegistrationRequestBody;
import com.omnilib.model.entity.User;
import com.omnilib.repository.UserRepository;
import lombok.AllArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.time.LocalDateTime;

@Service
@AllArgsConstructor
public class AuthenticationService {
    private static final Logger logger = LoggerFactory.getLogger(AuthenticationService.class);
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final int TOKEN_DURATION_MINUTES = 15;
    private static final int RESEND_COOLDOWN_SECONDS = 60;
    private static final int MAX_TOKEN_ATTEMPTS = 5;

    private final UserRepository userRepository;
    private final Encoder encoder;
    private final JsonWebToken jsonWebToken;
    private final EmailService emailService;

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

    public AuthenticationResponseBody register(RegistrationRequestBody request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists");
        }
        User user = userRepository.save(new User(request.email(), encoder.encode(request.password())));
        issueEmailVerificationToken(user);
        return new AuthenticationResponseBody(jsonWebToken.generateToken(user.getEmail()),
                "Registration successful. Verify your email to use OmniLib.");
    }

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

    public void resetPassword(String email, String newPassword, String token) {
        User user = userRepository.findByEmail(email)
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
        userRepository.save(user);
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
            emailService.sendEmail(user.getEmail(), "Verify your OmniLib email",
                    "Your OmniLib verification code is: " + token + "\n\n"
                            + "It expires in " + TOKEN_DURATION_MINUTES + " minutes.");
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
            emailService.sendEmail(user.getEmail(), "Reset your OmniLib password",
                    "Your OmniLib password reset code is: " + token + "\n\n"
                            + "It expires in " + TOKEN_DURATION_MINUTES + " minutes.");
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
