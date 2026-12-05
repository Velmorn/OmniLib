package com.omnilib.features.account.model;

import com.omnilib.shared.Visibility;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@Entity(name="users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Email
    @NotNull
    @Column(unique = true)
    private String email;

    @Size(max = 30)
    @Column(unique = true, length = 30, nullable = true)
    private String username;

    @Size(max = 500)
    @Column(length = 500)
    private String bio;

    @Enumerated(EnumType.STRING)
    @Column(name = "movies_visibility", nullable = false, columnDefinition = "varchar(16) not null default 'PRIVATE'")
    private Visibility moviesVisibility = Visibility.PRIVATE;

    @Enumerated(EnumType.STRING)
    @Column(name = "games_visibility", nullable = false, columnDefinition = "varchar(16) not null default 'PRIVATE'")
    private Visibility gamesVisibility = Visibility.PRIVATE;

    @Enumerated(EnumType.STRING)
    @Column(name = "series_visibility", nullable = false, columnDefinition = "varchar(16) not null default 'PRIVATE'")
    private Visibility seriesVisibility = Visibility.PRIVATE;

    @Column(name = "avatar_url", length = 1000)
    private String avatarUrl;

    @JsonIgnore
    @Column(name = "avatar_storage_path", length = 300)
    private String avatarStoragePath;

    @NotNull
    @Column(name = "registered_at", nullable = false, updatable = false,
            columnDefinition = "timestamp without time zone not null default CURRENT_TIMESTAMP")
    private LocalDateTime registeredAt;

    @Column(name = "email_verified", nullable = false, columnDefinition = "boolean not null default false")
    private boolean emailVerified = false;

    @JsonIgnore
    private String emailVerificationToken = null;

    @JsonIgnore
    private LocalDateTime emailVerificationTokenExpiryDate = null;

    @JsonIgnore
    private LocalDateTime emailVerificationTokenSentAt;

    @JsonIgnore
    private Integer emailVerificationFailedAttempts = 0;

    @JsonIgnore
    private String password;

    @JsonIgnore
    private String passwordResetToken = null;

    @JsonIgnore
    private LocalDateTime passwordResetTokenExpiryDate = null;

    @JsonIgnore
    private LocalDateTime passwordResetTokenSentAt;

    @JsonIgnore
    private Integer passwordResetFailedAttempts = 0;


    public User(String email, String password) {
        this.email = email;
        this.password = password;
    }

    public User(String email, String password, String username) {
        this.email = email;
        this.password = password;
        this.username = username;
    }

    @PrePersist
    private void setRegistrationDate() {
        if (registeredAt == null) {
            registeredAt = LocalDateTime.now();
        }
    }
}
