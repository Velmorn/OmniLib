package com.omnilib.features.account.config;

import com.omnilib.features.account.model.User;
import com.omnilib.features.account.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

/** Fills profile fields for accounts created before username and registration date were introduced. */
@Component
@RequiredArgsConstructor
public class UserProfileDataInitializer implements ApplicationRunner {
    private final UserRepository userRepository;
    private final JdbcTemplate jdbcTemplate;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        List<User> users = userRepository.findAll().stream()
                .sorted((left, right) -> left.getId().compareTo(right.getId()))
                .toList();

        for (User user : users) {
            if (user.getUsername() == null || user.getUsername().isBlank()) {
                user.setUsername(uniqueUsernameFor(user));
            }
            if (user.getRegisteredAt() == null) {
                user.setRegisteredAt(user.getId() == null ? null : java.time.LocalDateTime.now());
            }
        }
        userRepository.saveAllAndFlush(users);

        // The username column is initially nullable so Hibernate can add it to an existing table.
        // Once legacy rows are backfilled, enforce the same invariant at the database level.
        jdbcTemplate.execute("ALTER TABLE users ALTER COLUMN username SET NOT NULL");
    }

    private String uniqueUsernameFor(User user) {
        String localPart = user.getEmail().substring(0, user.getEmail().indexOf('@')).toLowerCase(Locale.ROOT);
        String base = localPart.replaceAll("[^a-z0-9_]+", "_").replaceAll("^_+|_+$", "");
        if (base.length() < 3) {
            base = "user";
        }

        String suffix = "_" + user.getId();
        String stem = base.substring(0, Math.min(base.length(), 30 - suffix.length()));
        String candidate = stem + suffix;
        int attempt = 2;
        while (userRepository.findByUsernameIgnoreCase(candidate)
                .filter(existing -> !existing.getId().equals(user.getId())).isPresent()) {
            suffix = "_" + user.getId() + "_" + attempt++;
            stem = base.substring(0, Math.min(base.length(), 30 - suffix.length()));
            candidate = stem + suffix;
        }
        return candidate;
    }
}
