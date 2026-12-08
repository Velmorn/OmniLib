package com.omnilib.features.library.config;

import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
@RequiredArgsConstructor
public class LibraryReviewDataInitializer implements ApplicationRunner {
    private final JdbcTemplate jdbcTemplate;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        for (String table : List.of("user_movies", "user_games", "user_tv_series")) {
            jdbcTemplate.execute("""
                    DO $$
                    DECLARE
                        legacy record;
                        new_review_id bigint;
                    BEGIN
                        IF EXISTS (
                            SELECT 1 FROM pg_attribute
                            WHERE attrelid = '%1$s'::regclass AND attname = 'review' AND NOT attisdropped
                        ) THEN
                            FOR legacy IN SELECT id, rating, review FROM %1$s
                                WHERE review_id IS NULL AND (rating IS NOT NULL OR review IS NOT NULL)
                                ORDER BY id FOR UPDATE
                            LOOP
                                INSERT INTO library_reviews (rating, text)
                                    VALUES (legacy.rating, legacy.review) RETURNING id INTO new_review_id;
                                UPDATE %1$s SET review_id = new_review_id, rating = NULL, review = NULL
                                    WHERE id = legacy.id;
                            END LOOP;
                        END IF;
                    END $$;
                    """.formatted(table));
        }
    }
}
