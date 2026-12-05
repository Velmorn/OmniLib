package com.omnilib.features.account.service;

import org.springframework.stereotype.Component;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;

@Component
public class Encoder {
    private final BCryptPasswordEncoder bcrypt = new BCryptPasswordEncoder();

    public String encode(String rawString) {
        return bcrypt.encode(legacySha256(rawString));
    }

    public boolean matches(String rawString, String encodedString) {
        if (rawString == null || encodedString == null) {
            return false;
        }
        if (isBcrypt(encodedString)) {
            return bcrypt.matches(legacySha256(rawString), encodedString);
        }
        return MessageDigest.isEqual(legacySha256(rawString).getBytes(StandardCharsets.UTF_8),
                encodedString.getBytes(StandardCharsets.UTF_8));
    }

    public boolean needsUpgrade(String encodedString) {
        return !isBcrypt(encodedString);
    }

    private boolean isBcrypt(String encodedString) {
        return encodedString != null && encodedString.startsWith("$2");
    }

    private String legacySha256(String rawString) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return Base64.getEncoder().encodeToString(digest.digest(rawString.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 is unavailable", e);
        }
    }
}
