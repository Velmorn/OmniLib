package com.omnilib.features.library.config;

import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class MovieStatusSchemaInitializer implements ApplicationRunner {
    private final JdbcTemplate jdbcTemplate;

    @Override
    public void run(ApplicationArguments args) {
        jdbcTemplate.execute("""
                DO $$
                BEGIN
                    IF EXISTS (
                        SELECT 1 FROM pg_constraint
                        WHERE conrelid = 'user_movies'::regclass AND conname = 'user_movies_status_check'
                            AND pg_get_constraintdef(oid) NOT LIKE '%ABANDONED%'
                    ) THEN
                        ALTER TABLE user_movies DROP CONSTRAINT IF EXISTS user_movies_status_check,
                            ADD CONSTRAINT user_movies_status_check
                            CHECK (status IN ('WANT_TO_WATCH', 'IN_PROGRESS', 'ABANDONED', 'COMPLETED'));
                    END IF;
                END $$;
                """);
    }
}
