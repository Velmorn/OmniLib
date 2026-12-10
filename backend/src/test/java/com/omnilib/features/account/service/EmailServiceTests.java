package com.omnilib.features.account.service;

import jakarta.mail.Multipart;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;

class EmailServiceTests {
    @Test
    void sendsHtmlAndPlainTextThroughBrevo() throws Exception {
        var builder = RestClient.builder().baseUrl("https://api.brevo.com");
        var server = MockRestServiceServer.bindTo(builder).build();
        var service = new EmailService(new JavaMailSenderImpl(), builder.build(), "brevo", "test-key",
                "sender@example.com");

        var email = AccountEmail.verification("12345678", 10);
        server.expect(requestTo("https://api.brevo.com/v3/smtp/email"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("api-key", "test-key"))
                .andExpect(jsonPath("$.sender.email").value("sender@example.com"))
                .andExpect(jsonPath("$.to[0].email").value("user@example.com"))
                .andExpect(jsonPath("$.subject").value("Verify your OmniLib email"))
                .andExpect(jsonPath("$.textContent").value(email.text()))
                .andExpect(jsonPath("$.htmlContent").value(email.html()))
                .andRespond(withStatus(HttpStatus.CREATED));

        service.sendEmail("user@example.com", email);
        server.verify();
    }

    @Test
    void sendsBothPasswordResetFormatsThroughSmtp() throws Exception {
        var email = AccountEmail.passwordReset("01234567", 10);
        var mailSender = new JavaMailSenderImpl() {
            private MimeMessage sentMessage;

            @Override
            public void send(MimeMessage message) {
                sentMessage = message;
            }
        };

        var service = new EmailService(mailSender, RestClient.create(), "smtp", "", "");
        service.sendEmail("user@example.com", email);

        MimeMessage message = mailSender.sentMessage;
        message.saveChanges();
        var body = (Multipart) message.getContent();
        var alternatives = (Multipart) body.getBodyPart(0).getContent();
        assertEquals("Reset your OmniLib password", message.getSubject());
        assertTrue(alternatives.getBodyPart(0).isMimeType("text/plain"));
        assertTrue(alternatives.getBodyPart(1).isMimeType("text/html"));
        assertTrue(alternatives.getBodyPart(1).getContent().toString().contains("01234567"));
    }

    @Test
    void requiresBrevoCredentialsWhenSelected() {
        assertThrows(IllegalArgumentException.class,
                () -> new EmailService(new JavaMailSenderImpl(), RestClient.create(), "brevo", "", ""));
    }
}
