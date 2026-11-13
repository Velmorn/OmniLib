package com.omnilib.model.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;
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
}
