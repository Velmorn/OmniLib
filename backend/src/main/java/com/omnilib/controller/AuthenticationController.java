package com.omnilib.controller;

import com.omnilib.model.dto.AuthenticationRequestBody;
import com.omnilib.model.dto.AuthenticationResponseBody;
import com.omnilib.model.dto.EmailRequest;
import com.omnilib.model.dto.EmailVerificationRequest;
import com.omnilib.model.dto.PasswordResetRequest;
import com.omnilib.model.dto.RegistrationRequestBody;
import com.omnilib.model.entity.User;
import com.omnilib.service.AuthenticationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/authentication")
@RequiredArgsConstructor
public class AuthenticationController {
    private final AuthenticationService authenticationService;

    @PostMapping("/login")
    public AuthenticationResponseBody login(@Valid @RequestBody AuthenticationRequestBody request) {
        return authenticationService.login(request);
    }

    @PostMapping("/register")
    public AuthenticationResponseBody register(@Valid @RequestBody RegistrationRequestBody request) {
        return authenticationService.register(request);
    }

    @GetMapping("/user")
    public User getUser(@RequestAttribute("user") User user) {
        return authenticationService.getUser(user.getEmail());
    }

    @PostMapping("/validate-email-verification-token")
    public String verifyEmail(@Valid @RequestBody EmailVerificationRequest request) {
        authenticationService.validateEmailVerificationToken(request.email(), request.token());
        return "Email verified successfully";
    }

    @PostMapping("/send-email-verification-token")
    public String sendEmailVerificationToken(@Valid @RequestBody EmailRequest request) {
        authenticationService.sendEmailVerificationToken(request.email());
        return "If the account exists and needs verification, a code will be sent";
    }

    @PostMapping("/send-password-reset-token")
    public String sendPasswordResetToken(@Valid @RequestBody EmailRequest request) {
        authenticationService.sendPasswordResetToken(request.email());
        return "If an account exists, password reset instructions will be sent";
    }

    @PostMapping("/reset-password")
    public String resetPassword(@Valid @RequestBody PasswordResetRequest request) {
        authenticationService.resetPassword(request.email(), request.newPassword(), request.token());
        return "Password reset successfully";
    }
}
