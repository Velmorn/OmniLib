package com.omnilib.features.account.service;

import jakarta.mail.MessagingException;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.io.UnsupportedEncodingException;
import java.util.List;

@Service
public class EmailService {
    private static final String SENDER_NAME = "OmniLib";

    private final JavaMailSender mailSender;
    private final RestClient brevoClient;
    private final boolean useBrevo;
    private final String apiKey;
    private final String from;

    public EmailService(JavaMailSender mailSender, @Qualifier("brevoRestClient") RestClient brevoClient,
            @Value("${MAIL_PROVIDER:smtp}") String provider, @Value("${BREVO_API_KEY:}") String apiKey,
            @Value("${MAIL_FROM:}") String from) {
        this.mailSender = mailSender;
        this.brevoClient = brevoClient;
        this.useBrevo = switch (provider) {
            case "smtp" -> false;
            case "brevo" -> true;
            default -> throw new IllegalArgumentException("MAIL_PROVIDER must be smtp or brevo");
        };
        if (useBrevo && (apiKey.isBlank() || from.isBlank())) {
            throw new IllegalArgumentException("BREVO_API_KEY and MAIL_FROM are required for Brevo");
        }
        this.apiKey = apiKey;
        this.from = from.isBlank() ? "no-reply@omnilib.com" : from;
    }

    void sendEmail(String email, AccountEmail content)
            throws MessagingException, UnsupportedEncodingException {
        if (useBrevo) {
            brevoClient.post()
                    .uri("/v3/smtp/email")
                    .contentType(MediaType.APPLICATION_JSON)
                    .header("api-key", apiKey)
                    .body(new BrevoEmail(new Sender(from, SENDER_NAME), List.of(new Recipient(email)),
                            content.subject(), content.text(), content.html()))
                    .retrieve()
                    .toBodilessEntity();
            return;
        }

        var message = mailSender.createMimeMessage();
        var helper = new MimeMessageHelper(message, MimeMessageHelper.MULTIPART_MODE_MIXED, "UTF-8");
        helper.setFrom(from, SENDER_NAME);
        helper.setTo(email);
        helper.setSubject(content.subject());
        helper.setText(content.text(), content.html());
        mailSender.send(message);
    }

    private record BrevoEmail(Sender sender, List<Recipient> to, String subject, String textContent,
                              String htmlContent) {}
    private record Sender(String email, String name) {}
    private record Recipient(String email) {}
}
